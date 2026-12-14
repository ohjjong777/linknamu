"use client";

import { useEffect, useState } from "react";
import type { LinkItem } from "@/data/profile";
import LinkCard from "@/components/LinkCard";

// 처음엔 모두 0회로 보여 주고, /api/clicks 응답이 오면 실제 클릭 수로 바꿉니다.
export default function LinkList({ links }: { links: LinkItem[] }) {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    let cancelled = false;
    fetch("/api/clicks", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : {}))
      .then((data: Record<string, number>) => {
        // 응답 전에 누른 클릭(+1)이 덮어써지지 않도록 더 큰 값을 남깁니다.
        if (!cancelled) {
          setCounts((prev) => {
            const next = { ...data };
            for (const [id, n] of Object.entries(prev)) next[id] = Math.max(n, next[id] ?? 0);
            return next;
          });
        }
      })
      .catch(() => {}); // 실패하면 0회로 둡니다.
    return () => {
      cancelled = true;
    };
  }, []);

  // 카드를 누르면 서버(/go/{id})에서 1이 올라가므로 화면 숫자도 바로 1 올립니다.
  const handleClick = (id: string) => setCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));

  return (
    <ul className="mt-10 flex flex-col gap-4">
      {links.map((link) => (
        <li key={link.id}>
          <LinkCard link={link} count={counts[link.id] ?? 0} onClick={() => handleClick(link.id)} />
        </li>
      ))}
    </ul>
  );
}
