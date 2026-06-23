"use client";

import * as React from "react";
import Image from "next/image";
import {
  DotsSixVertical,
  PencilSimple,
  Plus,
  Link as LinkIcon,
  ShoppingBag,
  PlayCircle,
  EnvelopeSimple,
  Eye,
  CursorClick,
  ChartLineUp,
} from "@phosphor-icons/react";
import { Switch } from "@/components/ui/switch";
import {
  PageHeader,
  PageBody,
  Card,
  CardHeader,
  Input,
  Textarea,
  FieldLabel,
  Badge,
  DsButton,
  IconButton,
  StatRow,
  StatTile,
  useToast,
} from "@/components/ds";
import {
  InstagramLogo,
  TikTokLogo,
  YouTubeLogo,
  XLogo,
  LinkedInLogo,
} from "@/components/brand/platform-logos";
import { cn, trNumber } from "@/lib/utils";

type BlockType = "link" | "product" | "video" | "email";

interface BioLink {
  id: string;
  type: BlockType;
  title: string;
  url: string;
  active: boolean;
}

const BLOCK_META: Record<BlockType, { label: string; icon: React.ElementType }> = {
  link: { label: "Bağlantı", icon: LinkIcon },
  product: { label: "Ürün", icon: ShoppingBag },
  video: { label: "Video", icon: PlayCircle },
  email: { label: "E-posta formu", icon: EnvelopeSimple },
};

const THEMES = [
  { key: "ink", label: "Kömür", swatch: "#1d1d1f" },
  { key: "sand", label: "Kum", swatch: "#cbb89e" },
  { key: "ocean", label: "Okyanus", swatch: "#0071e3" },
  { key: "rose", label: "Gül", swatch: "#d6618f" },
];

