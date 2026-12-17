import Link from "next/link";
import { ArrowRightIcon, GraduationCapIcon, UserRoundCheckIcon } from "lucide-react";
import { notFound } from "next/navigation";
import { IslamicStar } from "@/components/public-site/islamic-star";
import { PublicPageHero } from "@/components/public-site/public-page-hero";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublicCopy } from "@/content/public-pages";
import { isLocale } from "@/i18n/config";
import { metadataForPublicPage } from "@/content/public-seo";

export const generateMetadata = metadataForPublicPage("how-it-works");

function Journey({ title, steps, icon: Icon }: { title: string; steps: string[]; icon: typeof GraduationCapIcon }) { return <Card className="group" data-premium-interactive="true" data-premium-hover="surface"><CardHeader><IslamicStar icon={Icon} className="size-16"/><CardTitle className="mt-4 text-2xl">{title}</CardTitle></CardHeader><CardContent><ol className="space-y-2">{steps.map((step,index) => <li key={step} data-premium-hover="row" className="-mx-3 flex gap-4 rounded-xl px-3 py-2"><IslamicStar small className="size-9">{index + 1}</IslamicStar><span className="pt-1 leading-6">{step}</span></li>)}</ol></CardContent></Card>; }
export default async function HowItWorksPage({ params }: { params: Promise<{ locale: string }> }) { const { locale } = await params; if (!isLocale(locale)) notFound(); const copy = getPublicCopy(locale); return <main id="main-content"><PublicPageHero eyebrow={copy.hero.how[0]} title={copy.hero.how[1]} description={copy.hero.how[2]}/><section className="mx-auto grid max-w-7xl gap-7 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20"><Journey title={copy.labels.learnerJourney} steps={copy.howLearner} icon={GraduationCapIcon}/><Journey title={copy.labels.tutorJourney} steps={copy.howTutor} icon={UserRoundCheckIcon}/></section><section className="bg-primary px-4 py-16 text-center text-primary-foreground"><h2 className="font-heading text-3xl font-semibold">{copy.hero.trial[1]}</h2><Button className="mt-7" variant="secondary" size="lg" asChild><Link href={`/${locale}/free-trial`}>{copy.labels.choosePlan}<ArrowRightIcon data-icon="inline-end" className="rtl:rotate-180"/></Link></Button></section></main>; }
