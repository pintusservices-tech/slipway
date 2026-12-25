import Link from "next/link";
import { BRAND } from "@/lib/brand";

export function BrandLogo({
  href = "/",
  size = "md",
}: {
  href?: string;
  size?: "sm" | "md";
}) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <span
        className={`inline-flex items-center justify-center rounded-lg bg-emerald-500 text-zinc-950 font-bold shadow-sm shadow-emerald-500/20 transition-transform group-hover:scale-105 ${
          size === "sm" ? "h-7 w-7" : "h-8 w-8"
        }`}
      >
        <svg
          width={size === "sm" ? 16 : 18}
          height={size === "sm" ? 16 : 18}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 17l16-8" />
          <path d="M7 20l13-6.5" />
          <path d="M4 12l9-4.5" />
        </svg>
      </span>
      <span
        className={`font-semibold tracking-tight text-zinc-50 ${
          size === "sm" ? "text-base" : "text-lg"
        }`}
      >
        {BRAND.name}
      </span>
    </Link>
  );
}