export default function LinkInBioPage() {
  const { toast } = useToast();
  const [title, setTitle] = React.useState("Mira Studyo");
  const [bio, setBio] = React.useState(
    "Sade, sıcak, zamansız içerikler. Yeni sezon koleksiyonu ve atölye notları burada.",
  );
  const [theme, setTheme] = React.useState("ink");
  const [dark, setDark] = React.useState(false);
  const [links, setLinks] = React.useState<BioLink[]>([
    { id: "l1", type: "product", title: "Yeni sezon koleksiyonu", url: "mirastudyo.com/sezon", active: true },
    { id: "l2", type: "video", title: "Atölye turu — YouTube", url: "youtu.be/mira", active: true },
    { id: "l3", type: "link", title: "Randevu al", url: "cal.com/mira", active: true },
    { id: "l4", type: "email", title: "Bültene katıl", url: "—", active: false },
  ]);

  const accent = THEMES.find((t) => t.key === theme)?.swatch ?? "#1d1d1f";
  const activeLinks = links.filter((l) => l.active);

  const toggleLink = (id: string) =>
    setLinks((ls) => ls.map((l) => (l.id === id ? { ...l, active: !l.active } : l)));

  const addLink = () =>
    setLinks((ls) => [
      ...ls,
      {
        id: `l${Date.now()}`,
        type: "link",
        title: "Yeni bağlantı",
        url: "",
        active: true,
      },
    ]);

  function handlePublish() {
    toast("Bio sayfan kaydedildi (örnek) ✨");
  }

  return (
    <>
      <PageHeader
        title="Bio bağlantısı"
        description="postly.bio/mira-studyo"
        actions={
          <DsButton variant="primary" size="md" onClick={handlePublish}>
            Yayınla
          </DsButton>
        }
      />

      <PageBody>
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* LEFT — editor */}
          <div className="space-y-6">
            {/* profile */}
            <Card>
              <CardHeader title="Profil" className="mb-4" />
              <div className="flex items-start gap-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full ring-2 ring-[var(--ds-panel)] shadow-[var(--ds-shadow-card)]">
                  <Image src="/gen/creator-1.png" alt="Mira" fill className="object-cover" sizes="64px" />
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  <div>
                    <FieldLabel htmlFor="bio-title">Başlık</FieldLabel>
                    <Input
                      id="bio-title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="bio-bio">Bio</FieldLabel>
                    <Textarea
                      id="bio-bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={3}
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* theme */}
            <Card>
              <CardHeader title="Tema" className="mb-4" />
              <div className="flex items-center justify-between">
                <div className="flex gap-2.5">
                  {THEMES.map((t) => (
                    <button
                      key={t.key}
                      onClick={() => setTheme(t.key)}
                      aria-label={t.label}
                      className={cn(
                        "h-9 w-9 rounded-full transition-transform",
                        theme === t.key
                          ? "ring-2 ring-[var(--color-accent)] ring-offset-2"
                          : "ring-1 ring-[var(--ds-border-strong)] hover:scale-105",
                      )}
                      style={{ background: t.swatch }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[var(--ds-text-md)] text-[var(--ds-text-3)]">Koyu mod</span>
                  <Switch checked={dark} onChange={setDark} />
                </div>
              </div>
            </Card>

            {/* links */}
            <Card>
              <CardHeader
                title="Bağlantılar"
                action={
                  <DsButton variant="secondary" size="sm" onClick={addLink}>
                    <Plus size={15} weight="bold" /> Bağlantı ekle
                  </DsButton>
                }
                className="mb-4"
              />

              <div className="mb-4 flex flex-wrap gap-1.5">
                {(Object.keys(BLOCK_META) as BlockType[]).map((k) => {
                  const M = BLOCK_META[k];
                  return (
                    <span
                      key={k}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ds-bg-subtle)] px-2.5 py-1 text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-2)]"
                    >
                      <M.icon size={13} /> {M.label}
                    </span>
                  );
                })}
              </div>

              <div className="space-y-2">
                {links.map((l) => {
                  const M = BLOCK_META[l.type];
                  return (
                    <div
                      key={l.id}
                      className="flex items-center gap-3 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] px-3 py-2.5"
                    >
                      <button className="cursor-grab text-[var(--ds-text-4)] hover:text-[var(--ds-text-2)]" aria-label="Sürükle">
                        <DotsSixVertical size={18} weight="bold" />
                      </button>
                      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-[var(--ds-radius-sm)] bg-[var(--ds-bg-subtle)] text-[var(--ds-text-2)]">
                        <M.icon size={16} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">{l.title}</div>
                        <div className="truncate text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">{l.url}</div>
                      </div>
                      <IconButton size="sm" aria-label="Düzenle">
                        <PencilSimple size={16} />
                      </IconButton>
                      <Switch checked={l.active} onChange={() => toggleLink(l.id)} />
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* RIGHT — live preview */}
          <div className="lg:sticky lg:top-[88px] lg:self-start">
            <div className="relative mx-auto max-w-[300px]">
              <div
                className={cn(
                  "relative overflow-hidden rounded-[42px] border-[10px] border-[#1d1d1f] shadow-[var(--ds-shadow-pop)] transition-colors",
                  dark ? "bg-[#111113]" : "bg-[var(--ds-panel)]",
                )}
              >
                <div
                  className={cn(
                    "flex items-center justify-between px-7 pt-4 text-[12px] font-semibold",
                    dark ? "text-white" : "text-[var(--ds-text)]",
                  )}
                >
                  <span>9:41</span>
                  <div className="flex items-center gap-1 text-[10px]">●●● ◗</div>
                </div>

                <div className="px-5 pb-7 pt-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="relative h-[68px] w-[68px] overflow-hidden rounded-full ring-2 ring-white/80 shadow-[var(--ds-shadow-card)]">
                      <Image src="/gen/creator-1.png" alt="Mira" fill className="object-cover" sizes="68px" />
                    </div>
                    <div className={cn("mt-3 text-[17px] font-semibold", dark ? "text-white" : "text-[var(--ds-text)]")}>
                      {title}
                    </div>
                    <p className={cn("mt-1.5 text-[12px] leading-[1.45]", dark ? "text-white/55" : "text-[var(--ds-text-3)]")}>
                      {bio}
                    </p>
                    <div className="mt-3 flex gap-2.5">
                      {[InstagramLogo, TikTokLogo, YouTubeLogo, XLogo, LinkedInLogo].map((L, i) => (
                        <L key={i} size={19} />
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    {activeLinks.map((l) => {
                      const M = BLOCK_META[l.type];
                      const primary = l.type === "product";
                      return (
                        <div
                          key={l.id}
                          className={cn(
                            "flex items-center gap-2.5 rounded-[14px] px-3.5 py-3 text-[13.5px] font-semibold",
                            primary
                              ? "text-white"
                              : dark
                                ? "bg-white/[0.08] text-white"
                                : "bg-[var(--ds-bg-subtle)] text-[var(--ds-text)]",
                          )}
                          style={primary ? { background: accent } : undefined}
                        >
                          <M.icon size={16} weight={primary ? "fill" : "regular"} />
                          <span className="truncate">{l.title}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* analytics */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-[var(--ds-text-sm)] font-semibold text-[var(--ds-text-3)]">İstatistikler</span>
                <Badge tone="neutral">Örnek</Badge>
              </div>
              <StatRow className="grid-cols-3 divide-y-0 sm:grid-cols-3">
                <StatTile icon={Eye} label="Görüntülenme" value={<span className="tnum">{trNumber(12480)}</span>} />
                <StatTile icon={CursorClick} label="Tıklama" value={<span className="tnum">{trNumber(650)}</span>} />
                <StatTile icon={ChartLineUp} label="CTR" value={<span className="tnum">%5,2</span>} />
              </StatRow>
            </div>
          </div>
        </div>
      </PageBody>
    </>
  );
}
