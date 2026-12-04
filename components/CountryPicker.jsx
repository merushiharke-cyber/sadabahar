"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { COUNTRIES } from "../lib/country";

// Lets the visitor override the detected country. The choice is saved in a
// cookie, and it always wins over the automatic detection.
export default function CountryPicker({ current }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const onChange = (e) => {
    const value = e.target.value;
    document.cookie = `country=${value}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => router.refresh());
  };

  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">Choose your country</span>

      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute left-3 h-4 w-4 fill-none stroke-current"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
      </svg>

      <select
        value={current}
        onChange={onChange}
        disabled={pending}
        className="max-w-[10.5rem] cursor-pointer appearance-none truncate rounded-full border border-white/25 bg-black/30 py-2 pl-9 pr-8 text-xs text-[#E8E2D6] backdrop-blur-md transition hover:bg-white/20 disabled:opacity-60 sm:max-w-none sm:text-sm"
      >
        {Object.entries(COUNTRIES).map(([code, c]) => (
          <option key={code} value={code} className="bg-[#171512] text-[#E8E2D6]">
            {c.name}
          </option>
        ))}
      </select>

      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute right-3 h-3.5 w-3.5 fill-none stroke-current"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </label>
  );
}
