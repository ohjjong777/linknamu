import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import MealPlanner from "@/components/MealPlanner";
import { todayInKorea } from "@/lib/week";

export const metadata: Metadata = {
  title: "식단 | 링크나무",
  description: "한 주의 식단을 관리합니다.",
};

export default function MealsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-10 pb-10 sm:px-8">
      <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">식단</h1>
      <Suspense
        fallback={<p className="mt-6 text-sm text-stone-600 dark:text-stone-400">불러오는 중…</p>}
      >
        <CurrentMealPlanner />
      </Suspense>
    </main>
  );
}

async function CurrentMealPlanner() {
  await connection(); // 빌드한 날이 아니라 요청한 날의 날짜를 쓰도록 표시
  return <MealPlanner today={todayInKorea()} />;
}
