// 프로필과 링크 목록. 이 파일만 고치면 페이지 내용이 바뀝니다.

export type LinkItem = {
  /** 클릭 수 집계에 쓰는 고유 id. 한 번 정하면 바꾸지 마세요. */
  id: string;
  title: string;
  url: string;
};

export type Profile = {
  name: string;
  bio: string;
  /** public/ 기준 경로 */
  image: string;
  links: LinkItem[];
};

export const profile: Profile = {
  name: "김클로드",
  bio: "세계 최강 바이브코더",
  image: "/profile.svg",
  links: [
    { id: "github", title: "GitHub", url: "https://github.com" },
    { id: "blog", title: "블로그", url: "https://example.com/blog" },
    { id: "instagram", title: "Instagram", url: "https://instagram.com" },
  ],
};

export function findLink(id: string): LinkItem | undefined {
  return profile.links.find((link) => link.id === id);
}
