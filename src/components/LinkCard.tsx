import type { LinkItem } from "@/data/profile";

// 클릭하면 /go/{id}를 거쳐 클릭 수가 기록된 뒤 실제 링크로 이동합니다.
// 메일(mailto:) 링크는 새 탭 없이 열어서 빈 탭이 남지 않게 합니다.
// 오른쪽에는 이 링크의 클릭 수를 작은 글자로 보여 줍니다.
type Props = {
  link: LinkItem;
  count: number;
  onClick?: () => void;
};

export default function LinkCard({ link, count, onClick }: Props) {
  const isMail = link.url.startsWith("mailto:");
  return (
    <a
      href={`/go/${encodeURIComponent(link.id)}`}
      target={isMail ? undefined : "_blank"}
      rel={isMail ? undefined : "noopener noreferrer"}
      onClick={onClick}
      className="relative block w-full rounded-3xl border border-white/70 bg-white/45 px-16 py-[18px] text-center text-[15px] font-semibold text-stone-800 shadow-[0_6px_24px_-12px_rgb(150_80_40/0.25)] backdrop-blur-xl transition duration-200 ease-out hover:bg-white/65 hover:shadow-[0_10px_28px_-12px_rgb(150_80_40/0.3)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 dark:border-white/10 dark:bg-white/5 dark:text-stone-100 dark:hover:bg-white/10"
    >
      {link.title}
      <span className="absolute top-1/2 right-6 -translate-y-1/2 text-xs font-medium text-stone-500 tabular-nums dark:text-stone-400">
        {count.toLocaleString("ko-KR")}회
      </span>
    </a>
  );
}
