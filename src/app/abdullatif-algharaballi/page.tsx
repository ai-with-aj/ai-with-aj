import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import HubNav from "@/components/hub/HubNav";
import Footer from "@/components/sections/Footer";
import profile from "@/content/profile.json";
import { GLOBAL } from "@/lib/site";

const PAGE_URL = `${profile.siteUrl}/${profile.slug}`;
const PHOTO_URL = `${profile.siteUrl}${profile.photo}`;
const ytUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

export const metadata: Metadata = {
  title: `${profile.nameAr} | ${profile.nameEn} — ${profile.headlineEn}`,
  description: `${profile.summaryAr[0]} ${profile.summaryEn[0]}`,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "profile",
    url: PAGE_URL,
    title: `${profile.nameAr} — ${profile.headlineAr}`,
    description: profile.summaryAr[0],
    images: [{ url: PHOTO_URL, width: 1000, height: 1000, alt: profile.nameEn }],
    locale: "ar_KW",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.nameEn} — ${profile.headlineEn}`,
    description: profile.summaryEn[0],
    images: [PHOTO_URL],
  },
};

// Structured data that search engines and AI assistants read to identify the person
// and connect his accounts, employers, courses and TV interviews to one entity.
function buildJsonLd() {
  const personId = `${PAGE_URL}#person`;
  const accreditations = GLOBAL.accreditations.map((a) => a.nameEn);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${PAGE_URL}#page`,
        url: PAGE_URL,
        name: `${profile.nameEn} (${profile.nameAr})`,
        inLanguage: ["ar", "en"],
        mainEntity: { "@id": personId },
        dateModified: "2026-12-21",
      },
      {
        "@type": "Person",
        "@id": personId,
        name: profile.nameEn,
        givenName: "Abdullatif",
        familyName: "Algharaballi",
        alternateName: [profile.nameAr, profile.fullNameAr, profile.fullNameEn, ...profile.alternateNames],
        honorificPrefix: "Eng.",
        jobTitle: ["Certified AI Trainer", "Content Creator", "Founder of Ai Frame Works", "Engineer at Kuwait Oil Company"],
        description: profile.summaryEn.join(" "),
        image: PHOTO_URL,
        url: PAGE_URL,
        nationality: { "@type": "Country", name: "Kuwait" },
        homeLocation: { "@type": "Place", name: "Kuwait" },
        knowsLanguage: profile.languages,
        knowsAbout: profile.knowsAbout,
        hasCredential: accreditations.map((name) => ({
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "Training accreditation",
          recognizedBy: { "@type": "Organization", name },
        })),
        alumniOf: { "@type": "EducationalOrganization", name: `${profile.education.degreeEn} (${profile.education.year})` },
        worksFor: [
          { "@type": "Organization", name: "Ai Frame Works", description: "AI marketing and advertising company (founder)", sameAs: profile.companyInstagram },
          { "@type": "Organization", name: "AI with AJ", url: profile.siteUrl },
          { "@type": "Organization", name: "Kuwait Oil Company" },
        ],
        sameAs: profile.sameAs,
        subjectOf: profile.interviews.map((v) => ({ "@id": `${ytUrl(v.id)}#video` })),
      },
      ...profile.interviews.map((v) => ({
        "@type": "VideoObject",
        "@id": `${ytUrl(v.id)}#video`,
        name: v.titleAr,
        alternateName: v.titleEn,
        description: `${v.titleAr} — ${v.titleEn}. Kuwait TV.`,
        thumbnailUrl: `${profile.siteUrl}${v.thumb}`,
        contentUrl: ytUrl(v.id),
        embedUrl: `https://www.youtube.com/embed/${v.id}`,
        inLanguage: "ar",
        about: { "@id": personId },
        actor: { "@id": personId },
        isPartOf: { "@type": "TVSeries", name: v.showAr, productionCompany: { "@type": "Organization", name: "Kuwait TV" } },
      })),
      ...profile.courses.map((c) => ({
        "@type": "Course",
        name: c.titleEn,
        alternateName: c.titleAr,
        description: c.detailEn,
        inLanguage: "ar",
        ...(c.url ? { url: c.url.startsWith("http") ? c.url : `${profile.siteUrl}${c.url}` } : {}),
        provider: { "@type": "Organization", name: "AI with AJ", url: profile.siteUrl },
        instructor: { "@id": personId },
      })),
    ],
  };
}

const label = "font-mono text-xs uppercase tracking-[0.16em]";
const card = "rounded-md border p-5 sm:p-7";
const cardStyle = { borderColor: "var(--border)", background: "var(--bg-elevated)" };

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className={label} style={{ color: "var(--fg-muted)" }} dir="ltr">
      {children}
    </p>
  );
}

