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

/** 연결이 끊겼을 때 다음 요청에서 다시 연결하도록 캐시를 비웁니다. */
export function resetMongoClient(): void {
  globalForMongo.mongoClientPromise = undefined;
}

function clicksCollection(client: MongoClient) {
  return client
    .db(process.env.MONGODB_DB ?? "linknamu")
    .collection<{ linkId: string; count: number; lastClickedAt: Date }>("clicks");
}

/** 주어진 링크들의 클릭 수를 한 번에 가져옵니다. 기록이 없거나 DB를 못 쓰면 0입니다. */
export async function getClickCounts(linkIds: string[]): Promise<Record<string, number>> {
  const counts = Object.fromEntries(linkIds.map((id) => [id, 0]));
  const clientPromise = getMongoClient();
  if (!clientPromise) return counts;

  try {
    const client = await clientPromise;
    const docs = await clicksCollection(client)
      .find({ linkId: { $in: linkIds } }, { projection: { _id: 0, linkId: 1, count: 1 } })
      .toArray();
    for (const doc of docs) counts[doc.linkId] = doc.count;
  } catch (error) {
    resetMongoClient();
    console.error("[linknamu] 클릭 수 조회 실패:", error);
  }
  return counts;
}

/** 링크 클릭 수를 1 올립니다. 실패해도 이동은 막지 않도록 예외를 삼킵니다. */
export async function recordClick(linkId: string): Promise<void> {
  const clientPromise = getMongoClient();
  if (!clientPromise) return;

  try {
    const client = await clientPromise;
    await clicksCollection(client).updateOne(
      { linkId },
      { $inc: { count: 1 }, $set: { lastClickedAt: new Date() } },
      { upsert: true },
    );
  } catch (error) {
    resetMongoClient();
    console.error("[linknamu] 클릭 수 기록 실패:", error);
  }
}
