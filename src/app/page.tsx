import LinkList from "@/components/LinkList";
import ProfileHeader from "@/components/ProfileHeader";
import { profile } from "@/data/profile";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-7 pt-16 pb-10 sm:px-8 sm:pt-24">
      <ProfileHeader name={profile.name} bio={profile.bio} image={profile.image} />

      <LinkList links={profile.links} />

      <footer className="mt-auto pt-16 text-center text-xs font-medium tracking-wide text-stone-400 dark:text-stone-500">
        링크나무
      </footer>
    </main>
  );
}
