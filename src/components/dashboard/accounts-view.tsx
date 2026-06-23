"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  PlugsConnected,
  Plus,
  X,
  CircleNotch,
  ArrowsClockwise,
  Trash,
  Users,
  UsersThree,
  FolderSimple,
  WarningCircle,
  Check,
} from "@phosphor-icons/react";
import { Topbar } from "@/components/dashboard/topbar";
import {
  Card,
  CardHeader,
  DsButton,
  IconButton,
  Badge,
  Input,
  Select,
  FieldLabel,
  StatTile,
  StatRow,
  EmptyState,
  useToast,
} from "@/components/ds";
import {
  PlatformLogo,
  ALL_PLATFORMS,
  PLATFORM_META,
  type PlatformKey,
} from "@/components/brand/platform-logos";
import {
  connectAccount,
  disconnectAccount,
  refreshAccount,
  setAccountGroup,
  createAccountGroup,
  deleteAccountGroup,
} from "@/lib/actions/manage";
import { cn, formatCompact } from "@/lib/utils";

interface AccountView {
  id: string;
  platform: string;
  handle: string;
  displayName: string | null;
  followers: number;
  status: string;
  groupId: string | null;
}
interface GroupView {
  id: string;
  name: string;
  color: string;
}

const STATUS_META: Record<string, { tone: "green" | "orange" | "red"; label: string }> = {
  ok: { tone: "green", label: "Bağlı" },
  warn: { tone: "orange", label: "Yeniden yetkilendir" },
  down: { tone: "red", label: "Bağlantı koptu" },
};

const GROUP_COLORS = ["#0071e3", "#34c759", "#ff9500", "#ff375f", "#af52de", "#5ac8fa", "#ffcc00"];

