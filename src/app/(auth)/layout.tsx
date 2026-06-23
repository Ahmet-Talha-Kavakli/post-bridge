export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* sol: form */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-sm">{children}</div>
      </div>
      {/* sağ: marka paneli */}
      <div className="relative hidden overflow-hidden bg-[var(--color-ink)] lg:block">
        <div
          className="absolute inset-0 opacity-90"
          style={{
            background:
              "radial-gradient(120% 120% at 80% 0%, #1d1d1f 0%, #000 60%)",
          }}
        />
        <div className="relative flex h-full flex-col justify-between p-14 text-white">
          <div className="text-[19px] font-semibold tracking-tight">Postly</div>
          <div>
            <p className="h-display text-[34px] leading-[1.15]">
              Tüm sosyal medyan,
              <br />
              tek akışta.
            </p>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-white/60">
              İçeriği bir kez hazırla, dokuz platforma yayınla. Planla, üret,
              ölç — hepsi aynı sade panelde.
            </p>
          </div>
          <div className="text-[13px] text-white/40">
            2.400+ yaratıcı ve ajans Postly ile yönetiyor.
          </div>
        </div>
      </div>
    </div>
  );
}
