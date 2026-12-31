import Link from "next/link";
import aiVideo from "@/content/courses/ai-video.json";

// Same blue as the site's course dates and AI Video accent.
const TAB_BLUE = aiVideo.accentColor;

interface NavSkillsTabProps {
  active?: "skills" | "profile";
}

const TABS = [
  { key: "skills", href: "/skills", label: "السكلات" },
  { key: "profile", href: "/abdullatif-algharaballi", label: "عن عبداللطيف الغربللي" },
  { key: "company", href: "https://ai-fw.replit.app/", label: "شركتنا للدعايات" },
] as const;

function Tabs({ active }: NavSkillsTabProps) {
  return (
    <>
      {TABS.map((t) => {
        const isActive = active === t.key;
        const isSkills = t.key === "skills";
        return (
          <Link
            key={t.key}
            href={t.href}
            {...(t.href.startsWith("http") && { target: "_blank", rel: "noopener" })}
            aria-current={isActive ? "page" : undefined}
            className={`inline-flex items-center whitespace-nowrap text-sm font-bold transition-colors sm:text-[15px] ${
              isSkills ? "neon-frame px-3 py-1" : "border-b-2 py-1"
            }`}
            style={{
              color: TAB_BLUE,
              borderColor: isActive ? TAB_BLUE : "transparent",
            }}
          >
            {t.label}
          </Link>
        );
      })}
    </>
  );
}

// The tabs sit in a slim centered row under the ai.with.aj handle on every screen size.
export default function NavTabsRow({ active }: NavSkillsTabProps) {
  return (
    <div className="flex h-10 items-center justify-center gap-4 sm:gap-8 border-t" style={{ borderColor: "var(--border)" }}>
      <Tabs active={active} />
    </div>
  );
}
