import type { Metadata } from "next";
import { Download } from "lucide-react";
import HubNav from "@/components/hub/HubNav";
import Footer from "@/components/sections/Footer";
import skills from "@/content/skills.json";

export const metadata: Metadata = {
  title: "Claude Skills — AI with AJ",
  description: skills.introAr,
};

export default function SkillsPage() {
  return (
    <>
      <HubNav active="skills" />
      <main className="relative mx-auto w-full max-w-5xl px-5 pb-20 pt-32 sm:px-8 sm:pt-36">
        <p
          className="font-mono text-xs uppercase tracking-[0.16em]"
          style={{ color: "var(--fg-muted)" }}
          dir="ltr"
        >
          [ CLAUDE / SKILLS ]
        </p>
        <h1
          className="mt-3 font-arabic-display font-bold leading-tight"
          style={{ color: "var(--fg)", fontSize: "clamp(1.9rem, 7vw, 3.2rem)" }}
        >
          {skills.titleAr}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--fg-muted)" }}>
          {skills.introAr}
        </p>

        <div
          className="mt-6 rounded-md border px-4 py-3 text-sm leading-relaxed"
          style={{ borderColor: "var(--border)", background: "var(--bg-elevated)", color: "var(--fg)" }}
        >
          {skills.desktopNoteAr}
        </div>

        <section className="mt-10 grid gap-5 md:grid-cols-2">
          {skills.skills.map((s) => (
            <article
              key={s.id}
              className="flex flex-col rounded-md border p-5 sm:p-7"
              style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}
            >
              <p
                className="font-mono text-sm font-semibold uppercase tracking-[0.08em]"
                style={{ color: "var(--accent)" }}
                dir="ltr"
              >
                {s.nameEn}
              </p>
              <h2 className="mt-1 font-arabic-display text-xl font-bold sm:text-2xl" style={{ color: "var(--fg)" }}>
                {s.nameAr}
              </h2>
              <p className="mt-3 flex-1 text-sm leading-relaxed sm:text-base" style={{ color: "var(--fg-muted)" }}>
                {s.descriptionAr}
              </p>
              <p
                className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em]"
                style={{ color: "var(--fg-muted)" }}
                dir="ltr"
              >
                {s.version ? `v${s.version} · ` : ""}ZIP · {s.size} · {s.credit}
              </p>
              <a
                href={s.download}
                download
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-md border px-5 py-3 text-sm font-semibold transition-colors hover:border-[color:var(--accent)]"
                style={{ borderColor: "var(--border)", background: "var(--bg)", color: "var(--fg)" }}
              >
                <Download size={16} aria-hidden />
                تحميل السكل
              </a>
            </article>
          ))}
        </section>

        <section
          className="mt-12 rounded-md border p-5 sm:p-7"
          style={{ borderColor: "var(--border)", background: "var(--bg-elevated)" }}
        >
          <h2 className="font-arabic-display text-xl font-bold sm:text-2xl" style={{ color: "var(--fg)" }}>
            {skills.stepsTitleAr}
          </h2>
          <ol className="mt-5 grid gap-4">
            {skills.stepsAr.map((step, i) => (
              <li key={i} className="flex items-start gap-4">
                <span
                  className="font-arabic-display text-2xl font-bold leading-none"
                  style={{ color: "var(--accent)" }}
                  dir="ltr"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="pt-1 text-sm leading-relaxed sm:text-base" style={{ color: "var(--fg)" }}>
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <Footer />
    </>
  );
}
