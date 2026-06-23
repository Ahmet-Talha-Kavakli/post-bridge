import type { Metadata } from "next";
import {
  Sparkle,
  ListChecks,
  PaperPlaneTilt,
  Article,
  ChartLineUp,
} from "@phosphor-icons/react/dist/ssr";
import { CodeBlock, Code } from "@/components/docs/code-block";
import { DocsPageHeader, DocsCta } from "@/components/docs/docs-shell";
import { DocsToc } from "@/components/docs/docs-toc";

export const metadata: Metadata = {
  title: "MCP Sunucusu — AI ajanları Postly'yi araç olarak kullansın | Postly",
  description:
    "Postly MCP sunucusu (Streamable HTTP, Bearer kimlik). Claude Desktop ve Cursor için kopyalanabilir config. Dört araç: list_accounts, create_post, list_posts, get_analytics. Sosyal medya panellerinde nadir bir yetenek.",
  alternates: { canonical: "/docs/mcp" },
};

const TOC = [
  { id: "nadir", label: "Nadir yetenek" },
  { id: "uc-nokta", label: "Uç nokta" },
  { id: "kurulum", label: "Kurulum" },
  { id: "araclar", label: "Araçlar" },
  { id: "json-rpc", label: "Ham JSON-RPC" },
];

const TOOLS = [
  {
    icon: ListChecks,
    name: "list_accounts",
    desc: "Bağlı sosyal medya hesaplarını listeler (platform, kullanıcı adı, takipçi).",
    schema: `{
  "name": "list_accounts",
  "inputSchema": { "type": "object", "properties": {} }
}`,
  },
  {
    icon: PaperPlaneTilt,
    name: "create_post",
    desc: "Yeni bir gönderi oluşturur veya zamanlar. scheduled_at verilirse zamanlanır.",
    schema: `{
  "name": "create_post",
  "inputSchema": {
    "type": "object",
    "properties": {
      "caption": { "type": "string" },
      "account_ids": { "type": "array", "items": { "type": "string" } },
      "scheduled_at": { "type": "string" }
    },
    "required": ["caption"]
  }
}`,
  },
  {
    icon: Article,
    name: "list_posts",
    desc: "Gönderileri listeler. status ile filtrelenebilir (scheduled, published, draft).",
    schema: `{
  "name": "list_posts",
  "inputSchema": {
    "type": "object",
    "properties": { "status": { "type": "string" } }
  }
}`,
  },
  {
    icon: ChartLineUp,
    name: "get_analytics",
    desc: "Hesabın özet analitiğini döndürür (takipçi, erişim, etkileşim oranı).",
    schema: `{
  "name": "get_analytics",
  "inputSchema": { "type": "object", "properties": {} }
}`,
  },
];

const CLAUDE_CONFIG = `{
  "mcpServers": {
    "postly": {
      "type": "http",
      "url": "https://postly.app/api/mcp",
      "headers": {
        "Authorization": "Bearer pk_live_xxxxxxxxxxxx"
      }
    }
  }
}`;

const CURSOR_CONFIG = `{
  "mcpServers": {
    "postly": {
      "url": "https://postly.app/api/mcp",
      "headers": {
        "Authorization": "Bearer pk_live_xxxxxxxxxxxx"
      }
    }
  }
}`;

const HANDSHAKE = `# tools/list — kimlik gerektirmez, araçları keşfeder
curl -X POST https://postly.app/api/mcp \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# tools/call — Bearer anahtarı ister
curl -X POST https://postly.app/api/mcp \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer pk_live_xxx" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "create_post",
      "arguments": { "caption": "AI'dan selam", "account_ids": ["acc_123"] }
    }
  }'`;

