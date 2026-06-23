"use client";

import * as React from "react";
import {
  User,
  PlugsConnected,
  Bell,
  CreditCard,
  Code,
  Plus,
  Check,
  Copy,
  Sparkle,
  WarningCircle,
  Lightning,
  Receipt,
  ArrowSquareOut,
  CaretRight,
  SignOut,
  CircleNotch,
  X,
  Key,
  Trash,
  PaperPlaneTilt,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { Topbar } from "@/components/dashboard/topbar";
import { Switch } from "@/components/ui/switch";
import { ListGroup, ListRow } from "@/components/ui/card";
import {
  Card,
  CardHeader,
  DsButton,
  IconButton,
  Badge,
  Input,
  Select,
  FieldLabel,
  EmptyState,
  useToast,
} from "@/components/ds";
import {
  PlatformLogo,
  ALL_PLATFORMS,
  PLATFORM_META,
  type PlatformKey,
} from "@/components/brand/platform-logos";
import { updateBrand, connectAccount, disconnectAccount } from "@/lib/actions/manage";
import {
  createApiKey,
  revokeApiKey,
  deleteApiKey,
  createWebhook,
  toggleWebhook,
  deleteWebhook,
  sendTestWebhook,
} from "@/lib/actions/developer";
import { logOut } from "@/lib/actions/auth";
import { cn, formatCompact } from "@/lib/utils";

interface AccountView {
  id: string;
  platform: string;
  handle: string;
  displayName: string | null;
  followers: number;
  status: string;
}

interface ApiKeyView {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  lastUsedAt: string | null;
  revoked: boolean;
  createdAt: string;
}
interface WebhookDeliveryView {
  id: string;
  event: string;
  status: number;
  createdAt: string;
}
interface WebhookView {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  deliveries: WebhookDeliveryView[];
}

interface SettingsProps {
  brand: { name: string; handle: string };
  accounts: AccountView[];
  user: { name: string; email: string } | null;
  apiKeys: ApiKeyView[];
  webhooks: WebhookView[];
}

const NAV = [
  { key: "profile", label: "Profil", icon: User },
  { key: "accounts", label: "Bağlı hesaplar", icon: PlugsConnected },
  { key: "notifications", label: "Bildirimler", icon: Bell },
  { key: "plan", label: "Plan", icon: CreditCard },
  { key: "invoices", label: "Faturalandırma", icon: Receipt },
  { key: "api", label: "API", icon: Code },
  { key: "webhooks", label: "Webhooks", icon: Lightning },
] as const;

type SectionKey = (typeof NAV)[number]["key"];

const STATUS_META: Record<string, { tone: "green" | "orange" | "red"; label: string }> = {
  ok: { tone: "green", label: "Bağlı" },
  warn: { tone: "orange", label: "Yeniden yetkilendir" },
  down: { tone: "red", label: "Bağlantı koptu" },
};

export function SettingsView({ brand, accounts, user, apiKeys, webhooks }: SettingsProps) {
  const [section, setSection] = React.useState<SectionKey>("profile");

  return (
    <>
      <Topbar title="Ayarlar" subtitle="Hesap, bağlantılar ve plan" />

      <div className="mx-auto flex w-full max-w-6xl gap-6 p-6">
        {/* left rail */}
        <aside className="hidden w-56 shrink-0 sm:block">
          <nav className="sticky top-[88px] space-y-0.5">
            {NAV.map((n) => {
              const active = section === n.key;
              return (
                <button
                  key={n.key}
                  onClick={() => setSection(n.key)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-[var(--ds-radius)] px-3 py-2 text-[var(--ds-text-md)] font-medium transition-colors",
                    active
                      ? "bg-[var(--ds-bg-subtle)] text-[var(--ds-text)]"
                      : "text-[var(--ds-text-3)] hover:bg-[var(--ds-bg-subtle)] hover:text-[var(--ds-text)]",
                  )}
                >
                  <n.icon
                    size={17}
                    weight={active ? "fill" : "regular"}
                    className={active ? "text-[var(--color-accent)]" : undefined}
                  />
                  {n.label}
                </button>
              );
            })}
            <form action={logOut} className="pt-2">
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-[var(--ds-radius)] px-3 py-2 text-[var(--ds-text-md)] font-medium text-[var(--color-red)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-red)_8%,white)]"
              >
                <SignOut size={17} /> Çıkış yap
              </button>
            </form>
          </nav>
        </aside>

        {/* content */}
        <div className="min-w-0 flex-1 space-y-6">
          {section === "profile" && <ProfileSection brand={brand} user={user} />}
          {section === "accounts" && <AccountsSection accounts={accounts} />}
          {section === "notifications" && <NotificationsSection />}
          {section === "plan" && <PlanSection accountCount={accounts.length} />}
          {section === "invoices" && <InvoicesSection />}
          {section === "api" && <ApiSection apiKeys={apiKeys} />}
          {section === "webhooks" && <WebhooksSection webhooks={webhooks} />}
        </div>
      </div>
    </>
  );
}

