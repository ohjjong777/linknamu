import { connection } from "next/server";
import { profile } from "@/data/profile";
import { getClickCounts } from "@/lib/mongodb";

// GET /api/clicks → 모든 링크의 현재 클릭 수를 한 번에 돌려줍니다. 예: { "github": 42, ... }
export async function GET() {
  await connection(); // 요청마다 실행되도록(미리 렌더링하지 않도록) 표시

  const counts = await getClickCounts(profile.links.map((link) => link.id));

  return Response.json(counts, { headers: { "Cache-Control": "no-store" } });
}
