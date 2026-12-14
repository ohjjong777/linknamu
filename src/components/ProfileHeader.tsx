import Image from "next/image";

type Props = {
  name: string;
  bio: string;
  image: string;
};

export default function ProfileHeader({ name, bio, image }: Props) {
  return (
    <header className="flex flex-col items-center text-center">
      <Image
        src={image}
        alt={`${name} 프로필 사진`}
        width={112}
        height={112}
        priority
        className="h-24 w-24 rounded-full object-cover ring-4 ring-white/90 shadow-[0_12px_28px_-10px_rgb(180_90_40/0.45),0_2px_6px_rgb(120_60_30/0.12)] sm:h-28 sm:w-28 dark:ring-white/10"
      />
      <h1 className="mt-5 text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
        {name}
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">{bio}</p>
    </header>
  );
}
