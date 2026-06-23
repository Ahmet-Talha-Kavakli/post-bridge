"use client";

import * as React from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { logIn, signUp } from "@/lib/actions/auth";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const fn = mode === "login" ? logIn : signUp;
  // useActionState ile çağrılınca redirect() doğru çalışır; hata state'e döner.
  const [state, action] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) => {
      return (await fn(formData)) ?? null;
    },
    null,
  );
  const error = state?.error ?? null;

  return (
    <div>
      <Link
        href="/"
        className="text-[19px] font-semibold tracking-tight text-[var(--color-ink)] lg:hidden"
      >
        Postly
      </Link>

      <h1 className="mt-8 text-[26px] font-semibold tracking-tight text-[var(--color-ink)]">
        {mode === "login" ? "Tekrar hoş geldin" : "Postly hesabı oluştur"}
      </h1>
      <p className="mt-2 text-[15px] text-[var(--color-ink-4)]">
        {mode === "login"
          ? "Panele girmek için bilgilerini gir."
          : "Birkaç saniyede başla — kart gerekmez."}
      </p>

      <form action={action} className="mt-8 space-y-4">
        {mode === "signup" && (
          <Field name="name" label="Ad" type="text" placeholder="Adın" autoFocus />
        )}
        <Field
          name="email"
          label="E-posta"
          type="email"
          placeholder="ornek@studyo.com"
          autoFocus={mode === "login"}
        />
        <Field
          name="password"
          label="Şifre"
          type="password"
          placeholder={mode === "signup" ? "En az 6 karakter" : "••••••••"}
        />

        {error && (
          <div className="rounded-[12px] bg-[var(--color-red)]/8 px-3.5 py-2.5 text-[13.5px] text-[var(--color-red)]">
            {error}
          </div>
        )}

        <SubmitButton mode={mode} />
      </form>

      {mode === "login" && (
        <div className="mt-5 rounded-[12px] border border-[var(--color-line-2)] bg-[var(--color-fill)] px-4 py-3 text-[13px] text-[var(--color-ink-3)]">
          <span className="font-medium text-[var(--color-ink-2)]">Demo:</span>{" "}
          demo@postly.app / postly123
        </div>
      )}

      <p className="mt-6 text-center text-[14px] text-[var(--color-ink-4)]">
        {mode === "login" ? (
          <>
            Hesabın yok mu?{" "}
            <Link href="/kayit" className="font-medium text-[var(--color-accent)]">
              Kayıt ol
            </Link>
          </>
        ) : (
          <>
            Zaten üye misin?{" "}
            <Link href="/giris" className="font-medium text-[var(--color-accent)]">
              Giriş yap
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

function SubmitButton({ mode }: { mode: "login" | "signup" }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-[12px] bg-[var(--color-accent)] py-3 text-[15px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
    >
      {pending ? "Bir saniye…" : mode === "login" ? "Giriş yap" : "Hesap oluştur"}
    </button>
  );
}

function Field({
  name,
  label,
  type,
  placeholder,
  autoFocus,
}: {
  name: string;
  label: string;
  type: string;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13.5px] font-medium text-[var(--color-ink-2)]">
        {label}
      </span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        autoFocus={autoFocus}
        required
        className="w-full rounded-[12px] border border-[var(--color-line)] bg-white px-3.5 py-2.5 text-[15px] text-[var(--color-ink)] outline-none transition-colors placeholder:text-[var(--color-ink-4)] focus:border-[var(--color-accent)]"
      />
    </label>
  );
}
