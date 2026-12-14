import type { LinkItem } from "@/data/profile";

// 클릭하면 /go/{id}를 거쳐 클릭 수가 기록된 뒤 실제 링크로 이동합니다.
export default function LinkCard({ link }: { link: LinkItem }) {
  return (
    <a
      href={`/go/${encodeURIComponent(link.id)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="block w-full rounded-2xl border border-zinc-200 bg-white px-5 py-4 text-center font-medium shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600"
    >
      {link.title}
    </a>
  );
}
