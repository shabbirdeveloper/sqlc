"use client";

import { useActionState } from "react";

import type { AcademicActionState } from "@/features/academics/actions";

type Action = (state: AcademicActionState, formData: FormData) => Promise<AcademicActionState>;

/**
 * useActionState that also runs `onSuccess` (for example closing a dialog)
 * right after the server action succeeds, without a follow-up effect.
 */
export function useDialogAction(action: Action, onSuccess: (result: AcademicActionState) => void) {
  return useActionState<AcademicActionState, FormData>(async (previous, formData) => {
    const result = await action(previous, formData);
    if (result.success) onSuccess(result);
    return result;
  }, {});
}
