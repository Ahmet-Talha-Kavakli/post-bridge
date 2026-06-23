"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  createSession,
  destroySession,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";

export async function signUp(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name || !email || password.length < 6) {
    return { error: "Ad, e-posta ve en az 6 karakterlik şifre gerekli." };
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "Bu e-posta zaten kayıtlı." };

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hashPassword(password),
      // yeni kullanıcıya boş bir marka aç
      brands: { create: { name: `${name} Stüdyo` } },
    },
  });
  await createSession(user.id);
  redirect("/dashboard/onboarding");
}

export async function logIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "E-posta veya şifre hatalı." };
  }
  await createSession(user.id);
  redirect(user.onboarded ? "/dashboard" : "/dashboard/onboarding");
}

export async function logOut() {
  await destroySession();
  redirect("/giris");
}
