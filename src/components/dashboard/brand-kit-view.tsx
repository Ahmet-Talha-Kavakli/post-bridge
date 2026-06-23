"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Copy,
  Check,
  Plus,
  X,
  Image as ImageIcon,
  Sparkle,
  ArrowRight,
  UploadSimple,
} from "@phosphor-icons/react";
import {
  PageHeader,
  PageBody,
  Card,
  CardHeader,
  SectionLabel,
  Input,
  Select,
  FieldLabel,
  DsButton,
  Badge,
  useToast,
} from "@/components/ds";
import { PostlyMark } from "@/components/brand/logo";
import { updateBrand } from "@/lib/actions/manage";

// Hazır font eşleştirmeleri (başlık + gövde).
const FONT_PAIRINGS = [
  { heading: "Playfair Display", body: "Inter" },
  { heading: "Inter", body: "Inter" },
  { heading: "Poppins", body: "Inter" },
  { heading: "Libre Baskerville", body: "Source Sans 3" },
  { heading: "Space Grotesk", body: "Inter" },
  { heading: "DM Serif Display", body: "DM Sans" },
];

function pairingLabel(f: { heading: string; body: string }) {
  return `${f.heading} · ${f.body}`;
}

const ASSETS = [
  { src: "/gen/content-fashion.png", label: "Şablon · Kapak" },
  { src: "/gen/content-product.png", label: "Filigran" },
  { src: "/gen/content-coffee.png", label: "Şablon · Story" },
  { src: "/gen/content-desk.png", label: "Şablon · Carousel" },
];

const FALLBACK_HEX = "#e5e5ea";

function colorAt(colors: string[], i: number) {
  return colors[i] ?? colors[colors.length - 1] ?? FALLBACK_HEX;
}

