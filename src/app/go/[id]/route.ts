import { connection, type NextRequest } from "next/server";
import { findLink } from "@/data/profile";
import { recordClick } from "@/lib/mongodb";

// /go/{링크 id} → 클릭 수를 기록하고 실제 링크로 이동합니다.
export async function GET(_request: NextRequest, ctx: RouteContext<"/go/[id]">) {
  await connection(); // 요청마다 실행되도록(미리 렌더링하지 않도록) 표시

  const { id } = await ctx.params;
  const link = findLink(id);
  if (!link) {
    return new Response("링크를 찾을 수 없습니다.", { status: 404 });
  }

  await recordClick(link.id);

  return new Response(null, {
    status: 302,
    headers: { Location: link.url, "Cache-Control": "no-store" },
  });
}
