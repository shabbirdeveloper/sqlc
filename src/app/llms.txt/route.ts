import { academyGuide } from "@/content/academy-guide";
import { getPublicPricingData } from "@/server/repositories/pricing-repository";
import { getPublicCourses } from "@/server/repositories/public-site-repository";

export const dynamic = "force-dynamic";

export async function GET() {
  const [courses, pricing] = await Promise.all([getPublicCourses(), getPublicPricingData()]);
  return new Response(academyGuide({ courses, pricing }), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
  });
}