export function BrandKitView({
  name,
  tagline: initialTagline,
  colors: initialColors,
  logoUrl: initialLogo,
  fonts: initialFonts,
}: {
  name: string;
  tagline: string;
  colors: string[];
  logoUrl: string | null;
  fonts: { heading: string; body: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [tagline, setTagline] = React.useState(initialTagline);
  const [colors, setColors] = React.useState<string[]>(initialColors);
  const [logoUrl, setLogoUrl] = React.useState<string | null>(initialLogo);
  const [fonts, setFonts] = React.useState(initialFonts);
  const [adding, setAdding] = React.useState(false);
  const [newHex, setNewHex] = React.useState("#");
  const [saving, setSaving] = React.useState(false);
  const taglineRef = React.useRef<HTMLInputElement>(null);
  const logoInputRef = React.useRef<HTMLInputElement>(null);

  function onLogoFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Lütfen bir görsel dosyası seç");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast("Logo 2MB'den küçük olmalı");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLogoUrl(typeof reader.result === "string" ? reader.result : null);
      toast("Logo yüklendi · kaydetmeyi unutma");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function commitNewSwatch() {
    let hex = newHex.trim();
    if (hex && !hex.startsWith("#")) hex = `#${hex}`;
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex)) {
      setColors((cs) => [...cs, hex]);
    }
    setNewHex("#");
    setAdding(false);
  }

  function removeSwatch(index: number) {
    setColors((cs) => cs.filter((_, i) => i !== index));
  }

  async function save() {
    setSaving(true);
    try {
      await updateBrand({ name, tagline, colors, logoUrl, fonts });
      toast("Kaydedildi");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Marka Kiti"
        description="Logo, renk, font — her AI çıktısı buna uyar"
        actions={
          <DsButton variant="primary" size="sm" onClick={save} disabled={saving}>
            {saving ? "Kaydediliyor…" : "Kaydet"}
          </DsButton>
        }
      />
      <PageBody className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* LEFT */}
          <div className="space-y-5">
            {/* Logo */}
            <Card>
              <CardHeader title="Logo" />
              <div className="mt-4 flex items-center gap-5">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)]">
                  {logoUrl ? (
                    <Image src={logoUrl} alt={name} fill className="object-cover" sizes="96px" unoptimized />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-[var(--ds-text-4)]">
                      <ImageIcon size={28} />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">{name}</div>
                  <div className="mt-0.5 text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
                    {logoUrl ? "PNG/JPG · kare öneririz" : "Henüz logo yok"}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={onLogoFile}
                    />
                    <DsButton variant="secondary" size="sm" onClick={() => logoInputRef.current?.click()}>
                      <UploadSimple size={15} /> {logoUrl ? "Logo değiştir" : "Logo yükle"}
                    </DsButton>
                    {logoUrl && (
                      <DsButton
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setLogoUrl(null);
                          toast("Logo kaldırıldı · kaydetmeyi unutma");
                        }}
                      >
                        <X size={15} /> Kaldır
                      </DsButton>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* Colors */}
            <Card>
              <CardHeader title="Renk paleti" />
              <div className="mt-4 flex flex-wrap gap-3">
                {colors.map((c, i) => (
                  <Swatch key={`${c}-${i}`} hex={c} onRemove={() => removeSwatch(i)} />
                ))}
                {adding ? (
                  <div className="flex h-[68px] w-[68px] flex-col items-center justify-center gap-1 rounded-[var(--ds-radius-lg)] border border-dashed border-[var(--color-accent)] px-1">
                    <input
                      autoFocus
                      value={newHex}
                      onChange={(e) => setNewHex(e.target.value)}
                      onBlur={commitNewSwatch}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitNewSwatch();
                        if (e.key === "Escape") {
                          setNewHex("#");
                          setAdding(false);
                        }
                      }}
                      placeholder="#hex"
                      className="w-full bg-transparent text-center font-mono text-[11px] uppercase text-[var(--ds-text)] outline-none"
                    />
                  </div>
                ) : (
                  <button
                    onClick={() => setAdding(true)}
                    aria-label="Renk ekle"
                    className="grid h-[68px] w-[68px] place-items-center rounded-[var(--ds-radius-lg)] border border-dashed border-[var(--ds-border-strong)] text-[var(--ds-text-3)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                  >
                    <Plus size={20} />
                  </button>
                )}
              </div>
            </Card>

            {/* Typography */}
            <Card>
              <CardHeader
                title="Tipografi"
                action={
                  <Select
                    aria-label="Font eşleştirmesi"
                    value={pairingLabel(fonts)}
                    onChange={(e) => {
                      const next = FONT_PAIRINGS.find((p) => pairingLabel(p) === e.target.value);
                      if (next) setFonts(next);
                    }}
                    className="h-8 w-[200px] text-[var(--ds-text-base)]"
                  >
                    {/* mevcut eşleştirme listede yoksa da göster */}
                    {!FONT_PAIRINGS.some((p) => pairingLabel(p) === pairingLabel(fonts)) && (
                      <option value={pairingLabel(fonts)}>{pairingLabel(fonts)}</option>
                    )}
                    {FONT_PAIRINGS.map((p) => (
                      <option key={pairingLabel(p)} value={pairingLabel(p)}>
                        {pairingLabel(p)}
                      </option>
                    ))}
                  </Select>
                }
              />
              <div className="mt-4 space-y-4">
                <div className="rounded-[var(--ds-radius-lg)] bg-[var(--ds-bg-subtle)] p-4">
                  <SectionLabel>Başlık · {fonts.heading}</SectionLabel>
                  <div
                    className="mt-1 text-[28px] font-semibold tracking-[-0.02em] text-[var(--ds-text)]"
                    style={{ fontFamily: `"${fonts.heading}", var(--font-display, serif)` }}
                  >
                    Başlık örneği
                  </div>
                </div>
                <div className="rounded-[var(--ds-radius-lg)] bg-[var(--ds-bg-subtle)] p-4">
                  <SectionLabel>Gövde · {fonts.body}</SectionLabel>
                  <p
                    className="mt-1 text-[14px] leading-[1.6] text-[var(--ds-text-2)]"
                    style={{ fontFamily: `"${fonts.body}", system-ui, sans-serif` }}
                  >
                    Markanın sesi her satırda aynı kalır. Bu paragraf, gövde metninin nasıl
                    göründüğünü gösterir; sade, okunaklı ve sıcak.
                  </p>
                </div>
              </div>
            </Card>

            {/* Tagline */}
            <Card>
              <CardHeader
                title="Slogan"
                action={
                  <DsButton variant="ghost" size="sm" onClick={save} disabled={saving}>
                    <Check size={14} /> Kaydet
                  </DsButton>
                }
              />
              <div className="mt-4">
                <FieldLabel htmlFor="brand-tagline">Slogan metni</FieldLabel>
                <Input
                  id="brand-tagline"
                  ref={taglineRef}
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="h-11 px-4 text-[15px] font-medium"
                />
              </div>
            </Card>
          </div>

          {/* RIGHT (sticky) */}
          <div className="lg:sticky lg:top-[88px] lg:self-start">
            <Card>
              <CardHeader title="Önizleme" action={<Badge tone="accent">Canlı</Badge>} />
              {/* social post mockup */}
              <div
                className="mt-4 overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)]"
                style={{ background: colorAt(colors, 4) }}
              >
                <div className="p-5">
                  <div className="flex items-center gap-2.5">
                    {logoUrl ? (
                      <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-md">
                        <Image src={logoUrl} alt="" fill className="object-cover" sizes="28px" unoptimized />
                      </span>
                    ) : (
                      <PostlyMark size={28} />
                    )}
                    <span className="text-[14px] font-semibold" style={{ color: colorAt(colors, 0) }}>
                      {name}
                    </span>
                  </div>
                  <h3
                    className="mt-4 text-[22px] font-semibold leading-[1.15] tracking-[-0.02em]"
                    style={{ color: colorAt(colors, 2), fontFamily: `"${fonts.heading}", var(--font-display, serif)` }}
                  >
                    Yeni sezon koleksiyonu yayında
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.5]" style={{ color: colorAt(colors, 0) }}>
                    {tagline}
                  </p>
                  <div
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold text-white"
                    style={{ background: colorAt(colors, 2) }}
                  >
                    Keşfet <ArrowRight size={14} weight="bold" />
                  </div>
                </div>
                <div className="h-1.5 w-full" style={{ background: colorAt(colors, 1) }} />
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-[var(--ds-radius)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] px-3.5 py-3">
                <Sparkle size={16} weight="fill" className="mt-0.5 shrink-0 text-[var(--color-accent)]" />
                <p className="text-[12.5px] leading-[1.5] text-[var(--ds-text-2)]">
                  Bu kit;{" "}
                  <Link href="/dashboard/studio" className="font-semibold text-[var(--color-accent-ink)] hover:underline">
                    AI Stüdyo
                  </Link>
                  ,{" "}
                  <Link href="/dashboard/composer" className="font-semibold text-[var(--color-accent-ink)] hover:underline">
                    Composer
                  </Link>{" "}
                  ve tüm üretimlerde otomatik kullanılır.
                </p>
              </div>
            </Card>
          </div>
        </div>

        {/* Brand assets */}
        <div>
          <SectionLabel>Marka varlıkları</SectionLabel>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {ASSETS.map((a) => (
              <div key={a.src} className="overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] shadow-[var(--ds-shadow-card)]">
                <div className="relative aspect-[4/3]">
                  <Image src={a.src} alt={a.label} fill className="object-cover" sizes="(max-width:640px) 50vw, 25vw" />
                </div>
                <div className="flex items-center gap-1.5 px-3 py-2.5 text-[12.5px] font-medium text-[var(--ds-text-2)]">
                  <ImageIcon size={14} className="text-[var(--ds-text-3)]" /> {a.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </PageBody>
    </>
  );
}

function Swatch({ hex, onRemove }: { hex: string; onRemove: () => void }) {
  const [copied, setCopied] = React.useState(false);

  function copy() {
    navigator.clipboard?.writeText(hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="group flex flex-col items-center gap-1.5">
      <div className="relative">
        <button onClick={copy} className="block" title="Kopyala" aria-label={`${hex} kopyala`}>
          <div
            className="relative h-[68px] w-[68px] rounded-[var(--ds-radius-lg)] border border-black/5 shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
            style={{ background: hex }}
          >
            <div className="absolute inset-0 grid place-items-center rounded-[var(--ds-radius-lg)] bg-black/0 transition-colors group-hover:bg-black/20">
              {copied ? (
                <Check size={18} weight="bold" className="text-white opacity-0 group-hover:opacity-100" />
              ) : (
                <Copy size={16} weight="bold" className="text-white opacity-0 transition-opacity group-hover:opacity-100" />
              )}
            </div>
          </div>
        </button>
        <button
          onClick={onRemove}
          aria-label={`${hex} sil`}
          title="Sil"
          className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full border border-[var(--ds-border)] bg-[var(--ds-panel)] text-[var(--ds-text-3)] opacity-0 shadow-sm transition-opacity hover:text-[var(--ds-text)] group-hover:opacity-100"
        >
          <X size={11} weight="bold" />
        </button>
      </div>
      <span className="font-mono text-[11px] uppercase text-[var(--ds-text-3)]">
        {copied ? "Kopyalandı" : hex}
      </span>
    </div>
  );
}
