"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Users,
  Clock,
  PaperPlaneTilt,
  UserPlus,
  CheckCircle,
  ArrowCounterClockwise,
  Sparkle,
  WarningCircle,
  X,
  Trash,
} from "@phosphor-icons/react";
import { Switch } from "@/components/ui/switch";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import type { PostView } from "@/lib/queries";
import { approvePost, requestChanges } from "@/lib/actions/posts";
import { inviteMember, updateMemberRole, removeMember } from "@/lib/actions/manage";
import {
  PageHeader,
  PageBody,
  Card,
  CardHeader,
  ListRow,
  StatRow,
  StatTile,
  EmptyState,
  Badge,
  DsButton,
  IconButton,
  Input,
  Select,
  FieldLabel,
  Textarea,
  useToast,
} from "@/components/ds";

const pk = (s: string) => s as PlatformKey;

const ROLES = ["Sahip", "Yönetici", "Editör", "Müşteri"] as const;
type Role = (typeof ROLES)[number];

const ROLE_TONE: Record<string, "accent" | "purple" | "neutral"> = {
  Sahip: "accent",
  Yönetici: "accent",
  Editör: "purple",
  Müşteri: "neutral",
};

interface MemberView {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

const AVATAR_COLORS = ["#1d1d1f", "#0071e3", "#af52de", "#34c759", "#ff9500", "#ff6b6b"];
const colorFor = (seed: string) => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
};

const SUBMITTERS = ["Elif Demir", "Burak Şahin", "Deniz Kaya"];

