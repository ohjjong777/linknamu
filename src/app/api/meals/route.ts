import type { NextRequest } from "next/server";
import { MENU_MAX_LENGTH, mealTypes } from "@/data/meals";
import { getMeals, saveMeal } from "@/lib/meals";
import { datesOfWeek, isDateString } from "@/lib/week";

const badRequest = () => Response.json({ error: "잘못된 요청입니다." }, { status: 400 });

// GET /api/meals?start=2026-12-14 → 시작일부터 7일의 식단과 선택할 수 있는 메뉴 목록
export async function GET(request: NextRequest) {
  const start = request.nextUrl.searchParams.get("start");
  if (!isDateString(start)) return badRequest();

  try {
    const data = await getMeals(datesOfWeek(start));
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[linknamu] 식단 조회 실패:", error);
    return Response.json({ error: "식단을 불러오지 못했습니다." }, { status: 503 });
  }
}

// PUT /api/meals { date, type, menu } → 한 끼 저장. menu가 빈 문자열이면 비웁니다.
export async function PUT(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const date = body?.date;
  const type = mealTypes.find((meal) => meal.id === body?.type)?.id;
  const menu = typeof body?.menu === "string" ? body.menu.trim() : null;
  if (!isDateString(date) || !type || menu === null || menu.length > MENU_MAX_LENGTH) {
    return badRequest();
  }

  try {
    await saveMeal(date, type, menu);
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("[linknamu] 식단 저장 실패:", error);
    return Response.json({ error: "식단을 저장하지 못했습니다." }, { status: 503 });
  }
}
