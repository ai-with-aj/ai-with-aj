import Link from "next/link";

interface NavSkillsTabProps {
  active?: boolean;
}

// Right-side (RTL start) nav tab that opens the Claude skills downloads page.
export default function NavSkillsTab({ active = false }: NavSkillsTabProps) {
  return (
    <Link
      href="/skills"
      aria-current={active ? "page" : undefined}
      className="absolute right-5 inline-flex items-center border-b-2 py-1 text-sm font-medium transition-colors hover:text-[color:var(--fg)] sm:right-8"
      style={{
        color: active ? "var(--fg)" : "var(--fg-muted)",
        borderColor: active ? "var(--accent)" : "transparent",
      }}
    >
      السكلات
    </Link>
  );
}
