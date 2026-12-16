import { updateTag } from "next/cache";

/** Tag on every cached read of public content (courses, teachers, pricing, blog, gallery). */
export const publicContentTag = "public-content";

/** Public pages refresh themselves at least this often, even without an edit in the admin. */
export const publicContentMaxAgeSeconds = 300;

/** Call from a server action after changing public content, so visitors see it on their next visit. */
export function refreshPublicContent(): void {
  updateTag(publicContentTag);
}
