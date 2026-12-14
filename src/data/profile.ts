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
  /** public/ 기준 경로 또는 next.config.ts에서 허용한 외부 이미지 URL */
  image: string;
  links: LinkItem[];
};

export const profile: Profile = {
  name: "김개발",
  bio: "풀스택 개발자 | 요즘에는 AI 개발에 관심이 많아요",
  image: "https://placehold.co/224x224/orange/white/png",
  links: [
    { id: "github", title: "💻 깃허브", url: "https://github.com/ohjjong777" },
    { id: "blog", title: "📝 블로그", url: "https://blog.naver.com/ohjjong777" },
    { id: "email", title: "📧 이메일", url: "mailto:ohjjong777@naver.com" },
  ],
};

export function findLink(id: string): LinkItem | undefined {
  return profile.links.find((link) => link.id === id);
}
