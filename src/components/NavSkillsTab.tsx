import Link from "next/link";

interface NavSkillsTabProps {
  active?: "skills" | "profile";
}

const TABS = [
  { key: "skills", href: "/skills", label: "السكلات" },
  { key: "profile", href: "/abdullatif-algharaballi", label: "عن عبداللطيف الغربللي" },
] as const;

function Tabs({ active }: NavSkillsTabProps) {
  return (
    <>
      {TABS.map((t) => {
        const isActive = active === t.key;
        return (
          <Link
            key={t.key}
            href={t.href}
            aria-current={isActive ? "page" : undefined}
            className="inline-flex items-center whitespace-nowrap border-b-2 py-1 text-sm font-bold transition-colors sm:text-[15px]"
            style={{
              color: "var(--fg)",
              borderColor: isActive ? "var(--accent)" : "transparent",
              opacity: isActive ? 1 : 0.85,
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
    <div className="flex h-10 items-center justify-center gap-8 border-t" style={{ borderColor: "var(--border)" }}>
      <Tabs active={active} />
    </div>
  );
}
