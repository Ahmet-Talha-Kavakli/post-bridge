"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ChatText,
  Hash,
  TextAa,
  Plus,
  Trash,
  CircleNotch,
} from "@phosphor-icons/react";
import { PageHeader, PageBody } from "@/components/ds/page";
import { Card, CardHeader } from "@/components/ds/card";
import { Badge } from "@/components/ds/badge";
import { DsButton, IconButton } from "@/components/ds/button";
import { Input, Textarea, FieldLabel } from "@/components/ds/field";
import { EmptyState } from "@/components/ds/empty";
import { useToast } from "@/components/ds/toast";
import type { SavedReplyView, HashtagGroupView, SnippetView } from "@/lib/queries";
import {
  createSavedReply,
  deleteSavedReply,
  createHashtagGroup,
  deleteHashtagGroup,
  createSnippet,
  deleteSnippet,
} from "@/lib/actions/library";

export function LibraryView({
  savedReplies,
  hashtagGroups,
  snippets,
}: {
  savedReplies: SavedReplyView[];
  hashtagGroups: HashtagGroupView[];
  snippets: SnippetView[];
}) {
  const router = useRouter();
  const { toast } = useToast();

  return (
    <>
      <PageHeader
        title="Kütüphane"
        description="Hazır yanıtlar, hashtag grupları ve metin parçaları — bir kez yaz, her yerde kullan."
        breadcrumb={[{ label: "Kontrol Paneli", href: "/dashboard" }, { label: "Kütüphane" }]}
      />
      <PageBody className="space-y-6">
        <SavedReplyCard items={savedReplies} router={router} toast={toast} />
        <HashtagGroupCard items={hashtagGroups} router={router} toast={toast} />
        <SnippetCard items={snippets} router={router} toast={toast} />
      </PageBody>
    </>
  );
}

type ToastFn = (message: string, tone?: "success" | "error" | "info") => void;
type Router = ReturnType<typeof useRouter>;

/* ---------------- Kayıtlı yanıtlar ---------------- */
function SavedReplyCard({
  items,
  router,
  toast,
}: {
  items: SavedReplyView[];
  router: Router;
  toast: ToastFn;
}) {
  const [title, setTitle] = React.useState("");
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function add() {
    if (!text.trim()) {
      toast("Yanıt metni boş olamaz.", "error");
      return;
    }
    setBusy(true);
    const res = await createSavedReply(title, text);
    setBusy(false);
    if (res.ok) {
      setTitle("");
      setText("");
      toast("Hazır yanıt eklendi");
      router.refresh();
    } else {
      toast(res.error ?? "Eklenemedi", "error");
    }
  }

  async function remove(id: string) {
    const res = await deleteSavedReply(id);
    if (res.ok) {
      toast("Silindi");
      router.refresh();
    }
  }

  return (
    <Card padded={false}>
      <div className="p-5">
        <CardHeader
          title={
            <span className="flex items-center gap-2">
              <ChatText size={18} weight="fill" className="text-[var(--color-accent)]" /> Hazır yanıtlar
            </span>
          }
          description="Gelen kutusunda tek tıkla eklenir."
          action={<Badge tone="neutral">{items.length}</Badge>}
        />
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-end">
          <div className="sm:w-[200px]">
            <FieldLabel>Başlık</FieldLabel>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Teşekkür" />
          </div>
          <div className="flex-1">
            <FieldLabel>Yanıt</FieldLabel>
            <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Çok teşekkürler! 🙏" />
          </div>
          <DsButton onClick={add} disabled={busy}>
            {busy ? <CircleNotch size={16} className="animate-spin" /> : <Plus size={16} weight="bold" />}
            Ekle
          </DsButton>
        </div>
      </div>
      <div className="border-t border-[var(--ds-border)]">
        {items.length === 0 ? (
          <EmptyState icon={ChatText} title="Henüz hazır yanıt yok" description="İlk yanıtını yukarıdan ekle." />
        ) : (
          items.map((r) => (
            <Row
              key={r.id}
              title={r.title}
              subtitle={r.text}
              onDelete={() => remove(r.id)}
            />
          ))
        )}
      </div>
    </Card>
  );
}