export default function Page() {
  return (
    <div className="flex gap-10">
      <div className="min-w-0 max-w-[760px] flex-1">
        <DocsPageHeader
          crumb="MCP Sunucusu"
          badge="Streamable HTTP · JSON-RPC 2.0"
          title={
            <>
              MCP sunucusu — <span className="text-grad">AI ajanları</span>{" "}
              Postly&apos;yi araç olarak kullansın
            </>
          }
          desc={
            <>
              Postly bir MCP (Model Context Protocol) sunucusu açar. Claude, Cursor
              ya da kendi yazdığın ajan; hesaplarını okuyup gönderi oluşturmayı{" "}
              <span className="font-semibold text-[var(--color-ink)]">
                doğal dille
              </span>{" "}
              yapar — sen REST çağrısı yazmazsın, ajan aracı çağırır.
            </>
          }
        />

        {/* rare capability callout */}
        <section id="nadir" className="scroll-mt-28">
          <div className="relative overflow-hidden rounded-[18px] border border-[color-mix(in_srgb,var(--color-accent)_22%,white)] bg-[color-mix(in_srgb,var(--color-accent)_6%,white)] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[color-mix(in_srgb,var(--color-accent)_14%,white)]">
                <Sparkle
                  size={18}
                  weight="fill"
                  className="text-[var(--color-accent)]"
                />
              </div>
              <div>
                <h2 className="text-[15.5px] font-bold text-[var(--color-ink)]">
                  Sosyal medya araçlarında nadir bir yetenek
                </h2>
                <p className="mt-1.5 text-[14.5px] leading-[1.6] text-[var(--color-ink-2)]">
                  Çoğu planlama aracının yalnızca bir REST API&apos;si var. Postly,
                  AI ajanlarının doğrudan bağlanabileceği bir MCP sunucusu da sunar —
                  bu kategoride hâlâ ender. Yani &quot;şu metni Instagram&apos;a
                  yarın 15:00&apos;e zamanla&quot; dediğinde ajan işi kendi yapar.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* endpoint facts */}
        <section id="uc-nokta" className="scroll-mt-28 pt-8">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { k: "Uç nokta", v: "https://postly.app/api/mcp" },
              { k: "Taşıma", v: "Streamable HTTP (JSON-RPC 2.0)" },
              { k: "Kimlik", v: "Authorization: Bearer pk_live_…" },
              { k: "Keşif", v: "initialize · tools/list herkese açık" },
            ].map((row) => (
              <div
                key={row.k}
                className="rounded-[14px] border border-[var(--color-line-2)] bg-white p-4"
              >
                <div className="text-[12.5px] font-semibold uppercase tracking-[0.05em] text-[var(--color-ink-4)]">
                  {row.k}
                </div>
                <div className="mt-1.5 font-mono text-[13.5px] text-[var(--color-ink)]">
                  {row.v}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[14.5px] leading-[1.6] text-[var(--color-ink-3)]">
            <Code>initialize</Code> ve <Code>tools/list</Code> kimlik istemez;{" "}
            <Code>tools/call</Code> geçerli bir API anahtarı gerektirir. Anahtarı
            panelden <span className="font-semibold">Ayarlar → Geliştirici</span>{" "}
            bölümünden alırsın.
          </p>
        </section>

        {/* configs */}
        <section id="kurulum" className="scroll-mt-28 pt-14">
          <h2 className="h-display text-[26px] text-[var(--color-ink)]">Kurulum</h2>
          <p className="mt-3 text-[16px] leading-[1.6] text-[var(--color-ink-3)]">
            İstemcinin MCP yapılandırmasına aşağıdaki bloğu ekle.{" "}
            <Code>pk_live_xxx</Code> yerine kendi anahtarını koy.
          </p>

          <div className="mt-6 space-y-6">
            <div>
              <div className="mb-2.5 text-[14px] font-semibold text-[var(--color-ink)]">
                Claude Desktop
                <span className="ml-2 font-normal text-[var(--color-ink-4)]">
                  claude_desktop_config.json
                </span>
              </div>
              <CodeBlock
                code={CLAUDE_CONFIG}
                lang="json"
                title="claude_desktop_config.json"
              />
            </div>

            <div>
              <div className="mb-2.5 text-[14px] font-semibold text-[var(--color-ink)]">
                Cursor
                <span className="ml-2 font-normal text-[var(--color-ink-4)]">
                  .cursor/mcp.json
                </span>
              </div>
              <CodeBlock code={CURSOR_CONFIG} lang="json" title=".cursor/mcp.json" />
            </div>
          </div>
        </section>

        {/* tools */}
        <section id="araclar" className="scroll-mt-28 pt-14">
          <h2 className="h-display text-[26px] text-[var(--color-ink)]">Araçlar</h2>
          <p className="mt-3 text-[16px] leading-[1.6] text-[var(--color-ink-3)]">
            Sunucu dört araç sunar. Ajan bunları <Code>tools/call</Code> ile çağırır;
            her biri panelinle aynı veriye dokunur.
          </p>
          <div className="mt-6 space-y-4">
            {TOOLS.map((t) => (
              <div
                key={t.name}
                className="overflow-hidden rounded-[18px] border border-[var(--color-line-2)] bg-white"
              >
                <div className="flex items-start gap-3 border-b border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-5 py-4">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] bg-[color-mix(in_srgb,var(--color-accent)_12%,white)]">
                    <t.icon
                      size={19}
                      weight="fill"
                      className="text-[var(--color-accent)]"
                    />
                  </div>
                  <div>
                    <code className="font-mono text-[14.5px] font-bold text-[var(--color-ink)]">
                      {t.name}
                    </code>
                    <p className="mt-0.5 text-[14px] leading-[1.5] text-[var(--color-ink-3)]">
                      {t.desc}
                    </p>
                  </div>
                </div>
                <div className="px-5 py-4">
                  <CodeBlock code={t.schema} lang="json" title="schema" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* raw handshake */}
        <section id="json-rpc" className="scroll-mt-28 pt-14">
          <h2 className="h-display text-[26px] text-[var(--color-ink)]">
            Ham JSON-RPC
          </h2>
          <p className="mt-3 text-[16px] leading-[1.6] text-[var(--color-ink-3)]">
            Kendi ajanını yazıyorsan, istemci olmadan da çağırabilirsin. Araç çağrısı
            başarılıysa yanıt <Code>result.content</Code> içinde metin döner.
          </p>
          <div className="mt-5">
            <CodeBlock code={HANDSHAKE} lang="bash" title="mcp.sh" />
          </div>
        </section>

        <DocsCta />
      </div>

      <DocsToc items={TOC} />
    </div>
  );
}
