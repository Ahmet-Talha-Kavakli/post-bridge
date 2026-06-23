import { NextResponse } from "next/server";
import { z } from "zod";

const ContactSchema = z.object({
  ad: z.string().trim().min(1, "Ad gerekli").max(120),
  email: z.string().trim().email("Geçerli bir e-posta gir").max(200),
  konu: z.string().trim().max(120).optional().default("Genel soru"),
  mesaj: z.string().trim().min(1, "Mesaj gerekli").max(5000),
});

export async function POST(req: Request) {
  let data: unknown;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz istek." },
      { status: 400 },
    );
  }

  const parsed = ContactSchema.safeParse(data);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Geçersiz form." },
      { status: 422 },
    );
  }

  const { ad, email, konu, mesaj } = parsed.data;

  // No email backend is wired yet — record the lead in the server logs so it
  // isn't silently dropped. Replace with a real mailer/CRM when available.
  console.log("[contact] yeni mesaj", {
    ad,
    email,
    konu,
    mesaj: mesaj.slice(0, 500),
    at: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}