/* ---------------- Hashtag grupları ---------------- */
function HashtagGroupCard({
  items,
  router,
  toast,
}: {
  items: HashtagGroupView[];
  router: Router;
  toast: ToastFn;
}) {
  const [name, setName] = React.useState("");
  const [tags, setTags] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function add() {
    const list = tags.split(/[\s,]+/).filter(Boolean);
    if (list.length === 0) {
      toast("En az bir etiket gir.", "error");
      return;
    }
    setBusy(true);
    const res = await createHashtagGroup(name, list);
    setBusy(false);
    if (res.ok) {
      setName("");
      setTags("");
      toast("Hashtag grubu eklendi");
      router.refresh();
    } else {
      toast(res.error ?? "Eklenemedi", "error");
    }
  }

  async function remove(id: string) {
    const res = await deleteHashtagGroup(id);
    if (res.ok) {
      toast("Silindi");
      router.refresh();
    }
  }

  return (
    <Card padded={false}>
      <div className="p-5">
        <CardHeader
          title={
            <span className="flex items-center gap-2">
              <Hash size={18} weight="bold" className="text-[var(--color-accent)]" /> Hashtag grupları
            </span>
          }
          description="İçerik oluştururken metne hızlıca eklenir."
          action={<Badge tone="neutral">{items.length}</Badge>}
        />
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-end">
          <div className="sm:w-[200px]">
            <FieldLabel>Grup adı</FieldLabel>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Moda" />
          </div>
          <div className="flex-1">
            <FieldLabel>Etiketler (boşluk/virgül ile)</FieldLabel>
            <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="#stil #moda #lookbook" />
          </div>
          <DsButton onClick={add} disabled={busy}>
            {busy ? <CircleNotch size={16} className="animate-spin" /> : <Plus size={16} weight="bold" />}
            Ekle
          </DsButton>
        </div>
      </div>
      <div className="border-t border-[var(--ds-border)]">
        {items.length === 0 ? (
          <EmptyState icon={Hash} title="Henüz grup yok" description="İlk hashtag grubunu yukarıdan ekle." />
        ) : (
          items.map((g) => (
            <Row
              key={g.id}
              title={g.name}
              subtitle={
                <span className="flex flex-wrap gap-1">
                  {g.tags.map((t) => (
                    <span key={t} className="text-[var(--color-accent-ink)]">
                      {t}
                    </span>
                  ))}
                </span>
              }
              onDelete={() => remove(g.id)}
            />
          ))
        )}
      </div>
    </Card>
  );
}

/* ---------------- Snippet'ler ---------------- */
function SnippetCard({
  items,
  router,
  toast,
}: {
  items: SnippetView[];
  router: Router;
  toast: ToastFn;
}) {
  const [title, setTitle] = React.useState("");
  const [text, setText] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function add() {
    if (!text.trim()) {
      toast("Snippet metni boş olamaz.", "error");
      return;
    }
    setBusy(true);
    const res = await createSnippet(title, text);
    setBusy(false);
    if (res.ok) {
      setTitle("");
      setText("");
      toast("Snippet eklendi");
      router.refresh();
    } else {
      toast(res.error ?? "Eklenemedi", "error");
    }
  }

  async function remove(id: string) {
    const res = await deleteSnippet(id);
    if (res.ok) {
      toast("Silindi");
      router.refresh();
    }
  }

  return (
    <Card padded={false}>
      <div className="p-5">
        <CardHeader
          title={
            <span className="flex items-center gap-2">
              <TextAa size={18} weight="bold" className="text-[var(--color-accent)]" /> Snippet&apos;ler
            </span>
          }
          description="Sık kullanılan metin parçaları (CTA, imza)."
          action={<Badge tone="neutral">{items.length}</Badge>}
        />
        <div className="mt-4 flex flex-col gap-2.5">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="sm:w-[200px]">
              <FieldLabel>Başlık</FieldLabel>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="CTA — Profil" />
            </div>
            <div className="flex-1">
              <FieldLabel>Metin</FieldLabel>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={2}
                placeholder="👉 Detaylar profildeki bağlantıda"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <DsButton onClick={add} disabled={busy}>
              {busy ? <CircleNotch size={16} className="animate-spin" /> : <Plus size={16} weight="bold" />}
              Ekle
            </DsButton>
          </div>
        </div>
      </div>
      <div className="border-t border-[var(--ds-border)]">
        {items.length === 0 ? (
          <EmptyState icon={TextAa} title="Henüz snippet yok" description="İlk metin parçanı yukarıdan ekle." />
        ) : (
          items.map((s) => (
            <Row key={s.id} title={s.title} subtitle={s.text} onDelete={() => remove(s.id)} />
          ))
        )}
      </div>
    </Card>
  );
}

/* ---------------- Ortak satır ---------------- */
function Row({
  title,
  subtitle,
  onDelete,
}: {
  title: React.ReactNode;
  subtitle: React.ReactNode;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-[var(--ds-border-faint)] px-5 py-3 last:border-0">
      <div className="min-w-0 flex-1">
        <div className="truncate text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">{title}</div>
        <div className="mt-0.5 truncate text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">{subtitle}</div>
      </div>
      <IconButton size="sm" onClick={onDelete} title="Sil" aria-label="Sil">
        <Trash size={15} />
      </IconButton>
    </div>
  );
}
