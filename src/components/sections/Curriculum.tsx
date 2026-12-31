"use client";

import type {
  CurriculumDay as Day,
  CurriculumBonus as Bonus,
  ResolvedCourse,
} from "@/lib/site";
import Reveal from "@/components/motion/Reveal";
import { toolIcon } from "@/lib/toolIcons";

interface CurriculumProps {
  course: ResolvedCourse;
}

export default function Curriculum({ course }: CurriculumProps) {
  const c = course.copy.curriculumSection;
  const accentBorder =
    "color-mix(in oklab, var(--course-accent) 42%, var(--border))";
  const toolBorder =
    "color-mix(in oklab, var(--course-accent) 34%, var(--border))";

  return (
    <section
      id="curriculum"
      aria-label="المنهج"
      className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 py-12 sm:py-16 border-t"
      style={{ borderColor: accentBorder }}
    >
      <div className="mb-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2
          className="font-arabic-display text-4xl sm:text-5xl font-bold leading-tight"
          style={{ color: "var(--fg)" }}
        >
          {c.headlinePrefixAr}
          <span style={{ color: "var(--course-accent)" }}>{c.headlineAccentAr}</span>
        </h2>
        {c.tagline.trim() && (
          <p
            className="max-w-sm text-sm sm:text-base leading-relaxed"
            style={{ color: "var(--fg-muted)" }}
          >
            {c.tagline}
          </p>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {course.curriculum.days.map((item, i) => (
          <Reveal key={`day-${item.index}`} delay={i * 60} className="h-full">
            <DayCard
              item={item}
              cardBorder={accentBorder}
              toolBorder={toolBorder}
            />
          </Reveal>
        ))}
      </div>

      <div className="h-14" />

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {course.curriculum.bonus.map((item, i) => (
          <Reveal key={`bonus-${item.index}`} delay={i * 60} className="h-full">
            <BonusCard item={item} cardBorder={accentBorder} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function CardShell({
  children,
  borderColor,
}: {
  children: React.ReactNode;
  borderColor: string;
}) {
  return (
    <article
      className="group relative flex h-full min-h-[260px] flex-col justify-between border p-7 transition-colors sm:p-8"
      style={{ background: "var(--bg)", borderColor }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background = "var(--bg-elevated)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = "var(--bg)";
      }}
    >
      {children}
    </article>
  );
}

/** Decorative: the app name is always written next to it. */
function ToolIcon({ name, className }: { name: string; className: string }) {
  const src = toolIcon(name);
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={`${className} w-auto shrink-0`} />;
}

function DayCard({
  item,
  cardBorder,
  toolBorder,
}: {
  item: Day;
  cardBorder: string;
  toolBorder: string;
}) {
  // Apps with their own block already show their name and icon there.
  const chips = item.toolNames.filter(
    (tn) => !item.apps.some((app) => app.name === tn)
  );

  return (
    <CardShell borderColor={cardBorder}>
      <div>
        <span
          className="mb-8 block font-arabic-display text-6xl sm:text-7xl font-semibold leading-none"
          style={{ color: "var(--course-accent)" }}
        >
          {item.index}
        </span>
        <h3
          className="font-arabic text-xl font-semibold leading-snug"
          style={{ color: "var(--fg)" }}
        >
          {item.titleAr}
        </h3>
        {item.bodyAr && (
          <p
            className="mt-3 text-sm leading-relaxed"
            style={{ color: "var(--fg-muted)" }}
          >
            {item.bodyAr}
          </p>
        )}

        {item.apps.map((app) => (
          <div key={app.name} className="mt-5">
            <h4
              className="flex items-center gap-2.5 text-sm font-semibold"
              style={{ color: "var(--fg)" }}
            >
              <ToolIcon name={app.name} className="h-6" />
              <span dir="ltr">{app.name}</span>
            </h4>
            <ul
              className="mt-2 list-disc ps-4 text-sm leading-relaxed"
              style={{ color: "var(--fg-muted)" }}
            >
              {app.pointsAr.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        ))}

        {chips.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-1.5">
            {chips.map((tn) => (
              <span
                key={tn}
                dir="ltr"
                className="flex items-center gap-2 border px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider"
                style={{
                  borderColor: toolBorder,
                  color: "var(--fg-muted)",
                }}
              >
                <ToolIcon name={tn} className="h-4" />
                {tn}
              </span>
            ))}
          </div>
        )}
      </div>
    </CardShell>
  );
}

function BonusCard({
  item,
  cardBorder,
}: {
  item: Bonus;
  cardBorder: string;
}) {
  return (
    <CardShell borderColor={cardBorder}>
      <div>
        <h3
          className="font-arabic text-xl font-semibold leading-snug"
          style={{ color: "var(--fg)" }}
        >
          {item.titleAr}
        </h3>
        <p
          className="mt-3 text-sm leading-relaxed"
          style={{ color: "var(--fg-muted)" }}
        >
          {item.bodyAr}
        </p>
      </div>
    </CardShell>
  );
}