export function AccountsView({
  accounts,
  groups,
}: {
  accounts: AccountView[];
  groups: GroupView[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [showConnect, setShowConnect] = React.useState(false);
  const [showGroup, setShowGroup] = React.useState(false);
  const [busy, setBusy] = React.useState<string | null>(null);

  // connect modal state
  const [platform, setPlatform] = React.useState<PlatformKey>(ALL_PLATFORMS[0]);
  const [handle, setHandle] = React.useState("");

  // group form state
  const [groupName, setGroupName] = React.useState("");
  const [groupColor, setGroupColor] = React.useState(GROUP_COLORS[0]);

  const totalFollowers = accounts.reduce((s, a) => s + a.followers, 0);
  const needsAttention = accounts.filter((a) => a.status !== "ok").length;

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

  async function refresh(id: string) {
    setBusy(id);
    try {
      await refreshAccount(id);
      toast("Hesap yeniden yetkilendirildi");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function disconnect(id: string, name: string) {
    if (!window.confirm(`${name} bağlantısını kesmek istediğine emin misin?`)) return;
    setBusy(id);
    try {
      await disconnectAccount(id);
      toast("Bağlantı kesildi");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function changeGroup(accountId: string, groupId: string) {
    setBusy(accountId + ":group");
    try {
      await setAccountGroup(accountId, groupId || null);
      toast("Grup güncellendi");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function addGroup() {
    if (!groupName.trim()) return;
    setBusy("group");
    try {
      await createAccountGroup(groupName.trim(), groupColor);
      toast("Grup oluşturuldu");
      setGroupName("");
      setShowGroup(false);
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function removeGroup(id: string, name: string) {
    if (!window.confirm(`"${name}" grubunu silmek istediğine emin misin? Hesaplar gruplanmamışa taşınır.`))
      return;
    setBusy("delgroup:" + id);
    try {
      await deleteAccountGroup(id);
      toast("Grup silindi");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  // group accounts: each group + an "ungrouped" bucket
  const sections: { group: GroupView | null; items: AccountView[] }[] = [
    ...groups.map((g) => ({ group: g, items: accounts.filter((a) => a.groupId === g.id) })),
    {
      group: null,
      items: accounts.filter((a) => !a.groupId || !groups.some((g) => g.id === a.groupId)),
    },
  ].filter((s) => s.group !== null || s.items.length > 0);

  return (
    <>
      <Topbar title="Hesaplar" subtitle="Bağlı sosyal hesapları ve grupları yönet" />

      <div className="mx-auto w-full max-w-[1180px] space-y-5 p-6">
        {/* KPI strip */}
        <StatRow>
          <StatTile label="Bağlı hesap" value={String(accounts.length)} icon={PlugsConnected} />
          <StatTile label="Toplam takipçi" value={formatCompact(totalFollowers)} icon={Users} />
          <StatTile label="Grup" value={String(groups.length)} icon={FolderSimple} />
          <StatTile
            label="Dikkat gerekiyor"
            value={String(needsAttention)}
            icon={WarningCircle}
          />
        </StatRow>

        {/* actions */}
        <div className="flex items-center justify-between">
          <h2 className="text-[var(--ds-text-lg)] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">
            Hesaplar
          </h2>
          <div className="flex items-center gap-2">
            <DsButton variant="secondary" size="sm" onClick={() => setShowGroup((v) => !v)}>
              <FolderSimple size={15} weight="bold" /> Grup oluştur
            </DsButton>
            <DsButton size="sm" onClick={() => setShowConnect(true)}>
              <Plus size={15} weight="bold" /> Hesap bağla
            </DsButton>
          </div>
        </div>

        {/* inline group form */}
        {showGroup && (
          <Card className="bg-[var(--ds-bg-subtle)]">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">
                Yeni grup
              </span>
              <button
                onClick={() => setShowGroup(false)}
                className="grid h-7 w-7 place-items-center rounded-full text-[var(--ds-text-3)] hover:bg-[var(--ds-panel)]"
              >
                <X size={15} weight="bold" />
              </button>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[200px] flex-1">
                <FieldLabel>Grup adı</FieldLabel>
                <Input
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="ör. Marka hesapları"
                  onKeyDown={(e) => e.key === "Enter" && addGroup()}
                />
              </div>
              <div>
                <FieldLabel>Renk</FieldLabel>
                <div className="flex items-center gap-1.5">
                  {GROUP_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setGroupColor(c)}
                      className={cn(
                        "grid h-7 w-7 place-items-center rounded-full transition-transform",
                        groupColor === c ? "scale-110 ring-2 ring-offset-1 ring-[var(--ds-text-3)]" : "",
                      )}
                      style={{ background: c }}
                      aria-label={c}
                    >
                      {groupColor === c && <Check size={13} weight="bold" className="text-white" />}
                    </button>
                  ))}
                </div>
              </div>
              <DsButton size="sm" disabled={busy === "group" || !groupName.trim()} onClick={addGroup}>
                {busy === "group" ? <CircleNotch size={15} className="animate-spin" /> : null} Oluştur
              </DsButton>
            </div>
          </Card>
        )}

        {/* sections */}
        {accounts.length === 0 && groups.length === 0 ? (
          <Card padded={false}>
            <EmptyState
              icon={PlugsConnected}
              title="Henüz bağlı hesap yok"
              description="İlk sosyal hesabını bağlayarak başla. Bağlantı anında tamamlanır."
              action={
                <DsButton size="sm" onClick={() => setShowConnect(true)}>
                  <Plus size={15} weight="bold" /> Hesap bağla
                </DsButton>
              }
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {sections.map((section) => {
              const g = section.group;
              const key = g?.id ?? "__ungrouped";
              return (
                <Card key={key} padded={false}>
                  <div className="flex items-center justify-between px-5 pt-4 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: g?.color ?? "var(--ds-text-4)" }}
                      />
                      <CardHeader title={g?.name ?? "Gruplanmamış"} />
                      <span className="text-[var(--ds-text-sm)] text-[var(--ds-text-4)] tnum">
                        {section.items.length}
                      </span>
                    </div>
                    {g && (
                      <DsButton
                        variant="ghost"
                        size="sm"
                        disabled={busy === "delgroup:" + g.id}
                        onClick={() => removeGroup(g.id, g.name)}
                        className="text-[var(--color-red)]"
                      >
                        {busy === "delgroup:" + g.id ? (
                          <CircleNotch size={14} className="animate-spin" />
                        ) : (
                          <Trash size={14} />
                        )}{" "}
                        Grubu sil
                      </DsButton>
                    )}
                  </div>

                  {section.items.length === 0 ? (
                    <div className="px-5 pb-5 text-[var(--ds-text-base)] text-[var(--ds-text-4)]">
                      Bu grupta hesap yok. Aşağıdan bir hesabın grubunu değiştir.
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--ds-border-faint)] border-t border-[var(--ds-border)]">
                      {section.items.map((a) => {
                        const s = STATUS_META[a.status] ?? STATUS_META.ok;
                        const rowBusy = busy === a.id;
                        return (
                          <div
                            key={a.id}
                            className="flex flex-wrap items-center gap-3 px-5 py-3.5"
                          >
                            <PlatformLogo platform={a.platform as PlatformKey} size={34} />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">
                                {a.handle}
                              </div>
                              <div className="text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
                                <span className="tnum">{formatCompact(a.followers)}</span> takipçi
                              </div>
                            </div>

                            <Badge tone={s.tone} dot>
                              {s.label}
                            </Badge>

                            {/* grup değiştir */}
                            <Select
                              value={a.groupId ?? ""}
                              disabled={busy === a.id + ":group"}
                              onChange={(e) => changeGroup(a.id, e.target.value)}
                              className="w-40"
                            >
                              <option value="">Gruplanmamış</option>
                              {groups.map((gr) => (
                                <option key={gr.id} value={gr.id}>
                                  {gr.name}
                                </option>
                              ))}
                            </Select>

                            <DsButton
                              variant="secondary"
                              size="sm"
                              disabled={rowBusy}
                              onClick={() => refresh(a.id)}
                            >
                              {rowBusy ? (
                                <CircleNotch size={14} className="animate-spin" />
                              ) : (
                                <ArrowsClockwise size={14} weight="bold" />
                              )}{" "}
                              Yenile
                            </DsButton>

                            <IconButton
                              size="sm"
                              disabled={rowBusy}
                              onClick={() => disconnect(a.id, a.handle)}
                              className="text-[var(--color-red)] hover:text-[var(--color-red)]"
                              aria-label="Bağlantıyı kes"
                            >
                              <Trash size={15} />
                            </IconButton>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* connect modal */}
      {showConnect && (
        <ConnectModal
          platform={platform}
          setPlatform={setPlatform}
          handle={handle}
          setHandle={setHandle}
          busy={busy === "connect"}
          onClose={() => setShowConnect(false)}
          onConnect={connect}
        />
      )}
    </>
  );
}

function ConnectModal({
  platform,
  setPlatform,
  handle,
  setHandle,
  busy,
  onClose,
  onConnect,
}: {
  platform: PlatformKey;
  setPlatform: (p: PlatformKey) => void;
  handle: string;
  setHandle: (h: string) => void;
  busy: boolean;
  onClose: () => void;
  onConnect: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[90] grid place-items-center bg-black/30 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-5 shadow-[var(--ds-shadow-pop)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[var(--ds-text-lg)] font-semibold text-[var(--ds-text)]">
            <UsersThree size={18} weight="fill" className="text-[var(--color-accent)]" /> Hesap bağla
          </div>
          <button
            onClick={onClose}
            className="grid h-7 w-7 place-items-center rounded-full text-[var(--ds-text-3)] hover:bg-[var(--ds-bg-subtle)]"
          >
            <X size={15} weight="bold" />
          </button>
        </div>

        <FieldLabel>Platform</FieldLabel>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {ALL_PLATFORMS.map((p) => {
            const active = p === platform;
            return (
              <button
                key={p}
                onClick={() => setPlatform(p)}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-[var(--ds-radius)] border px-2 py-3 transition-colors",
                  active
                    ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_7%,white)]"
                    : "border-[var(--ds-border)] hover:bg-[var(--ds-bg-subtle)]",
                )}
              >
                <PlatformLogo platform={p} size={28} />
                <span
                  className={cn(
                    "text-[var(--ds-text-sm)] font-medium",
                    active ? "text-[var(--color-accent-ink)]" : "text-[var(--ds-text-3)]",
                  )}
                >
                  {PLATFORM_META[p].name}
                </span>
              </button>
            );
          })}
        </div>

        <FieldLabel>Kullanıcı adı (opsiyonel)</FieldLabel>
        <Input
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          placeholder="ör. mira.studyo"
          onKeyDown={(e) => e.key === "Enter" && !busy && onConnect()}
        />

        <div className="mt-5 flex justify-end gap-2">
          <DsButton variant="ghost" size="sm" onClick={onClose}>
            İptal
          </DsButton>
          <DsButton size="sm" disabled={busy} onClick={onConnect}>
            {busy ? <CircleNotch size={15} className="animate-spin" /> : <PlugsConnected size={15} />}{" "}
            Bağla
          </DsButton>
        </div>
      </div>
    </div>
  );
}
