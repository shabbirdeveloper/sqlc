"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";

import { PERMISSIONS } from "@/config/permissions";
import { readTeamProfileForm, teamCommandSchema, teamPhotoMaxBytes, teamPhotoTypes, teamProfileSchema } from "@/features/team/schemas";
import { locales } from "@/i18n/config";
import { refreshPublicContent } from "@/lib/public-content-cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUserAccess } from "@/server/authorization/access";
import { hasPermission } from "@/server/authorization/permissions";
import { teamPhotoBucket } from "@/server/repositories/team-repository";

export type TeamActionState = { success?: boolean; error?: string };

async function getAuthorizedClient() {
  const access = await getCurrentUserAccess();
  if (!access || !hasPermission(access, PERMISSIONS.STAFF_MANAGE)) return null;
  return createServerSupabaseClient();
}

function refreshTeamPages(): void {
  refreshPublicContent();
  for (const locale of locales) {
    revalidatePath(`/${locale}/teachers`);
    revalidatePath(`/${locale}/admin/team`);
  }
}

/** The first bytes of each allowed format, so a renamed file is not stored as a photo. */
function matchesImageType(bytes: Uint8Array, type: string): boolean {
  const starts = (...signature: number[]) => signature.every((byte, index) => bytes[index] === byte);
  if (type === "image/jpeg") return starts(0xff, 0xd8, 0xff);
  if (type === "image/png") return starts(0x89, 0x50, 0x4e, 0x47);
  if (type === "image/webp") return starts(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  return false;
}

async function readPhoto(formData: FormData): Promise<{ file: File; extension: string } | { error: string } | null> {
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return null;
  const extension = teamPhotoTypes[file.type];
  if (!extension) return { error: "Upload the photo as JPG, PNG or WebP." };
  if (file.size > teamPhotoMaxBytes) return { error: "The photo must be 2 MB or smaller." };
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (!matchesImageType(head, file.type)) return { error: "This file is not a valid image." };
  return { file, extension };
}

export async function saveTeamProfileAction(_state: TeamActionState, formData: FormData): Promise<TeamActionState> {
  const parsed = teamProfileSchema.safeParse(readTeamProfileForm(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Review the profile and try again." };
  const photo = await readPhoto(formData);
  if (photo && "error" in photo) return { error: photo.error };
  const supabase = await getAuthorizedClient();
  if (!supabase) return { error: "You are not authorized to manage teachers and staff." };

  const { id, ...record } = parsed.data;
  let previousPhoto: string | null = null;
  if (id) {
    const { data } = await supabase.from("team_profiles").select("photo_path").eq("id", id).is("deleted_at", null).maybeSingle();
    if (!data) return { error: "This profile no longer exists." };
    previousPhoto = data.photo_path as string | null;
  }

  let photoPath: string | undefined;
  if (photo) {
    photoPath = `${randomUUID()}.${photo.extension}`;
    const { error } = await supabase.storage.from(teamPhotoBucket).upload(photoPath, photo.file, { contentType: photo.file.type, upsert: false });
    if (error) return { error: "The photo could not be uploaded. Try again." };
  }

  const payload = photoPath ? { ...record, photo_path: photoPath } : record;
  const result = id
    ? await supabase.from("team_profiles").update(payload).eq("id", id).select("id").single()
    : await supabase.from("team_profiles").insert(payload).select("id").single();
  if (result.error) {
    if (photoPath) await supabase.storage.from(teamPhotoBucket).remove([photoPath]);
    return { error: "The profile could not be saved. Try again." };
  }
  if (photoPath && previousPhoto) await supabase.storage.from(teamPhotoBucket).remove([previousPhoto]);

  refreshTeamPages();
  return { success: true };
}

export async function toggleTeamProfileAction(formData: FormData): Promise<void> {
  const parsed = teamCommandSchema.safeParse({ id: formData.get("id") });
  if (!parsed.success) return;
  const supabase = await getAuthorizedClient();
  if (!supabase) return;
  const { data } = await supabase.from("team_profiles").select("is_published").eq("id", parsed.data.id).is("deleted_at", null).maybeSingle();
  if (!data) return;
  await supabase.from("team_profiles").update({ is_published: !data.is_published }).eq("id", parsed.data.id);
  refreshTeamPages();
}

/** Hides the profile everywhere and removes its photo. The text record is kept for the audit trail. */
export async function deleteTeamProfileAction(formData: FormData): Promise<void> {
  const parsed = teamCommandSchema.safeParse({ id: formData.get("id") });
  if (!parsed.success) return;
  const supabase = await getAuthorizedClient();
  if (!supabase) return;
  const { data } = await supabase.from("team_profiles").select("photo_path").eq("id", parsed.data.id).is("deleted_at", null).maybeSingle();
  if (!data) return;
  const { error } = await supabase.from("team_profiles").update({ is_published: false, deleted_at: new Date().toISOString(), photo_path: null }).eq("id", parsed.data.id);
  if (!error && data.photo_path) await supabase.storage.from(teamPhotoBucket).remove([data.photo_path as string]);
  refreshTeamPages();
}
