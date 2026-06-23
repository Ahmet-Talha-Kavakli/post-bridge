"use client";

import * as React from "react";
import Image from "next/image";
import {
  CheckCircle,
  PencilSimpleLine,
  ChatTeardropText,
  PaperPlaneTilt,
  CalendarBlank,
  Clock,
  ShieldCheck,
  Sparkle,
} from "@phosphor-icons/react";
import { PostlyLogo } from "@/components/brand/logo";
import { PlatformLogo } from "@/components/brand/platform-logos";
import { Button } from "@/components/ui/button";
import { POSTS, type Post } from "@/lib/mock";
import { cn } from "@/lib/utils";

type ReviewState = "pending" | "approved" | "changes";

interface CardState {
  state: ReviewState;
  comment: string;
  commentOpen: boolean;
}

// Onaya sunulan örnek gönderiler (Haziran kampanyası)
const REVIEW_POSTS: Post[] = POSTS.filter((p) =>
  ["p1", "p2", "p3", "p4"].includes(p.id),
);

const AGENCY = "Mira Studyo";
const CAMPAIGN = "Haziran kampanyası";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    weekday: "long",
  });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ApprovalReview() {
  const [cards, setCards] = React.useState<Record<string, CardState>>(() =>
    Object.fromEntries(
      REVIEW_POSTS.map((p) => [
        p.id,
        { state: "pending", comment: "", commentOpen: false } as CardState,
      ]),
    ),
  );
  const [sent, setSent] = React.useState(false);

  const total = REVIEW_POSTS.length;
  const approvedCount = REVIEW_POSTS.filter(
    (p) => cards[p.id].state === "approved",
  ).length;
  const reviewedCount = REVIEW_POSTS.filter(
    (p) => cards[p.id].state !== "pending",
  ).length;
  const allReviewed = reviewedCount === total;
  const changesCount = REVIEW_POSTS.filter(
    (p) => cards[p.id].state === "changes",
  ).length;

  function setState(id: string, state: ReviewState) {
    setCards((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        state,
        // değişiklik istendiğinde yorum alanını aç
        commentOpen: state === "changes" ? true : prev[id].commentOpen,
      },
    }));
  }

  function toggleComment(id: string) {
    setCards((prev) => ({
      ...prev,
      [id]: { ...prev[id], commentOpen: !prev[id].commentOpen },
    }));
  }

  function setComment(id: string, comment: string) {
    setCards((prev) => ({ ...prev, [id]: { ...prev[id], comment } }));
  }

  function approveAll() {
    setCards((prev) =>
      Object.fromEntries(
        Object.entries(prev).map(([id, c]) => [
          id,
          { ...c, state: "approved" as ReviewState },
        ]),
      ),
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--color-fill)] pb-32">
      {/* ---- Top bar ---- */}
      <header className="material-regular hairline-b sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5 sm:px-6">
          <PostlyLogo size={26} />
          <div className="flex items-center gap-2 text-[13px] text-[var(--color-ink-3)]">
            <span className="hidden sm:inline">
              <span className="font-semibold text-[var(--color-ink-2)]">
                {AGENCY}
              </span>{" "}
              tarafından paylaşıldı
            </span>
            <span className="sm:hidden font-semibold text-[var(--color-ink-2)]">
              {AGENCY}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pt-10 sm:px-6">
        {/* ---- Header block ---- */}
        <section className="animate-fade-up">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] px-3 py-1 text-[12px] font-semibold text-[var(--color-accent-ink)]">
            <Sparkle size={13} weight="fill" />
            Onay isteği
          </div>
          <h1 className="h-display mt-4 text-[32px] text-[var(--color-ink)] sm:text-[38px]">
            İçerikleri onayına sunduk
          </h1>
          <p className="mt-2 text-[16px] text-[var(--color-ink-3)]">
            {total} gönderi onayını bekliyor · {CAMPAIGN}
          </p>

          {/* progress */}
          <div className="mt-5 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--color-line-2)]">
              <div
                className="h-full rounded-full bg-[var(--color-accent)] transition-all duration-500 [transition-timing-function:var(--ease-out-apple)]"
                style={{ width: `${(approvedCount / total) * 100}%` }}
              />
            </div>
            <span className="shrink-0 text-[13px] font-semibold tabular-nums text-[var(--color-ink-3)]">
              {approvedCount} / {total} onaylandı
            </span>
          </div>
        </section>

        {/* ---- Cards ---- */}
        <section className="mt-8 space-y-5">
          {REVIEW_POSTS.map((post, i) => {
            const c = cards[post.id];
            const approved = c.state === "approved";
            const changes = c.state === "changes";
            return (
              <article
                key={post.id}
                className={cn(
                  "animate-fade-up overflow-hidden rounded-[22px] border bg-white transition-shadow",
                  approved
                    ? "border-[color-mix(in_srgb,var(--color-green)_45%,white)] shadow-[var(--shadow-sm)]"
                    : changes
                      ? "border-[color-mix(in_srgb,var(--color-orange)_40%,white)] shadow-[var(--shadow-sm)]"
                      : "border-[var(--color-line-2)] shadow-[var(--shadow-xs)]",
                  i === 1 ? "d-1" : i === 2 ? "d-2" : i === 3 ? "d-3" : "",
                )}
              >
                <div className="flex flex-col sm:flex-row">
                  {/* media */}
                  {post.media ? (
                    <div className="relative aspect-[4/3] w-full shrink-0 bg-[var(--color-fill)] sm:aspect-square sm:w-44">
                      <Image
                        src={post.media}
                        alt={post.caption}
                        fill
                        sizes="(max-width: 640px) 100vw, 176px"
                        className="object-cover"
                      />
                      <div className="absolute left-2.5 top-2.5 flex -space-x-1.5">
                        {post.platforms.map((pl) => (
                          <PlatformLogo
                            key={pl}
                            platform={pl}
                            size={22}
                            className="rounded-[6px] ring-2 ring-white"
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex aspect-[16/6] w-full shrink-0 items-center justify-center bg-[var(--color-fill)] sm:aspect-square sm:w-44">
                      <ChatTeardropText
                        size={32}
                        className="text-[var(--color-ink-4)]"
                      />
                    </div>
                  )}

                  {/* body */}
                  <div className="flex min-w-0 flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-ink-4)]">
                        Gönderi {i + 1}
                      </span>
                      {approved && (
                        <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1a7431]">
                          <CheckCircle size={15} weight="fill" />
                          Onaylandı
                        </span>
                      )}
                      {changes && (
                        <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#b25e00]">
                          <PencilSimpleLine size={15} weight="fill" />
                          Değişiklik istendi
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-ink)]">
                      {post.caption}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[var(--color-ink-3)]">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarBlank size={15} />
                        {formatDate(post.date)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={15} />
                        {formatTime(post.date)}
                      </span>
                    </div>

                    {/* actions */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          setState(post.id, approved ? "pending" : "approved")
                        }
                        className={cn(
                          approved
                            ? "bg-[var(--color-green)] text-white hover:bg-[#2fb350]"
                            : "bg-[color-mix(in_srgb,var(--color-green)_14%,white)] text-[#1a7431] hover:bg-[color-mix(in_srgb,var(--color-green)_22%,white)]",
                        )}
                      >
                        <CheckCircle
                          size={16}
                          weight={approved ? "fill" : "regular"}
                        />
                        {approved ? "Onaylandı" : "Onayla"}
                      </Button>

                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setState(post.id, changes ? "pending" : "changes")
                        }
                        className={cn(
                          changes &&
                            "bg-[color-mix(in_srgb,var(--color-orange)_16%,white)] text-[#b25e00] hover:bg-[color-mix(in_srgb,var(--color-orange)_24%,white)]",
                        )}
                      >
                        <PencilSimpleLine size={16} />
                        Değişiklik iste
                      </Button>

                      {!c.commentOpen && (
                        <button
                          type="button"
                          onClick={() => toggleComment(post.id)}
                          className="ring-apple inline-flex h-9 items-center gap-1.5 rounded-[10px] px-2 text-[14px] font-medium text-[var(--color-ink-3)] transition-colors hover:text-[var(--color-ink)]"
                        >
                          <ChatTeardropText size={16} />
                          Yorum ekle
                        </button>
                      )}
                    </div>

                    {/* comment box */}
                    {c.commentOpen && (
                      <div className="mt-3">
                        <textarea
                          value={c.comment}
                          onChange={(e) => setComment(post.id, e.target.value)}
                          rows={3}
                          placeholder={
                            changes
                              ? "Neyin değişmesini istersin? (ör. ikinci görseli değiştirelim, başlığı yumuşatalım)"
                              : "Bir notun mu var? Buraya yazabilirsin."
                          }
                          className="ring-apple w-full resize-none rounded-[12px] border border-[var(--color-line)] bg-[var(--color-fill-2)] px-3.5 py-3 text-[14px] leading-relaxed text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-4)] focus:border-[var(--color-accent)] focus:bg-white"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* trust note */}
        <p className="mt-8 flex items-center justify-center gap-1.5 text-center text-[13px] text-[var(--color-ink-4)]">
          <ShieldCheck size={15} />
          Hesap açmana gerek yok. Geri bildirimin yalnızca {AGENCY} ile
          paylaşılır.
        </p>
      </main>

      {/* ---- Sticky bottom bar ---- */}
      <div className="fixed inset-x-0 bottom-0 z-30">
        <div className="material-regular hairline-b border-t border-[var(--color-line-2)]">
          <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-3.5 sm:px-6">
            {sent ? (
              <div className="flex w-full items-center justify-center gap-2 text-[14px] font-semibold text-[#1a7431]">
                <CheckCircle size={18} weight="fill" />
                Geri bildirimin {AGENCY}&apos;ya iletildi. Teşekkürler!
              </div>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold text-[var(--color-ink)]">
                    {reviewedCount} / {total} gönderi incelendi
                  </div>
                  <div className="truncate text-[12px] text-[var(--color-ink-4)]">
                    {approvedCount} onay
                    {changesCount > 0
                      ? ` · ${changesCount} değişiklik isteği`
                      : ""}
                  </div>
                </div>

                {!allReviewed && (
                  <Button
                    size="md"
                    variant="secondary"
                    onClick={approveAll}
                    className="shrink-0"
                  >
                    <CheckCircle size={17} />
                    <span className="hidden sm:inline">Tümünü onayla</span>
                    <span className="sm:hidden">Tümü</span>
                  </Button>
                )}

                <Button
                  size="md"
                  variant="primary"
                  disabled={!allReviewed}
                  onClick={() => setSent(true)}
                  className="shrink-0"
                >
                  <PaperPlaneTilt size={17} weight="fill" />
                  Gönder
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
