"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { EyeIcon, EyeOffIcon, PencilIcon, PlusIcon, SaveIcon, SearchIcon, Trash2Icon, UsersIcon } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { deleteTeamProfileAction, saveTeamProfileAction, toggleTeamProfileAction, type TeamActionState } from "@/features/team/actions";
import type { TeamProfile } from "@/server/repositories/team-repository";

const initialState: TeamActionState = {};
type Filter = "all" | "male" | "female" | "staff";

function initials(name: string): string {
  return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

function memberLabel(profile: Pick<TeamProfile, "member_type" | "gender">): string {
  if (profile.member_type === "staff") return profile.gender === "male" ? "Staff · male" : "Staff · female";
  return profile.gender === "male" ? "Male teacher" : "Female teacher";
}

function ProfileEditor({ profile, open, onOpenChange }: { profile: TeamProfile | null; open: boolean; onOpenChange: (value: boolean) => void }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(saveTeamProfileAction, initialState);
  const [preview, setPreview] = useState<string | null>(profile?.photo_url ?? null);
  useEffect(() => { if (state.success) { onOpenChange(false); router.refresh(); } }, [onOpenChange, router, state.success]);
  useEffect(() => () => { if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);

  return <Sheet open={open} onOpenChange={onOpenChange}><SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
    <SheetHeader className="border-b"><SheetTitle className="text-xl">{profile ? "Edit profile" : "Add profile"}</SheetTitle><SheetDescription>Shown on the public Teachers page once published.</SheetDescription></SheetHeader>
    <form id="team-editor" action={action} className="px-4 pb-4">
      {state.error ? <Alert variant="destructive" className="mb-5"><AlertDescription>{state.error}</AlertDescription></Alert> : null}
      <input type="hidden" name="id" value={profile?.id ?? ""} />
      <FieldGroup>
        <div className="flex items-center gap-4">
          <Avatar className="size-20"><AvatarImage src={preview ?? undefined} alt="" className="object-cover" /><AvatarFallback className="text-lg">{profile ? initials(profile.full_name) : <UsersIcon />}</AvatarFallback></Avatar>
          <Field><FieldLabel htmlFor="team-photo">Photo</FieldLabel><Input id="team-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; setPreview(file ? URL.createObjectURL(file) : profile?.photo_url ?? null); }} /><FieldDescription>JPG, PNG or WebP, up to 2 MB. A square photo looks best.</FieldDescription></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field><FieldLabel htmlFor="team-type">Directory</FieldLabel><Select name="member_type" defaultValue={profile?.member_type ?? "teacher"}><SelectTrigger id="team-type"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="teacher">Teacher</SelectItem><SelectItem value="staff">Staff</SelectItem></SelectContent></Select></Field>
          <Field><FieldLabel htmlFor="team-gender">Gender</FieldLabel><Select name="gender" defaultValue={profile?.gender ?? "male"}><SelectTrigger id="team-gender"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent></Select></Field>
        </div>
        <Field><FieldLabel htmlFor="team-name">Full name</FieldLabel><Input id="team-name" name="full_name" defaultValue={profile?.full_name} required maxLength={120} /></Field>
        <Field><FieldLabel htmlFor="team-role">Role</FieldLabel><Input id="team-role" name="role_title" defaultValue={profile?.role_title} placeholder="Quran and Tajweed teacher" required maxLength={120} /></Field>
        <Field><FieldLabel htmlFor="team-qualification">Qualification</FieldLabel><Textarea id="team-qualification" name="qualification" rows={3} defaultValue={profile?.qualification} required maxLength={500} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field><FieldLabel htmlFor="team-experience">Experience (years)</FieldLabel><Input id="team-experience" name="experience_years" type="number" min={0} max={80} defaultValue={profile?.experience_years} required /></Field>
          <Field><FieldLabel htmlFor="team-order">Display order</FieldLabel><Input id="team-order" name="display_order" type="number" min={0} defaultValue={profile?.display_order ?? 10} /><FieldDescription>Lower numbers appear first.</FieldDescription></Field>
        </div>
        <Field><FieldLabel htmlFor="team-specialization">Specialization</FieldLabel><Input id="team-specialization" name="specialization" defaultValue={profile?.specialization} placeholder="Tajweed, Hifz, Islamic studies" required maxLength={300} /></Field>
        <Field><FieldLabel htmlFor="team-languages">Languages</FieldLabel><Input id="team-languages" name="languages" defaultValue={profile?.languages.join(", ")} placeholder="English, Urdu, Arabic" required /><FieldDescription>Separate languages with commas.</FieldDescription></Field>
        <Field orientation="horizontal"><Checkbox id="team-published" name="is_published" defaultChecked={profile?.is_published ?? false} /><FieldLabel htmlFor="team-published">Show on the public site</FieldLabel></Field>
      </FieldGroup>
    </form>
    <SheetFooter className="sticky bottom-0 border-t bg-popover"><Button type="submit" form="team-editor" disabled={pending}>{pending ? <Spinner data-icon="inline-start" /> : <SaveIcon />}{pending ? "Saving…" : "Save profile"}</Button></SheetFooter>
  </SheetContent></Sheet>;
}

function DeleteButton({ profile }: { profile: TeamProfile }) {
  return <Dialog><DialogTrigger asChild><Button type="button" variant="ghost" size="icon-sm"><Trash2Icon /><span className="sr-only">Delete {profile.full_name}</span></Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Delete {profile.full_name}?</DialogTitle><DialogDescription>The profile is removed from the public site and from this list, and the photo is deleted.</DialogDescription></DialogHeader><DialogFooter><DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose><form action={deleteTeamProfileAction}><input type="hidden" name="id" value={profile.id} /><Button type="submit" variant="destructive"><Trash2Icon />Delete profile</Button></form></DialogFooter></DialogContent></Dialog>;
}

export function TeamAdmin({ profiles }: { profiles: TeamProfile[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TeamProfile | null>(null);
  const filtered = useMemo(() => profiles.filter((profile) => {
    const inFilter = filter === "all" || (filter === "staff" ? profile.member_type === "staff" : profile.member_type === "teacher" && profile.gender === filter);
    return inFilter && `${profile.full_name} ${profile.role_title} ${profile.specialization}`.toLowerCase().includes(query.toLowerCase());
  }), [filter, profiles, query]);
  const count = (next: Filter) => profiles.filter((profile) => next === "all" || (next === "staff" ? profile.member_type === "staff" : profile.member_type === "teacher" && profile.gender === next)).length;

  function edit(profile: TeamProfile | null) { setEditing(profile); setOpen(true); }

  return <main id="main-content" className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><div className="flex items-center gap-2 text-sm font-semibold text-primary"><UsersIcon className="size-4" />Teacher management</div><h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">Teachers and staff</h2><p className="mt-2 max-w-3xl text-muted-foreground">Add, edit and delete the male teachers, female teachers and staff shown on the public Teachers page.</p></div><Button onClick={() => edit(null)}><PlusIcon />Add profile</Button></div>
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <Tabs value={filter} onValueChange={(next) => setFilter(next as Filter)}><TabsList>{([["all", "All"], ["male", "Male teachers"], ["female", "Female teachers"], ["staff", "Staff"]] as const).map(([value, label]) => <TabsTrigger key={value} value={value}>{label} <span className="text-muted-foreground">{count(value)}</span></TabsTrigger>)}</TabsList></Tabs>
      <div className="relative w-full max-w-sm"><SearchIcon className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, role or subject" className="ps-9" aria-label="Search profiles" /></div>
    </div>
    <Card><CardContent className="overflow-x-auto p-0"><Table><TableHeader><TableRow><TableHead>Profile</TableHead><TableHead>Directory</TableHead><TableHead>Experience</TableHead><TableHead>Languages</TableHead><TableHead>Status</TableHead><TableHead className="text-end">Actions</TableHead></TableRow></TableHeader><TableBody>
      {filtered.map((profile) => <TableRow key={profile.id}>
        <TableCell><div className="flex items-center gap-3"><Avatar><AvatarImage src={profile.photo_url ?? undefined} alt="" className="object-cover" /><AvatarFallback>{initials(profile.full_name)}</AvatarFallback></Avatar><div><p className="font-semibold">{profile.full_name}</p><p className="text-xs text-muted-foreground">{profile.role_title}</p></div></div></TableCell>
        <TableCell>{memberLabel(profile)}</TableCell>
        <TableCell>{profile.experience_years} {profile.experience_years === 1 ? "year" : "years"}</TableCell>
        <TableCell className="max-w-48 truncate">{profile.languages.join(", ")}</TableCell>
        <TableCell><Badge variant={profile.is_published ? "default" : "secondary"}>{profile.is_published ? "Published" : "Hidden"}</Badge></TableCell>
        <TableCell><div className="flex justify-end gap-1"><Button type="button" variant="ghost" size="icon-sm" onClick={() => edit(profile)}><PencilIcon /><span className="sr-only">Edit {profile.full_name}</span></Button><form action={toggleTeamProfileAction}><input type="hidden" name="id" value={profile.id} /><Button type="submit" variant="ghost" size="icon-sm">{profile.is_published ? <EyeOffIcon /> : <EyeIcon />}<span className="sr-only">{profile.is_published ? "Hide" : "Publish"} {profile.full_name}</span></Button></form><DeleteButton profile={profile} /></div></TableCell>
      </TableRow>)}
      {!filtered.length ? <TableRow><TableCell colSpan={6} className="h-40 text-center text-muted-foreground">{profiles.length ? "No profiles match this filter." : "No profiles yet. Add your first teacher."}</TableCell></TableRow> : null}
    </TableBody></Table></CardContent></Card>
    <ProfileEditor key={`${editing?.id ?? "new"}-${open}`} profile={editing} open={open} onOpenChange={setOpen} />
  </main>;
}