export function TeamView({ queue, members }: { queue: PostView[]; members: MemberView[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [flow, setFlow] = React.useState({ internal: true, client: true, all: false });
  const [pending, startTransition] = React.useTransition();
  // hangi kartta düzeltme yorumu açık + yorum metni
  const [changesFor, setChangesFor] = React.useState<string | null>(null);
  const [comment, setComment] = React.useState("");
  // davet modalı
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [form, setForm] = React.useState({ name: "", email: "", role: "Editör" as Role });

  function onInvite(e: React.FormEvent) {
    e.preventDefault();
    const email = form.email.trim();
    if (!/.+@.+\..+/.test(email)) {
      toast("Geçerli bir e-posta gir");
      return;
    }
    startTransition(async () => {
      const res = await inviteMember(form.name.trim(), email, form.role);
      if (res.ok) {
        toast("Davet gönderildi");
        setInviteOpen(false);
        setForm({ name: "", email: "", role: "Editör" });
        router.refresh();
      } else {
        toast(res.error ?? "Davet başarısız");
      }
    });
  }

  function onRoleChange(id: string, role: string) {
    startTransition(async () => {
      await updateMemberRole(id, role);
      toast("Rol güncellendi");
      router.refresh();
    });
  }

  function onRemove(m: MemberView) {
    if (!window.confirm(`${m.name || m.email} ekipten çıkarılsın mı?`)) return;
    startTransition(async () => {
      await removeMember(m.id);
      toast("Üye çıkarıldı");
      router.refresh();
    });
  }

  function onApprove(id: string) {
    startTransition(async () => {
      await approvePost(id);
      router.refresh();
      toast("Onaylandı");
    });
  }

  function onRequestChanges(id: string) {
    const c = comment.trim();
    startTransition(async () => {
      await requestChanges(id, c);
      router.refresh();
      setChangesFor(null);
      setComment("");
      toast("Düzeltme istendi");
    });
  }

  return (
    <>
      <PageHeader title="Ekip & Onay" description="İş birliği ve yayın onayları" />

      <PageBody className="space-y-6">
        {/* stats */}
        <StatRow className="sm:grid-cols-2">
          <StatTile label="Ekip üyesi" value={String(members.length)} icon={Users} />
          <StatTile label="Onay bekleyen" value={String(queue.length)} icon={Clock} />
        </StatRow>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* members */}
          <div className="lg:col-span-2 space-y-6">
            <Card padded={false}>
              <div className="flex items-center justify-between px-4 pt-4">
                <CardHeader title="Ekip üyeleri" />
                <DsButton variant="secondary" size="sm" onClick={() => setInviteOpen(true)}>
                  <UserPlus size={15} weight="bold" /> Üye davet et
                </DsButton>
              </div>
              <div className="mt-2 divide-y divide-[var(--ds-border-faint)]">
                {members.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="Henüz ekip üyesi yok"
                    description="Bir üye davet ederek iş birliğine başla."
                  />
                ) : (
                  members.map((m) => {
                    const isOwner = m.role === "Sahip";
                    return (
                      <ListRow
                        key={m.id}
                        leading={
                          <div
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[14px] font-semibold text-white"
                            style={{ background: colorFor(m.email || m.name) }}
                          >
                            {(m.name || m.email)[0]?.toUpperCase()}
                          </div>
                        }
                        title={
                          <span className="flex items-center gap-2">
                            {m.name || m.email}
                            {m.status === "invited" && <Badge tone="orange">Davet edildi</Badge>}
                            {m.status === "active" && <Badge tone="green">Aktif</Badge>}
                          </span>
                        }
                        subtitle={m.email}
                        trailing={
                          <div className="flex items-center gap-2">
                            {isOwner ? (
                              <Badge tone={ROLE_TONE[m.role] ?? "neutral"}>{m.role}</Badge>
                            ) : (
                              <Select
                                value={m.role}
                                disabled={pending}
                                onChange={(e) => onRoleChange(m.id, e.target.value)}
                                className="h-8 w-[110px] text-[var(--ds-text-base)]"
                              >
                                {ROLES.map((r) => (
                                  <option key={r} value={r}>
                                    {r}
                                  </option>
                                ))}
                              </Select>
                            )}
                            {!isOwner && (
                              <IconButton
                                aria-label="Üyeyi çıkar"
                                title="Çıkar"
                                disabled={pending}
                                onClick={() => onRemove(m)}
                              >
                                <Trash size={15} />
                              </IconButton>
                            )}
                          </div>
                        }
                      />
                    );
                  })
                )}
              </div>
            </Card>

            {/* approval queue */}
            <div className="space-y-3">
              <CardHeader title="Onay kuyruğu" />
              {queue.length === 0 ? (
                <Card>
                  <EmptyState
                    icon={CheckCircle}
                    title="Onay bekleyen gönderi yok"
                    description="Onaya gönderilen tüm içerikler burada görünür."
                  />
                </Card>
              ) : (
                queue.map((p, i) => (
                  <Card key={p.id} padded={false} className="p-4">
                    <div className="flex gap-3.5">
                      {p.media ? (
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[var(--ds-radius)]">
                          <Image src={p.media} alt="" fill className="object-cover" sizes="64px" />
                        </div>
                      ) : (
                        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-[var(--ds-bg-subtle)] text-[var(--ds-text-4)]">
                          <PaperPlaneTilt size={20} />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">{p.caption}</p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="flex -space-x-1">
                            {p.platforms.map((pf) => (
                              <PlatformLogo key={pf} platform={pk(pf)} size={16} className="rounded-full ring-1.5 ring-white" />
                            ))}
                          </div>
                          <span className="text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">
                            {SUBMITTERS[i % SUBMITTERS.length]} gönderdi
                          </span>
                        </div>
                        {i === 0 && (
                          <div className="mt-2">
                            <Badge tone="orange">
                              <Sparkle size={12} weight="fill" /> AI ön-denetim: alt-text eksik
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>

                    {changesFor === p.id ? (
                      <div className="mt-3.5 space-y-2.5 border-t border-[var(--ds-border)] pt-3.5">
                        <Textarea
                          autoFocus
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Düzeltme notu yaz (isteğe bağlı)…"
                          rows={3}
                        />
                        <div className="flex gap-2">
                          <DsButton
                            size="sm"
                            disabled={pending}
                            onClick={() => onRequestChanges(p.id)}
                          >
                            <ArrowCounterClockwise size={15} weight="bold" /> Gönder
                          </DsButton>
                          <DsButton
                            variant="ghost"
                            size="sm"
                            disabled={pending}
                            onClick={() => {
                              setChangesFor(null);
                              setComment("");
                            }}
                          >
                            Vazgeç
                          </DsButton>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3.5 flex gap-2 border-t border-[var(--ds-border)] pt-3.5">
                        <DsButton
                          variant="primary"
                          size="sm"
                          disabled={pending}
                          onClick={() => onApprove(p.id)}
                        >
                          <CheckCircle size={16} weight="fill" /> Onayla
                        </DsButton>
                        <DsButton
                          variant="secondary"
                          size="sm"
                          disabled={pending}
                          onClick={() => {
                            setChangesFor(p.id);
                            setComment("");
                          }}
                        >
                          <ArrowCounterClockwise size={15} weight="bold" /> Düzeltme iste
                        </DsButton>
                      </div>
                    )}
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* approval flow settings */}
          <div className="space-y-6">
            <Card>
              <CardHeader title="Onay akışı" className="mb-1" />
              <div className="space-y-1">
                <FlowRow
                  title="İç onay"
                  desc="Editör gönderileri önce yöneticiye gider."
                  checked={flow.internal}
                  onChange={(v) => setFlow((f) => ({ ...f, internal: v }))}
                />
                <FlowRow
                  title="Müşteri onayı"
                  desc="Müşteri rolü yayından önce onaylar."
                  checked={flow.client}
                  onChange={(v) => setFlow((f) => ({ ...f, client: v }))}
                />
                <FlowRow
                  title="Herkes onaylamalı"
                  desc="Yayın için tüm onaylayıcılar gerekir."
                  checked={flow.all}
                  onChange={(v) => setFlow((f) => ({ ...f, all: v }))}
                />
              </div>
            </Card>

            <div className="flex items-start gap-2.5 rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] p-4 text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
              <WarningCircle size={18} className="mt-0.5 shrink-0 text-[var(--ds-text-4)]" />
              Onay kuralları değiştiğinde bekleyen gönderiler yeniden değerlendirilmez; mevcut kuyruk eski akışla ilerler.
            </div>
          </div>
        </div>
      </PageBody>

      {/* davet modalı */}
      {inviteOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4"
          onClick={() => setInviteOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={onInvite}
            className="w-full max-w-md space-y-3.5 rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-5 shadow-[var(--ds-shadow-pop)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[var(--ds-text-lg)] font-semibold text-[var(--ds-text)]">Üye davet et</h3>
              <IconButton type="button" aria-label="Kapat" onClick={() => setInviteOpen(false)}>
                <X size={16} weight="bold" />
              </IconButton>
            </div>

            <div>
              <FieldLabel>Ad (isteğe bağlı)</FieldLabel>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Deniz Kaya"
              />
            </div>
            <div>
              <FieldLabel>E-posta</FieldLabel>
              <Input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="deniz@marka.com"
              />
            </div>
            <div>
              <FieldLabel>Rol</FieldLabel>
              <Select
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))}
              >
                {ROLES.filter((r) => r !== "Sahip").map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex gap-2 pt-1">
              <DsButton type="submit" variant="primary" size="sm" disabled={pending}>
                <UserPlus size={16} weight="bold" /> Davet gönder
              </DsButton>
              <DsButton type="button" variant="ghost" size="sm" disabled={pending} onClick={() => setInviteOpen(false)}>
                Vazgeç
              </DsButton>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

function FlowRow({
  title,
  desc,
  checked,
  onChange,
}: {
  title: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--ds-border-faint)] py-3 last:border-0">
      <div className="min-w-0">
        <div className="text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">{title}</div>
        <div className="text-[var(--ds-text-base)] text-[var(--ds-text-3)]">{desc}</div>
      </div>
      <Switch checked={checked} onChange={onChange} />
    </div>
  );
}
