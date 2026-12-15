"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/home", label: "HOME" },
  { href: "/meals", label: "식단" },
];

export default function NavMenu() {
  const pathname = usePathname();
  return (
    <nav aria-label="주 메뉴" className="flex justify-center gap-2 px-5 pt-5">
      {items.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="rounded-full px-5 py-2.5 text-sm font-semibold text-stone-600 transition hover:bg-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 aria-[current=page]:bg-white/70 aria-[current=page]:text-stone-900 dark:text-stone-400 dark:hover:bg-white/5 dark:aria-[current=page]:bg-white/10 dark:aria-[current=page]:text-stone-50"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
