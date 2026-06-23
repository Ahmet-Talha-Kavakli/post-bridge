import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authenticateApiKey } from "@/lib/api-keys";
import { getStats } from "@/lib/queries";

// Postly MCP sunucusu (Streamable HTTP, JSON-RPC 2.0).
// AI ajanları (Claude, ChatGPT, vb.) Postly'yi araç olarak kullanır.
// Kimlik: Authorization: Bearer <API anahtarı>.

const TOOLS = [
  {
    name: "list_accounts",
    description: "Bağlı sosyal medya hesaplarını listeler (platform, kullanıcı adı, takipçi).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "create_post",
    description: "Yeni bir gönderi oluşturur veya zamanlar. scheduled_at verilirse zamanlanır.",
    inputSchema: {
      type: "object",
      properties: {
        caption: { type: "string", description: "Gönderi metni" },
        account_ids: { type: "array", items: { type: "string" }, description: "Hedef hesap kimlikleri" },
        scheduled_at: { type: "string", description: "ISO tarih (opsiyonel)" },
      },
      required: ["caption"],
    },
  },
  {
    name: "list_posts",
    description: "Gönderileri listeler. status ile filtrelenebilir (scheduled, published, draft).",
    inputSchema: {
      type: "object",
      properties: { status: { type: "string" } },
    },
  },
  {
    name: "get_analytics",
    description: "Hesabın özet analitiğini döndürür (takipçi, erişim, etkileşim oranı).",
    inputSchema: { type: "object", properties: {} },
  },
];

function rpc(id: unknown, result: unknown) {
  return NextResponse.json({ jsonrpc: "2.0", id, result });
}
function rpcError(id: unknown, code: number, message: string) {
  return NextResponse.json({ jsonrpc: "2.0", id, error: { code, message } });
}

export async function POST(req: Request) {
  const auth = await authenticateApiKey(req);
  const body = await req.json().catch(() => null);
  if (!body) return rpcError(null, -32700, "Parse error");
  const { id, method, params } = body;

  // initialize, tools/list herkese açık; tools/call kimlik ister.
  if (method === "initialize") {
    return rpc(id, {
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "postly", version: "1.0.0" },
    });
  }
  if (method === "tools/list") {
    return rpc(id, { tools: TOOLS });
  }
  if (method === "tools/call") {
    if (!auth) return rpcError(id, -32001, "Yetkisiz — geçerli API anahtarı gerekli.");
    const { name, arguments: args } = params ?? {};
    try {
      const text = await callTool(auth.brand.id, name, args ?? {});
      return rpc(id, { content: [{ type: "text", text }] });
    } catch (e) {
      return rpcError(id, -32603, e instanceof Error ? e.message : "Araç hatası");
    }
  }
  return rpcError(id, -32601, `Bilinmeyen metot: ${method}`);
}

async function callTool(brandId: string, name: string, args: Record<string, unknown>) {
  switch (name) {
    case "list_accounts": {
      const accounts = await prisma.socialAccount.findMany({ where: { brandId } });
      return JSON.stringify(
        accounts.map((a) => ({ id: a.id, platform: a.platform, handle: a.handle, followers: a.followers })),
        null,
        2,
      );
    }
    case "list_posts": {
      const status = args.status as string | undefined;
      const posts = await prisma.post.findMany({
        where: { brandId, ...(status ? { status } : {}) },
        take: 50,
        orderBy: { scheduledAt: "asc" },
      });
      return JSON.stringify(
        posts.map((p) => ({ id: p.id, caption: p.caption, status: p.status, scheduled_at: p.scheduledAt })),
        null,
        2,
      );
    }
    case "create_post": {
      const caption = String(args.caption ?? "");
      if (!caption.trim()) throw new Error("caption zorunlu");
      const accountIds = (args.account_ids as string[]) ?? [];
      const accounts = await prisma.socialAccount.findMany({
        where: { brandId, id: { in: accountIds } },
      });
      const scheduledAt = args.scheduled_at ? new Date(String(args.scheduled_at)) : null;
      const post = await prisma.post.create({
        data: {
          brandId,
          caption,
          status: scheduledAt ? "scheduled" : "draft",
          scheduledAt,
          targets: { create: accounts.map((a) => ({ accountId: a.id, status: "pending" })) },
        },
      });
      return `Gönderi oluşturuldu: ${post.id} (${post.status})`;
    }
    case "get_analytics": {
      const s = await getStats(brandId);
      return JSON.stringify(
        { followers: s.followers, reach: s.totalReach, engagement_rate: s.engagementRate, accounts: s.accounts },
        null,
        2,
      );
    }
    default:
      throw new Error(`Bilinmeyen araç: ${name}`);
  }
}

// GET — sağlık/keşif (MCP istemcileri bazen yoklar).
export async function GET() {
  return NextResponse.json({
    name: "postly",
    version: "1.0.0",
    transport: "streamable-http",
    tools: TOOLS.map((t) => t.name),
  });
}