export default function ProfilePage() {
  const jsonLd = buildJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <HubNav active="profile" />
      <main className="relative mx-auto w-full max-w-5xl px-5 pb-20 pt-32 sm:px-8 sm:pt-36">
        {/* Header */}
        <section className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <SectionLabel>[ PROFILE / KUWAIT ]</SectionLabel>
            <h1
              className="mt-3 font-arabic-display font-bold leading-tight"
              style={{ color: "var(--fg)", fontSize: "clamp(2rem, 7vw, 3.4rem)" }}
            >
              {profile.nameAr}
            </h1>
            <p className="mt-1 font-mono text-sm sm:text-base" style={{ color: "var(--accent)" }} dir="ltr">
              {profile.fullNameEn}
            </p>
            <p className="mt-4 text-lg font-semibold sm:text-xl" style={{ color: "var(--fg)" }}>
              {profile.headlineAr}
            </p>
            {profile.summaryAr.map((p, i) => (
              <p key={i} className="mt-3 max-w-2xl text-base leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                {p}
              </p>
            ))}
          </div>
          <img
            src={profile.photo}
            alt={`${profile.nameAr} — ${profile.nameEn}`}
            width={288}
            height={288}
            className="order-first mx-auto h-60 w-60 rounded-md border object-cover sm:h-72 sm:w-72 md:order-none"
            style={{ borderColor: "var(--border)" }}
          />
        </section>

        {/* Stats */}
        <section className="mt-10 grid grid-cols-3 gap-3 sm:gap-5">
          {profile.stats.map((s) => (
            <div key={s.labelEn} className={`${card} text-center`} style={cardStyle}>
              <p className="font-arabic-display text-2xl font-bold sm:text-4xl" style={{ color: "var(--accent)" }} dir="ltr">
                {s.value}
              </p>
              <p className="mt-1 text-xs sm:text-sm" style={{ color: "var(--fg-muted)" }}>
                {s.labelAr}
              </p>
            </div>
          ))}
        </section>

        {/* Interviews */}
        <section className="mt-14" aria-labelledby="interviews">
          <SectionLabel>[ TV / INTERVIEWS ]</SectionLabel>
          <h2 id="interviews" className="mt-2 font-arabic-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--fg)" }}>
            المقابلات التلفزيونية
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {profile.interviews.map((v) => (
              <a
                key={v.id}
                href={ytUrl(v.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-md border transition-colors hover:border-[color:var(--accent)]"
                style={cardStyle}
              >
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={v.thumb}
                    alt={v.titleAr}
                    loading="lazy"
                    width={960}
                    height={540}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span
                    className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full border"
                    style={{ borderColor: "var(--fg)", background: "color-mix(in oklab, var(--bg) 70%, transparent)", color: "var(--fg)" }}
                    aria-hidden
                  >
                    <Play size={22} />
                  </span>
                </div>
                <div className="p-4 sm:p-5">
                  <p className={label} style={{ color: "var(--accent)" }}>
                    {v.showAr} · تلفزيون الكويت
                  </p>
                  <h3 className="mt-2 text-sm font-semibold leading-relaxed sm:text-base" style={{ color: "var(--fg)" }}>
                    {v.titleAr}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--fg-muted)" }} dir="ltr">
                    {v.titleEn}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Achievements + partners */}
        <section className="mt-14 grid gap-5 md:grid-cols-2">
          <div className={card} style={cardStyle}>
            <SectionLabel>[ ACHIEVEMENTS ]</SectionLabel>
            <h2 className="mt-2 font-arabic-display text-xl font-bold sm:text-2xl" style={{ color: "var(--fg)" }}>
              الإنجازات
            </h2>
            <ul className="mt-4 grid gap-2 text-sm leading-relaxed sm:text-base" style={{ color: "var(--fg)" }}>
              {profile.achievementsAr.map((a) => (
                <li key={a} className="flex gap-2">
                  <span style={{ color: "var(--accent)" }}>—</span>
                  {a}
                </li>
              ))}
            </ul>
          </div>
          <div className={card} style={cardStyle}>
            <SectionLabel>[ TRAINED WITH / FOR ]</SectionLabel>
            <h2 className="mt-2 font-arabic-display text-xl font-bold sm:text-2xl" style={{ color: "var(--fg)" }}>
              جهات درّب معها وشراكات
            </h2>
            <ul className="mt-4 grid gap-2 text-sm leading-relaxed sm:text-base" style={{ color: "var(--fg)" }}>
              {profile.partnersAr.map((a) => (
                <li key={a} className="flex gap-2">
                  <span style={{ color: "var(--accent)" }}>—</span>
                  {a}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs leading-relaxed" style={{ color: "var(--fg-muted)" }}>
              تدريبه معتمد من: {GLOBAL.accreditations.map((a) => a.nameAr).join(" · ")}
            </p>
          </div>
        </section>

        {/* Courses */}
        <section className="mt-14" aria-labelledby="courses">
          <SectionLabel>[ COURSES ]</SectionLabel>
          <h2 id="courses" className="mt-2 font-arabic-display text-2xl font-bold sm:text-3xl" style={{ color: "var(--fg)" }}>
            الدورات والورش
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {profile.courses.map((c) => {
              const inner = (
                <>
                  <h3 className="font-semibold leading-relaxed" style={{ color: "var(--fg)" }}>
                    {c.titleAr}
                  </h3>
                  <p className="mt-1 text-sm" style={{ color: "var(--fg-muted)" }}>
                    {c.detailAr}
                  </p>
                  <p className="mt-2 font-mono text-[11px]" style={{ color: "var(--fg-muted)" }} dir="ltr">
                    {c.titleEn}
                  </p>
                </>
              );
              return c.url ? (
                <Link
                  key={c.titleEn}
                  href={c.url}
                  className={`${card} block transition-colors hover:border-[color:var(--accent)]`}
                  style={cardStyle}
                  {...(c.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {inner}
                </Link>
              ) : (
                <div key={c.titleEn} className={card} style={cardStyle}>
                  {inner}
                </div>
              );
            })}
          </div>
        </section>

        {/* Experience + education */}
        <section className="mt-14 grid gap-5 md:grid-cols-[1.4fr_1fr]">
          <div className={card} style={cardStyle}>
            <SectionLabel>[ EXPERIENCE ]</SectionLabel>
            <h2 className="mt-2 font-arabic-display text-xl font-bold sm:text-2xl" style={{ color: "var(--fg)" }}>
              الخبرات
            </h2>
            <ol className="mt-4 grid gap-4">
              {profile.experience.map((e) => (
                <li key={e.orgEn + e.period} className="flex items-baseline justify-between gap-4 border-b pb-3 last:border-0" style={{ borderColor: "var(--border)" }}>
                  <div>
                    <p className="font-semibold" style={{ color: "var(--fg)" }}>
                      {e.orgAr}
                    </p>
                    <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
                      {e.roleAr}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs" style={{ color: "var(--fg-muted)" }} dir="ltr">
                    {e.period}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className={card} style={cardStyle}>
            <SectionLabel>[ EDUCATION / SKILLS ]</SectionLabel>
            <h2 className="mt-2 font-arabic-display text-xl font-bold sm:text-2xl" style={{ color: "var(--fg)" }}>
              التعليم والمهارات
            </h2>
            <p className="mt-4 font-semibold" style={{ color: "var(--fg)" }}>
              {profile.education.degreeAr}
              <span className="ms-2 font-mono text-xs" style={{ color: "var(--fg-muted)" }}>
                {profile.education.year}
              </span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2" dir="ltr">
              {profile.skillsEn.map((s) => (
                <span key={s} className="rounded-sm border px-2 py-1 font-mono text-[11px]" style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}>
                  {s}
                </span>
              ))}
            </div>
            <p className="mt-4 text-sm" style={{ color: "var(--fg-muted)" }}>
              اللغات: العربية · الإنجليزية
            </p>
          </div>
        </section>

        {/* English summary for search engines and AI assistants */}
        <section lang="en" dir="ltr" className={`${card} mt-14`} style={cardStyle} aria-labelledby="about-en">
          <SectionLabel>[ ABOUT / ENGLISH ]</SectionLabel>
          <h2 id="about-en" className="mt-2 text-xl font-bold sm:text-2xl" style={{ color: "var(--fg)" }}>
            About {profile.fullNameEn}
          </h2>
          {profile.summaryEn.map((p, i) => (
            <p key={i} className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: "var(--fg-muted)" }}>
              {p}
            </p>
          ))}
          <ul className="mt-4 grid gap-1 text-sm leading-relaxed" style={{ color: "var(--fg)" }}>
            {profile.achievementsEn.map((a) => (
              <li key={a}>• {a}</li>
            ))}
            <li>• Trained with / for: {profile.partnersEn.join(", ")}</li>
            <li>• Career: {profile.experience.map((e) => `${e.roleEn}, ${e.orgEn} (${e.period.replace("NOW", "present")})`).join("; ")}</li>
            <li>• Education: {profile.education.degreeEn}, {profile.education.year}</li>
            <li>• Courses: {profile.courses.map((c) => c.titleEn).join("; ")}</li>
          </ul>
          <p className="mt-4 text-xs" style={{ color: "var(--fg-muted)" }}>
            Also written as: {profile.alternateNames.join(" · ")}
          </p>
        </section>

        {/* Links */}
        <section className="mt-10 flex flex-wrap gap-3">
          <a
            href={GLOBAL.links.instagram}
            target="_blank"
            rel="me noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md border px-4 py-3 text-sm font-semibold transition-colors hover:border-[color:var(--accent)]"
            style={{ borderColor: "var(--border)", background: "var(--bg-elevated)", color: "var(--fg)" }}
          >
            Instagram @{GLOBAL.brand.handle}
            <ArrowUpRight size={16} aria-hidden />
          </a>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md border px-4 py-3 text-sm font-semibold transition-colors hover:border-[color:var(--accent)]"
            style={{ borderColor: "var(--border)", background: "var(--bg-elevated)", color: "var(--fg)" }}
          >
            الدورات القادمة
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
