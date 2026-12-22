"use client";

import Link from "next/link";
import BrandNavMark from "@/components/BrandNavMark";
import NavTabsRow from "@/components/NavSkillsTab";
import { getAllCourses, type ResolvedCourse } from "@/lib/site";

interface NavProps {
  course?: ResolvedCourse;
}

export default function Nav({ course }: NavProps = {}) {
  // Show the back link only when there's a hub to go back to (≥2 courses).
  const showBack = Boolean(course) && getAllCourses().length > 1;

  return (
    // Always a dark bar, so the tabs stay readable over the robot scene.
    <header
      className="fixed top-0 inset-x-0 z-50 border-b backdrop-blur-md"
      style={{
        background: "color-mix(in oklab, var(--bg) 80%, transparent)",
        borderColor: "var(--border)",
      }}
    >
      <nav className="relative mx-auto flex h-14 max-w-7xl items-center justify-center px-5 sm:px-8">
        {showBack && (
          <Link
            href="/"
            className="absolute left-5 inline-flex items-center gap-2 text-sm font-medium transition-colors sm:left-8"
            style={{ color: "var(--fg-muted)" }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLElement).style.color = "var(--course-accent)")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLElement).style.color = "var(--fg-muted)")
            }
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

        <BrandNavMark course={course} compact />
      </nav>
      <NavTabsRow />
    </header>
  );
}
