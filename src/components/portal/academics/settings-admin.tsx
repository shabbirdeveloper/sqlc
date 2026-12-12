"use client";

import { useActionState } from "react";
import { ImageUpIcon, SaveIcon, Trash2Icon } from "lucide-react";

import { ActionFeedback } from "@/components/portal/academics/admin-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  removeSignatureAction,
  saveAcademySettingsAction,
  uploadSignatureAction,
  type AcademicActionState,
} from "@/features/academics/actions";
import type { Locale } from "@/i18n/config";
import type { AcademySettings } from "@/server/repositories/academics-repository";

const initial: AcademicActionState = {};

export function AcademySettingsForm({ locale, settings }: { locale: Locale; settings: AcademySettings }) {
  const [state, action, pending] = useActionState(saveAcademySettingsAction, initial);
  const error = (name: string) => state.fieldErrors?.[name]?.[0];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Academy details</CardTitle>
        <CardDescription>Contact details for staff use and the time zone used for class schedules.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="flex flex-col gap-5">
          <input type="hidden" name="locale" value={locale} />
          <ActionFeedback state={state} />
          <FieldGroup>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field data-invalid={Boolean(error("supportEmail"))}>
                <FieldLabel htmlFor="settings-email">Support email</FieldLabel>
                <Input id="settings-email" name="supportEmail" type="email" maxLength={320} defaultValue={settings.supportEmail ?? ""} aria-invalid={Boolean(error("supportEmail"))} />
              </Field>
              <Field data-invalid={Boolean(error("whatsappE164"))}>
                <FieldLabel htmlFor="settings-whatsapp">WhatsApp number</FieldLabel>
                <Input id="settings-whatsapp" name="whatsappE164" inputMode="tel" dir="ltr" placeholder="+923001234567" defaultValue={settings.whatsappE164 ?? ""} aria-invalid={Boolean(error("whatsappE164"))} />
                <FieldDescription>International format, starting with +.</FieldDescription>
              </Field>
            </div>
            <Field data-invalid={Boolean(error("defaultTimeZone"))}>
              <FieldLabel htmlFor="settings-zone">Default time zone</FieldLabel>
              <Input id="settings-zone" name="defaultTimeZone" required maxLength={64} dir="ltr" defaultValue={settings.defaultTimeZone} aria-invalid={Boolean(error("defaultTimeZone"))} />
              <FieldDescription>Class schedules are shown in this zone, for example Asia/Karachi or Europe/London.</FieldDescription>
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="settings-signatory">Certificate signatory name</FieldLabel>
                <Input id="settings-signatory" name="signatoryName" maxLength={120} defaultValue={settings.signatoryName ?? ""} />
                <FieldDescription>Printed under the signature. Leave empty for “Authorised Signatory”.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="settings-signatory-title">Signatory title</FieldLabel>
                <Input id="settings-signatory-title" name="signatoryTitle" maxLength={120} placeholder="e.g. Principal" defaultValue={settings.signatoryTitle ?? ""} />
              </Field>
            </div>
          </FieldGroup>
          <div>
            <Button type="submit" disabled={pending}>
              <SaveIcon data-icon="inline-start" />
              {pending ? "Saving…" : "Save settings"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function SignatureForm({ locale, settings }: { locale: Locale; settings: AcademySettings }) {
  const [uploadState, uploadAction, uploading] = useActionState(uploadSignatureAction, initial);
  const [removeState, removeAction, removing] = useActionState(removeSignatureAction, initial);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Certificate signature</CardTitle>
        <CardDescription>
          Upload a scan of the signature on a transparent background (PNG or WebP, up to 512 KB). New certificates use it; certificates already issued keep the signature they were issued with.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <ActionFeedback state={uploadState.success || uploadState.error ? uploadState : removeState} />
        <div className="flex h-28 items-center justify-center rounded-xl border border-dashed bg-[#fbf7ec] p-4">
          {settings.signatureUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- small preview of an image from the academy's own storage bucket
            <img src={settings.signatureUrl} alt="Current certificate signature" className="max-h-full max-w-full object-contain" />
          ) : (
            <p className="text-sm text-muted-foreground">No signature uploaded yet</p>
          )}
        </div>
        <form action={uploadAction} className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="locale" value={locale} />
          <Input name="signature" type="file" accept="image/png,image/webp" required className="h-10 max-w-xs py-1.5" />
          <Button type="submit" disabled={uploading}>
            <ImageUpIcon data-icon="inline-start" />
            {uploading ? "Uploading…" : "Upload signature"}
          </Button>
        </form>
        {settings.signaturePath ? (
          <form action={removeAction}>
            <input type="hidden" name="locale" value={locale} />
            <Button type="submit" variant="ghost" size="sm" className="text-destructive hover:text-destructive" disabled={removing}>
              <Trash2Icon data-icon="inline-start" />
              Stop using this signature
            </Button>
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}