function Panel({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[var(--ds-text-lg)] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function ProfileSection({
  brand,
  user,
}: {
  brand: { name: string; handle: string };
  user: { name: string; email: string } | null;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = React.useState(brand.name);
  const [handle, setHandle] = React.useState(brand.handle);
  const [saving, setSaving] = React.useState(false);

  const dirty = name !== brand.name || handle !== brand.handle;
  const initial = (brand.name[0] ?? "P").toUpperCase();

  async function save() {
    setSaving(true);
    try {
      await updateBrand({ name, handle });
      toast("Marka bilgileri kaydedildi");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Panel title="Profil">
      <Card>
        <div className="flex items-center gap-4 border-b border-[var(--ds-border)] pb-5">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-[var(--color-ink)] text-[22px] font-semibold text-white ring-2 ring-white shadow-[var(--ds-shadow-card)]">
            {initial}
          </div>
          <div>
            <div className="text-[var(--ds-text-lg)] font-semibold text-[var(--ds-text)]">{name || "Markan"}</div>
            {user && <div className="text-[var(--ds-text-base)] text-[var(--ds-text-3)]">{user.email}</div>}
          </div>
        </div>

        {/* hesap sahibi — DB'de marka düzeyinde tutulmuyor, görüntü amaçlı */}
        {user && (
          <div className="grid gap-4 pt-5 sm:grid-cols-2">
            <div>
              <FieldLabel>Hesap sahibi</FieldLabel>
              <Input
                value={user.name}
                disabled
                className="bg-[var(--ds-bg-subtle)] text-[var(--ds-text-3)]"
              />
            </div>
            <div>
              <FieldLabel>E-posta</FieldLabel>
              <Input
                value={user.email}
                disabled
                className="bg-[var(--ds-bg-subtle)] text-[var(--ds-text-3)]"
              />
            </div>
          </div>
        )}

        <div className="grid gap-4 pt-5 sm:grid-cols-2">
          <div>
            <FieldLabel>Marka adı</FieldLabel>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Kullanıcı adı</FieldLabel>
            <Input
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="ör. mira.studyo"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <DsButton size="sm" disabled={!dirty || saving} onClick={save}>
            {saving ? <CircleNotch size={15} className="animate-spin" /> : null} Kaydet
          </DsButton>
        </div>
      </Card>
    </Panel>
  );
}

function AccountsSection({ accounts }: { accounts: AccountView[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [showConnect, setShowConnect] = React.useState(false);
  const [platform, setPlatform] = React.useState<PlatformKey>(ALL_PLATFORMS[0]);
  const [handle, setHandle] = React.useState("");
  const [busy, setBusy] = React.useState<string | null>(null);

  async function connect() {
    setBusy("connect");
    try {
      const res = await connectAccount(platform, handle.trim() || undefined);
      if (res.ok) {
        toast(`${PLATFORM_META[platform].name} bağlandı`);
        setShowConnect(false);
        setHandle("");
        router.refresh();
      } else {
        toast(res.error ?? "Bağlantı başlatılamadı", "error");
      }
    } finally {
      setBusy(null);
    }
  }

  async function disconnect(id: string) {
    setBusy(id);
    try {
      await disconnectAccount(id);
      toast("Bağlantı kesildi");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <Panel
      title="Bağlı hesaplar"
      action={
        <DsButton variant="secondary" size="sm" onClick={() => setShowConnect((v) => !v)}>
          <Plus size={15} weight="bold" /> Hesap bağla
        </DsButton>
      }
    >
      {showConnect && (
        <Card className="mb-4 bg-[var(--ds-bg-subtle)]">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">Yeni hesap bağla</span>
            <button
              onClick={() => setShowConnect(false)}
              className="grid h-7 w-7 place-items-center rounded-full text-[var(--ds-text-3)] hover:bg-[var(--ds-panel)]"
            >
              <X size={15} weight="bold" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <FieldLabel>Platform</FieldLabel>
              <Select value={platform} onChange={(e) => setPlatform(e.target.value as PlatformKey)}>
                {ALL_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {PLATFORM_META[p].name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel>Kullanıcı adı (opsiyonel)</FieldLabel>
              <Input
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="ör. mira.studyo"
              />
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <DsButton size="sm" disabled={busy === "connect"} onClick={connect}>
              {busy === "connect" ? <CircleNotch size={15} className="animate-spin" /> : <PlugsConnected size={15} />}{" "}
              Bağla
            </DsButton>
          </div>
        </Card>
      )}

      {accounts.length === 0 ? (
        <div className="grid h-40 place-items-center rounded-[var(--ds-radius-lg)] border border-dashed border-[var(--ds-border-strong)] text-center text-[var(--ds-text-md)] text-[var(--ds-text-3)]">
          Henüz bağlı hesap yok. &ldquo;Hesap bağla&rdquo; ile başla.
        </div>
      ) : (
        <ListGroup>
          {accounts.map((a) => {
            const s = STATUS_META[a.status] ?? STATUS_META.ok;
            return (
              <ListRow key={a.id}>
                <PlatformLogo platform={a.platform as PlatformKey} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">{a.handle}</div>
                  <div className="text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
                    <span className="tnum">{formatCompact(a.followers)}</span> takipçi
                  </div>
                </div>
                <Badge tone={s.tone}>{s.label}</Badge>
                <DsButton
                  variant="secondary"
                  size="sm"
                  disabled={busy === a.id}
                  onClick={() => disconnect(a.id)}
                  className="text-[var(--color-red)]"
                >
                  {busy === a.id ? <CircleNotch size={14} className="animate-spin" /> : null} Bağlantıyı kes
                </DsButton>
              </ListRow>
            );
          })}
        </ListGroup>
      )}
    </Panel>
  );
}

const NOTIF = [
  { key: "email", title: "E-posta özetleri", desc: "Günlük aktivite özeti." },
  { key: "comment", title: "Yorum bildirimi", desc: "Yeni yorum ve DM geldiğinde." },
  { key: "fail", title: "Yayın hatası", desc: "Bir gönderi yayınlanamazsa." },
  { key: "weekly", title: "Haftalık rapor", desc: "Pazartesi sabahı performans raporu." },
];

function NotificationsSection() {
  const [on, setOn] = React.useState<Record<string, boolean>>({
    email: true,
    comment: true,
    fail: true,
    weekly: false,
  });
  return (
    <Panel title="Bildirimler">
      <ListGroup>
        {NOTIF.map((n) => (
          <ListRow key={n.key} className="justify-between">
            <div className="min-w-0">
              <div className="text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">{n.title}</div>
              <div className="text-[var(--ds-text-base)] text-[var(--ds-text-3)]">{n.desc}</div>
            </div>
            <Switch checked={!!on[n.key]} onChange={(v) => setOn((o) => ({ ...o, [n.key]: v }))} />
          </ListRow>
        ))}
      </ListGroup>
    </Panel>
  );
}

function PlanSection({ accountCount }: { accountCount: number }) {
  return (
    <Panel title="Plan">
      <Card className="bg-[var(--color-ink)] text-white">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-[var(--ds-text-base)] font-medium text-white/55">
              <Sparkle size={14} weight="fill" className="text-[#5aa9f5]" /> Mevcut plan
            </div>
            <div className="mt-1 text-[24px] font-semibold tracking-[-0.02em]">Yaratıcı</div>
            <div className="mt-0.5 text-[var(--ds-text-md)] text-white/55">
              <span className="tnum">₺230</span> / ay · sonraki ödeme 1 Tem 2026
            </div>
          </div>
          <DsButton size="sm" disabled className="bg-white/90 text-[var(--color-ink)]">
            Yakında
          </DsButton>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-5">
          <Usage label="Bağlı hesap" value={`${accountCount} / 15`} ratio={accountCount / 15} />
          <Usage label="Aylık gönderi" value="Sınırsız" ratio={0} unlimited />
        </div>
      </Card>
    </Panel>
  );
}

const INVOICES = [
  { id: "INV-2026-006", date: "1 Haz 2026", amount: "₺230" },
  { id: "INV-2026-005", date: "1 May 2026", amount: "₺230" },
  { id: "INV-2026-004", date: "1 Nis 2026", amount: "₺230" },
  { id: "INV-2026-003", date: "1 Mar 2026", amount: "₺230" },
];

function InvoicesSection() {
  return (
    <Panel
      title="Faturalandırma"
      action={
        <DsButton variant="secondary" size="sm" disabled>
          <Sparkle size={15} weight="fill" /> Yakında
        </DsButton>
      }
    >
      <div className="space-y-4">
        {/* mevcut plan özeti */}
        <ListGroup>
          <ListRow className="justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-[var(--ds-radius)] bg-[color-mix(in_srgb,var(--color-accent)_12%,white)]">
                <CreditCard size={18} className="text-[var(--color-accent-ink)]" />
              </div>
              <div>
                <div className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">
                  Yaratıcı · <span className="tnum">₺230</span>/ay
                </div>
                <div className="text-[var(--ds-text-base)] text-[var(--ds-text-3)]">Sonraki ödeme 1 Tem 2026</div>
              </div>
            </div>
            <Badge tone="green">Aktif</Badge>
          </ListRow>

          {/* ödeme yöntemi */}
          <ListRow className="justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-[var(--ds-radius)] bg-[var(--ds-bg-subtle)]">
                <span className="text-[10px] font-bold italic tracking-tight text-[#1a1f71]">VISA</span>
              </div>
              <div>
                <div className="text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">Visa •••• 4242</div>
                <div className="text-[var(--ds-text-base)] text-[var(--ds-text-3)]">Son kullanma 09/27</div>
              </div>
            </div>
            <DsButton variant="secondary" size="sm" disabled>Yakında</DsButton>
          </ListRow>
        </ListGroup>

        {/* fatura geçmişi */}
        <div>
          <div className="mb-2 px-1 text-[var(--ds-text-base)] font-medium text-[var(--ds-text-3)]">Fatura geçmişi</div>
          <ListGroup>
            {INVOICES.map((inv) => (
              <ListRow key={inv.id} className="justify-between">
                <div className="min-w-0">
                  <div className="text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">{inv.date}</div>
                  <div className="font-mono text-[var(--ds-text-sm)] text-[var(--ds-text-3)] tnum">{inv.id}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)] tnum">{inv.amount}</span>
                  <Badge tone="green">Ödendi</Badge>
                  <span className="inline-flex items-center gap-1 text-[var(--ds-text-base)] font-medium text-[var(--ds-text-3)]">
                    <ArrowSquareOut size={14} weight="bold" /> Yakında
                  </span>
                </div>
              </ListRow>
            ))}
          </ListGroup>
        </div>
      </div>
    </Panel>
  );
}

function Usage({ label, value, ratio, unlimited }: { label: string; value: string; ratio: number; unlimited?: boolean }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[var(--ds-text-base)]">
        <span className="text-white/55">{label}</span>
        <span className="font-semibold tnum">{value}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/12">
        <div
          className="h-full rounded-full bg-[#5aa9f5]"
          style={{ width: unlimited ? "100%" : `${Math.min(ratio * 100, 100)}%`, opacity: unlimited ? 0.4 : 1 }}
        />
      </div>
    </div>
  );
}

/* ============================ API anahtarları ============================ */

const SCOPE_META: Record<string, { label: string; tone: "accent" | "orange" | "purple" }> = {
  read: { label: "read", tone: "accent" },
  write: { label: "write", tone: "orange" },
  publish: { label: "publish", tone: "purple" },
};

const ALL_SCOPES = ["read", "write", "publish"] as const;

function relTime(iso: string | null): string {
  if (!iso) return "Hiç";
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const day = 24 * 60 * 60 * 1000;
  if (diff < 60 * 1000) return "az önce";
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / (60 * 1000))} dk önce`;
  if (diff < day) return `${Math.floor(diff / (60 * 60 * 1000))} sa önce`;
  if (diff < 7 * day) return `${Math.floor(diff / day)} gün önce`;
  return d.toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" });
}

function ApiSection({ apiKeys }: { apiKeys: ApiKeyView[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [showCreate, setShowCreate] = React.useState(false);
  const [name, setName] = React.useState("");
  const [scopes, setScopes] = React.useState<string[]>(["read"]);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [newKey, setNewKey] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [mcpCopied, setMcpCopied] = React.useState(false);

  const mcpUrl = "https://postly.app/api/mcp";

  function toggleScope(s: string) {
    setScopes((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));
  }

  async function create() {
    setBusy("create");
    try {
      const res = await createApiKey(name.trim(), scopes);
      if (res.ok && res.key) {
        setNewKey(res.key);
        setShowCreate(false);
        setName("");
        setScopes(["read"]);
        toast("Anahtar oluşturuldu");
        router.refresh();
      } else {
        toast("Anahtar oluşturulamadı", "error");
      }
    } finally {
      setBusy(null);
    }
  }

  async function revoke(id: string) {
    setBusy(id);
    try {
      await revokeApiKey(id);
      toast("Anahtar iptal edildi");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Bu anahtarı kalıcı olarak silmek istediğine emin misin?")) return;
    setBusy(id);
    try {
      await deleteApiKey(id);
      toast("Anahtar silindi");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  function copyKey() {
    if (!newKey) return;
    navigator.clipboard?.writeText(newKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  function copyMcp() {
    navigator.clipboard?.writeText(mcpUrl);
    setMcpCopied(true);
    setTimeout(() => setMcpCopied(false), 1500);
  }

  return (
    <Panel
      title="API anahtarları"
      action={
        <DsButton variant="secondary" size="sm" onClick={() => setShowCreate((v) => !v)}>
          <Plus size={15} weight="bold" /> Yeni anahtar
        </DsButton>
      }
    >
      <div className="space-y-4">
        {/* yeni anahtar — tek seferlik gösterim */}
        {newKey && (
          <Card className="border-[color-mix(in_srgb,var(--color-green)_30%,white)] bg-[color-mix(in_srgb,var(--color-green)_6%,white)]">
            <div className="flex items-center gap-2 text-[var(--ds-text-md)] font-semibold text-[#1a7431]">
              <Check size={17} weight="bold" /> Anahtarın hazır
            </div>
            <p className="mt-1.5 flex items-start gap-1.5 text-[var(--ds-text-base)] text-[var(--ds-text-2)]">
              <WarningCircle size={15} weight="fill" className="mt-0.5 shrink-0 text-[var(--color-orange)]" />
              Bu anahtar bir daha gösterilmeyecek. Şimdi kopyala ve güvenli bir yerde sakla.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <code className="flex h-9 flex-1 items-center overflow-x-auto rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--color-ink)] px-3 font-mono text-[var(--ds-text-sm)] whitespace-nowrap text-white">
                {newKey}
              </code>
              <DsButton variant="secondary" size="sm" onClick={copyKey}>
                {copied ? <Check size={15} weight="bold" /> : <Copy size={15} weight="bold" />}
                {copied ? "Kopyalandı" : "Kopyala"}
              </DsButton>
              <DsButton variant="ghost" size="sm" onClick={() => setNewKey(null)}>
                Kapat
              </DsButton>
            </div>
          </Card>
        )}

        {/* oluşturma formu */}
        {showCreate && (
          <Card className="bg-[var(--ds-bg-subtle)]">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">Yeni API anahtarı</span>
              <button
                onClick={() => setShowCreate(false)}
                className="grid h-7 w-7 place-items-center rounded-full text-[var(--ds-text-3)] hover:bg-[var(--ds-panel)]"
              >
                <X size={15} weight="bold" />
              </button>
            </div>
            <FieldLabel>Anahtar adı</FieldLabel>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="ör. Üretim sunucusu" />
            <div className="mt-3">
              <FieldLabel>İzinler</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {ALL_SCOPES.map((s) => {
                  const on = scopes.includes(s);
                  return (
                    <button
                      key={s}
                      onClick={() => toggleScope(s)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[var(--ds-text-base)] font-medium transition-colors",
                        on
                          ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] text-[var(--color-accent-ink)]"
                          : "border-[var(--ds-border)] text-[var(--ds-text-3)] hover:bg-[var(--ds-panel)]",
                      )}
                    >
                      {on && <Check size={13} weight="bold" />}
                      {SCOPE_META[s].label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <DsButton size="sm" disabled={busy === "create"} onClick={create}>
                {busy === "create" ? <CircleNotch size={15} className="animate-spin" /> : <Key size={15} />} Oluştur
              </DsButton>
            </div>
          </Card>
        )}

        {/* anahtar listesi */}
        {apiKeys.length === 0 ? (
          <Card padded={false}>
            <EmptyState
              icon={Key}
              title="Henüz API anahtarı yok"
              description="Postly API'sine erişmek için bir anahtar oluştur."
            />
          </Card>
        ) : (
          <ListGroup>
            {apiKeys.map((k) => (
              <ListRow key={k.id} className="items-start">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-[var(--ds-bg-subtle)] text-[var(--ds-text-3)]">
                  <Key size={17} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">{k.name}</span>
                    {k.revoked && <Badge tone="red">İptal edildi</Badge>}
                  </div>
                  <div className="mt-0.5 font-mono text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">
                    {k.prefix}_abc…
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {k.scopes.map((s) => (
                      <Badge key={s} tone={SCOPE_META[s]?.tone ?? "neutral"}>
                        {SCOPE_META[s]?.label ?? s}
                      </Badge>
                    ))}
                    <span className="text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
                      Son kullanım: {relTime(k.lastUsedAt)} · Oluşturma: {relTime(k.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {!k.revoked && (
                    <DsButton
                      variant="secondary"
                      size="sm"
                      disabled={busy === k.id}
                      onClick={() => revoke(k.id)}
                    >
                      {busy === k.id ? <CircleNotch size={14} className="animate-spin" /> : null} İptal et
                    </DsButton>
                  )}
                  <IconButton
                    size="sm"
                    disabled={busy === k.id}
                    onClick={() => remove(k.id)}
                    className="text-[var(--color-red)] hover:text-[var(--color-red)]"
                    aria-label="Anahtarı sil"
                  >
                    <Trash size={15} />
                  </IconButton>
                </div>
              </ListRow>
            ))}
          </ListGroup>
        )}

        {/* MCP bilgi kartı */}
        <Card className="bg-[var(--ds-bg-subtle)]">
          <div className="flex items-center gap-2 text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">
            <Code size={17} /> MCP ile bağlan
          </div>
          <p className="mt-1.5 text-[var(--ds-text-md)] leading-[1.5] text-[var(--ds-text-2)]">
            Claude, ChatGPT ve Cursor&apos;ı bağla; gönderi planla, kuyruğu yönet ve analizleri
            doğrudan sohbetten oku. API anahtarınla yetkilendir.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <code className="flex h-9 flex-1 items-center overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--color-ink)] px-3 font-mono text-[var(--ds-text-sm)] text-white">
              {mcpUrl}
            </code>
            <DsButton variant="secondary" size="sm" onClick={copyMcp}>
              {mcpCopied ? <Check size={15} weight="bold" /> : <Copy size={15} weight="bold" />}
              {mcpCopied ? "Kopyalandı" : "Kopyala"}
            </DsButton>
            <a href="/docs" target="_blank" rel="noreferrer">
              <DsButton variant="ghost" size="sm">
                <ArrowSquareOut size={15} weight="bold" /> API dokümanları
              </DsButton>
            </a>
          </div>
        </Card>
      </div>
    </Panel>
  );
}

/* ============================ Webhooks ============================ */

const WEBHOOK_EVENTS = [
  "post.published",
  "post.failed",
  "comment.received",
  "mention.received",
] as const;

function WebhooksSection({ webhooks }: { webhooks: WebhookView[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [showCreate, setShowCreate] = React.useState(false);
  const [url, setUrl] = React.useState("");
  const [events, setEvents] = React.useState<string[]>(["post.published"]);
  const [busy, setBusy] = React.useState<string | null>(null);

  function toggleEvent(e: string) {
    setEvents((cur) => (cur.includes(e) ? cur.filter((x) => x !== e) : [...cur, e]));
  }

  async function create() {
    setBusy("create");
    try {
      const res = await createWebhook(url.trim(), events);
      if (res.ok) {
        toast("Webhook eklendi");
        setShowCreate(false);
        setUrl("");
        setEvents(["post.published"]);
        router.refresh();
      } else {
        toast(res.error ?? "Webhook eklenemedi", "error");
      }
    } finally {
      setBusy(null);
    }
  }

  async function toggle(id: string, active: boolean) {
    setBusy(id);
    try {
      await toggleWebhook(id, active);
      toast(active ? "Webhook etkin" : "Webhook duraklatıldı");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function test(id: string) {
    setBusy(id + ":test");
    try {
      await sendTestWebhook(id);
      toast("Test gönderildi · 200 OK");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Bu webhook'u silmek istediğine emin misin?")) return;
    setBusy(id);
    try {
      await deleteWebhook(id);
      toast("Webhook silindi");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <Panel
      title="Webhooks"
      action={
        <DsButton variant="secondary" size="sm" onClick={() => setShowCreate((v) => !v)}>
          <Plus size={15} weight="bold" /> Webhook ekle
        </DsButton>
      }
    >
      <div className="space-y-4">
        {/* oluşturma formu */}
        {showCreate && (
          <Card className="bg-[var(--ds-bg-subtle)]">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">Yeni webhook</span>
              <button
                onClick={() => setShowCreate(false)}
                className="grid h-7 w-7 place-items-center rounded-full text-[var(--ds-text-3)] hover:bg-[var(--ds-panel)]"
              >
                <X size={15} weight="bold" />
              </button>
            </div>
            <FieldLabel>Uç nokta URL&apos;si</FieldLabel>
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/hooks/postly" />
            <div className="mt-3">
              <FieldLabel>Olaylar</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {WEBHOOK_EVENTS.map((e) => {
                  const on = events.includes(e);
                  return (
                    <button
                      key={e}
                      onClick={() => toggleEvent(e)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium transition-colors",
                        on
                          ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] text-[var(--color-accent-ink)]"
                          : "border-[var(--ds-border)] text-[var(--ds-text-3)] hover:bg-[var(--ds-panel)]",
                      )}
                    >
                      {on && <Check size={12} weight="bold" />}
                      {e}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <DsButton size="sm" disabled={busy === "create"} onClick={create}>
                {busy === "create" ? <CircleNotch size={15} className="animate-spin" /> : <Lightning size={15} />} Ekle
              </DsButton>
            </div>
          </Card>
        )}

        {/* webhook listesi */}
        {webhooks.length === 0 ? (
          <Card padded={false}>
            <EmptyState
              icon={Lightning}
              title="Henüz webhook yok"
              description="Olaylar gerçekleştiğinde bir uç noktaya bildirim göndermek için webhook ekle."
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {webhooks.map((w) => (
              <Card key={w.id} padded={false}>
                <div className="flex items-start gap-3 p-4">
                  <span
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                    style={{ background: w.active ? "var(--color-green)" : "var(--ds-text-4)" }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-[var(--ds-text-sm)] text-[var(--ds-text)]">{w.url}</div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {w.events.map((e) => (
                        <span
                          key={e}
                          className="rounded-full bg-[var(--ds-bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--ds-text-2)]"
                        >
                          {e}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Switch
                      checked={w.active}
                      onChange={(v) => toggle(w.id, v)}
                    />
                    <DsButton
                      variant="secondary"
                      size="sm"
                      disabled={busy === w.id + ":test"}
                      onClick={() => test(w.id)}
                    >
                      {busy === w.id + ":test" ? (
                        <CircleNotch size={14} className="animate-spin" />
                      ) : (
                        <PaperPlaneTilt size={14} weight="bold" />
                      )}{" "}
                      Test gönder
                    </DsButton>
                    <IconButton
                      size="sm"
                      disabled={busy === w.id}
                      onClick={() => remove(w.id)}
                      className="text-[var(--color-red)] hover:text-[var(--color-red)]"
                      aria-label="Webhook'u sil"
                    >
                      <Trash size={15} />
                    </IconButton>
                  </div>
                </div>

                {/* son teslimatlar */}
                {w.deliveries.length > 0 && (
                  <div className="border-t border-[var(--ds-border-faint)] px-4 py-2.5">
                    <div className="mb-1.5 text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-4)]">
                      Son teslimatlar
                    </div>
                    <div className="space-y-1">
                      {w.deliveries.map((d) => (
                        <div key={d.id} className="flex items-center justify-between">
                          <span className="flex items-center gap-2 font-mono text-[var(--ds-text-sm)] text-[var(--ds-text-2)]">
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{
                                background:
                                  d.status >= 200 && d.status < 300
                                    ? "var(--color-green)"
                                    : "var(--color-red)",
                              }}
                            />
                            {d.event}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="text-[var(--ds-text-sm)] text-[var(--ds-text-4)] tnum">
                              {relTime(d.createdAt)}
                            </span>
                            <Badge tone={d.status >= 200 && d.status < 300 ? "green" : "red"}>
                              {d.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </Panel>
  );
}
