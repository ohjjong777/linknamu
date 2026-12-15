import type { MongoClient } from "mongodb";
import { defaultMenus, type DayMeals, type MealType } from "@/data/meals";
import { getMongoClient, resetMongoClient } from "@/lib/mongodb";

// 날짜와 메뉴 이름을 _id로 써서, 동시에 저장해도 같은 날짜·메뉴가 두 번 생기지 않게 합니다.
type MealDoc = DayMeals & { _id: string; updatedAt: Date };
type MenuDoc = { _id: string; createdAt: Date };

function collections(client: MongoClient) {
  const db = client.db(process.env.MONGODB_DB ?? "linknamu");
  return { meals: db.collection<MealDoc>("meals"), menus: db.collection<MenuDoc>("menus") };
}

// 클릭 수와 달리 저장 실패를 사용자가 알아야 하므로 예외를 삼키지 않습니다.
async function withCollections<T>(
  run: (c: ReturnType<typeof collections>) => Promise<T>,
): Promise<T> {
  const clientPromise = getMongoClient();
  if (!clientPromise) throw new Error("MONGODB_URI가 설정되지 않았습니다.");

  try {
    return await run(collections(await clientPromise));
  } catch (error) {
    resetMongoClient();
    throw error;
  }
}

/** 주어진 날짜들의 식단과, 콤보박스에 보여 줄 전체 메뉴를 가져옵니다. */
export function getMeals(
  dates: string[],
): Promise<{ meals: Record<string, DayMeals>; menus: string[] }> {
  return withCollections(async (c) => {
    const [mealDocs, menuDocs] = await Promise.all([
      c.meals.find({ _id: { $in: dates } }, { projection: { updatedAt: 0 } }).toArray(),
      c.menus.find().sort({ createdAt: 1 }).toArray(),
    ]);
    return {
      meals: Object.fromEntries(mealDocs.map(({ _id, ...day }) => [_id, day])),
      menus: [...new Set([...defaultMenus, ...menuDocs.map((doc) => doc._id)])],
    };
  });
}

/** 한 끼를 저장합니다. menu가 빈 문자열이면 그 끼니를 비웁니다. */
export function saveMeal(date: string, type: MealType, menu: string): Promise<void> {
  return withCollections(async (c) => {
    const now = new Date();
    if (!menu) {
      await c.meals.updateOne({ _id: date }, { $unset: { [type]: "" }, $set: { updatedAt: now } });
      return;
    }
    if (!defaultMenus.includes(menu)) {
      await c.menus.updateOne(
        { _id: menu },
        { $setOnInsert: { createdAt: now } },
        { upsert: true },
      );
    }
    await c.meals.updateOne(
      { _id: date },
      { $set: { [type]: menu, updatedAt: now } },
      { upsert: true },
    );
  });
}
