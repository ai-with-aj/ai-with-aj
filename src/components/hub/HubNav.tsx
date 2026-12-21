import Link from "next/link";
import BrandNavMark from "@/components/BrandNavMark";
import NavSkillsTab from "@/components/NavSkillsTab";

interface HubNavProps {
  active?: "courses" | "skills" | "profile";
}

export default function HubNav({ active = "courses" }: HubNavProps) {
  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b backdrop-blur-md"
      style={{
        borderColor: "var(--border)",
        background: "color-mix(in oklab, var(--bg) 78%, transparent)",
      }}
    >
      <nav className="relative mx-auto flex h-14 max-w-7xl items-center justify-center px-5 sm:px-8">
        {active === "courses" && (
          <Link
            href="/abdullatif-algharaballi"
            className="absolute left-5 inline-flex items-center text-sm font-medium transition-colors hover:text-[color:var(--fg)] sm:left-8"
            style={{ color: "var(--fg-muted)" }}
          >
            عن المدرّب
          </Link>
        )}
        {active !== "courses" && (
          <Link
            href="/"
            className="absolute left-5 inline-flex items-center gap-2 text-sm font-medium transition-colors hover:text-[color:var(--fg)] sm:left-8"
            style={{ color: "var(--fg-muted)" }}
          >
            <span>الورش</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </Link>
        )}
        <BrandNavMark compact />
        <NavSkillsTab active={active === "skills"} />
      </nav>
    </header>
  );
}
