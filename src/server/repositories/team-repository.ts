import "server-only";

import { cache } from "react";

import { getSupabasePublicConfig } from "@/config/env";
import type { TeamGender, TeamMemberType } from "@/features/team/schemas";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const teamPhotoBucket = "team-photos";

export type TeamProfile = {
  id: string;
  member_type: TeamMemberType;
  gender: TeamGender;
  full_name: string;
  role_title: string;
  photo_path: string | null;
  /** Public address of the photo, or null when none was uploaded. */
  photo_url: string | null;
  qualification: string;
  experience_years: number;
  specialization: string;
  languages: string[];
  is_published: boolean;
  display_order: number;
};

const columns = "id,member_type,gender,full_name,role_title,photo_path,qualification,experience_years,specialization,languages,is_published,display_order";

export function teamPhotoUrl(path: string | null): string | null {
  const config = getSupabasePublicConfig();
  if (!path || !config) return null;
  return `${config.url.replace(/\/$/, "")}/storage/v1/object/public/${teamPhotoBucket}/${encodeURIComponent(path)}`;
}

function withPhotoUrl(rows: Omit<TeamProfile, "photo_url">[] | null): TeamProfile[] {
  return (rows ?? []).map((row) => ({ ...row, photo_url: teamPhotoUrl(row.photo_path) }));
}

/** Every profile that is not deleted, for the admin directory. */
export async function getAdminTeamProfiles(): Promise<TeamProfile[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];
  const { data } = await supabase.from("team_profiles").select(columns).is("deleted_at", null).order("display_order").order("full_name");
  return withPhotoUrl(data as Omit<TeamProfile, "photo_url">[] | null);
}

/** Published profiles for the public site. */
export const getPublicTeamProfiles = cache(async (): Promise<TeamProfile[]> => {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("team_profiles").select(columns).eq("is_published", true).is("deleted_at", null).order("display_order").order("full_name");
  // Before the migration is applied the table does not exist yet; show nothing instead of failing.
  if (error) return [];
  return withPhotoUrl(data as Omit<TeamProfile, "photo_url">[] | null);
});
