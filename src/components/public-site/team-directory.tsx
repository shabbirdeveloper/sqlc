import Image from "next/image";

import type { Locale } from "@/i18n/config";
import type { TeamProfile } from "@/server/repositories/team-repository";

type DirectoryCopy = {
  heading: string;
  description: string;
  male: string;
  female: string;
  staff: string;
  qualification: string;
  experience: string;
  years: (count: number) => string;
  specialization: string;
  languages: string;
};

const copy: Record<Locale, DirectoryCopy> = {
  en: {
    heading: "Meet our teachers",
    description: "Male and female teachers for every learner, supported by the academy team.",
    male: "Male teachers",
    female: "Female teachers",
    staff: "Academy staff",
    qualification: "Qualification",
    experience: "Experience",
    years: (count) => `${count} ${count === 1 ? "year" : "years"}`,
    specialization: "Specialization",
    languages: "Languages",
  },
  ur: {
    heading: "ہمارے اساتذہ سے ملیے",
    description: "ہر طالب علم کے لیے مرد اور خواتین اساتذہ، اکیڈمی کی ٹیم کے تعاون کے ساتھ۔",
    male: "مرد اساتذہ",
    female: "خواتین اساتذہ",
    staff: "اکیڈمی اسٹاف",
    qualification: "تعلیمی قابلیت",
    experience: "تجربہ",
    years: (count) => `${count} سال`,
    specialization: "مہارت",
    languages: "زبانیں",
  },
  ar: {
    heading: "تعرّف على معلمينا",
    description: "معلمون ومعلمات لكل متعلم، بدعم من فريق الأكاديمية.",
    male: "المعلمون",
    female: "المعلمات",
    staff: "فريق الأكاديمية",
    qualification: "المؤهل",
    experience: "الخبرة",
    years: (count) => `${count} ${count >= 3 && count <= 10 ? "سنوات" : "سنة"}`,
    specialization: "التخصص",
    languages: "اللغات",
  },
  fa: {
    heading: "با استادان ما آشنا شوید",
    description: "استادان آقا و خانم برای هر زبان‌آموز، با پشتیبانی تیم آکادمی.",
    male: "استادان آقا",
    female: "استادان خانم",
    staff: "کارکنان آکادمی",
    qualification: "مدرک تحصیلی",
    experience: "تجربه",
    years: (count) => `${count} سال`,
    specialization: "تخصص",
    languages: "زبان‌ها",
  },
};

function initials(name: string): string {
  return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

function ProfileCard({ profile, text }: { profile: TeamProfile; text: DirectoryCopy }) {
  const details: [string, string][] = [
    [text.qualification, profile.qualification],
    [text.experience, text.years(profile.experience_years)],
    [text.specialization, profile.specialization],
    [text.languages, profile.languages.join(" · ")],
  ];
  return <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-shadow duration-300 hover:shadow-lg">
    <div className="relative aspect-[4/5] overflow-hidden bg-muted">
      {profile.photo_url
        ? <Image src={profile.photo_url} alt={profile.full_name} fill sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        : <div className="flex size-full items-center justify-center font-heading text-5xl font-semibold text-muted-foreground/60" aria-hidden="true">{initials(profile.full_name)}</div>}
    </div>
    <div className="flex flex-1 flex-col p-5">
      <h4 className="font-heading text-xl font-semibold tracking-tight">{profile.full_name}</h4>
      <p className="mt-1 text-sm font-medium text-gold">{profile.role_title}</p>
      <dl className="mt-4 grid gap-3 border-t pt-4 text-sm">
        {details.map(([label, value]) => <div key={label}><dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</dt><dd className="mt-0.5 leading-relaxed">{value}</dd></div>)}
      </dl>
    </div>
  </article>;
}

/** Published teachers, split into male and female, followed by the academy staff. */
export function TeamDirectory({ locale, profiles }: { locale: Locale; profiles: TeamProfile[] }) {
  const text = copy[locale];
  const groups: [string, string, TeamProfile[]][] = [
    ["male-teachers", text.male, profiles.filter((profile) => profile.member_type === "teacher" && profile.gender === "male")],
    ["female-teachers", text.female, profiles.filter((profile) => profile.member_type === "teacher" && profile.gender === "female")],
    ["academy-staff", text.staff, profiles.filter((profile) => profile.member_type === "staff")],
  ];
  return <section aria-labelledby="team-directory-heading" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
    <div className="max-w-2xl"><h2 id="team-directory-heading" className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{text.heading}</h2><p className="mt-3 text-lg text-muted-foreground">{text.description}</p></div>
    {groups.filter(([, , members]) => members.length).map(([id, title, members]) => <div key={id} className="mt-12">
      <h3 id={id} className="flex items-center gap-3 font-heading text-xl font-semibold">{title}<span className="text-sm font-normal text-muted-foreground">{members.length}</span></h3>
      <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{members.map((profile) => <ProfileCard key={profile.id} profile={profile} text={text} />)}</div>
    </div>)}
  </section>;
}
