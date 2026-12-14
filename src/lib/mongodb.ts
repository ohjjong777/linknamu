import { MongoClient } from "mongodb";

// 개발 중 핫 리로드로 연결이 계속 늘어나지 않도록 전역에 한 번만 만들어 둡니다.
const globalForMongo = globalThis as unknown as {
  mongoClientPromise?: Promise<MongoClient>;
};

/** MONGODB_URI가 없으면 null을 돌려줍니다. 이때 클릭 수는 기록하지 않습니다. */
export function getMongoClient(): Promise<MongoClient> | null {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;

  if (!globalForMongo.mongoClientPromise) {
    globalForMongo.mongoClientPromise = new MongoClient(uri).connect();
  }
  return globalForMongo.mongoClientPromise;
}

/** 링크 클릭 수를 1 올립니다. 실패해도 이동은 막지 않도록 예외를 삼킵니다. */
export async function recordClick(linkId: string): Promise<void> {
  const clientPromise = getMongoClient();
  if (!clientPromise) return;

  try {
    const client = await clientPromise;
    await client
      .db(process.env.MONGODB_DB ?? "linknamu")
      .collection("clicks")
      .updateOne(
        { linkId },
        { $inc: { count: 1 }, $set: { lastClickedAt: new Date() } },
        { upsert: true },
      );
  } catch (error) {
    // 연결이 끊겼으면 다음 요청에서 다시 연결하도록 캐시를 비웁니다.
    globalForMongo.mongoClientPromise = undefined;
    console.error("[linknamu] 클릭 수 기록 실패:", error);
  }
}
