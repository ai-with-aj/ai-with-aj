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
            className="inline-flex items-center whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors hover:text-[color:var(--fg)]"
            style={{
              color: isActive ? "var(--fg)" : "var(--fg-muted)",
              borderColor: isActive ? "var(--accent)" : "transparent",
            }}
          >
            {t.label}
          </Link>
        );
      })}
    </>
  );
}

// Right-side (RTL start) nav tabs on desktop: Claude skills downloads, then the instructor profile.
export default function NavSkillsTab({ active }: NavSkillsTabProps) {
  return (
    <div className="absolute right-8 hidden items-center gap-6 sm:flex">
      <Tabs active={active} />
    </div>
  );
}

// On phones the same tabs sit in a slim row under the centered handle, so they never collide with it.
export function NavTabsMobileRow({ active }: NavSkillsTabProps) {
  return (
    <div className="flex h-9 items-center justify-center gap-6 border-t sm:hidden" style={{ borderColor: "var(--border)" }}>
      <Tabs active={active} />
    </div>
  );
}
