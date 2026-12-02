"use client";

import Image from "next/image";
import { useState } from "react";

import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { useDictionary, useHref } from "@/lib/i18n/useLocale";
import { SUPPORT } from "@/lib/support";

import { CoffeeIcon } from "./CoffeeIcon";

/** One value with a "Sao chép" button (account number, name). */
function CopyRow({ label, value }: { label: string; value: string }) {
  const t = useDictionary().support;
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-ink-50 px-3 py-2">
      <div className="min-w-0">
        <p className="text-xs text-ink-500">{label}</p>
        <p className="break-all font-semibold text-ink-900">{value}</p>
      </div>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(value).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          });
        }}
        className="shrink-0 whitespace-nowrap rounded-lg border border-ink-900/10 bg-surface px-3 py-1.5 text-xs font-medium text-ink-700 hover:bg-ink-50"
      >
        {copied ? t.copied : t.copy}
      </button>
    </div>
  );
}

/** The QR picture on a white tile, so it scans in dark mode too. */
function Qr({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="mx-auto w-full max-w-[17rem] overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-ink-900/10">
      <Image src={src} alt={alt} width={514} height={556} unoptimized className="h-auto w-full" />
    </div>
  );
}

/** "Mời mình ly cà phê" (/support and /en/support): QR to tip the maker. Static, nothing sent. */
export function SupportPage() {
  const dict = useDictionary();
  const t = dict.support;
  const href = useHref();
  const { momo, bank, international } = SUPPORT;

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container-page max-w-4xl">
            <div className="text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-ink">
                <CoffeeIcon size={28} aria-hidden />
              </span>
              <h1 className="mt-4 text-balance text-3xl font-bold text-ink-900 sm:text-4xl">{t.title}</h1>
              <p className="mx-auto mt-4 max-w-2xl text-balance text-lg text-ink-700">{t.subtitle}</p>
            </div>

            <div className={`mt-10 grid gap-6 ${momo && bank ? "md:grid-cols-2" : "mx-auto max-w-md"}`}>
              {bank && (
                <div className="card flex flex-col gap-4">
                  <h2 className="text-center text-xl font-semibold text-ink-900">{t.bankTitle}</h2>
                  <p className="text-center text-sm text-ink-500">{t.bankHint}</p>
                  <Qr src={bank.qr} alt={t.bankQrAlt} />
                  <div className="space-y-2">
                    <CopyRow label={t.bankName} value={bank.bank} />
                    <CopyRow label={t.account} value={bank.account} />
                    <CopyRow label={t.holder} value={bank.holder} />
                  </div>
                </div>
              )}
              {momo && (
                <div className="card flex flex-col gap-4">
                  <h2 className="text-center text-xl font-semibold text-ink-900">{t.momoTitle}</h2>
                  <p className="text-center text-sm text-ink-500">{t.momoHint}</p>
                  <Qr src={momo.qr} alt={t.momoQrAlt} />
                  <div className="space-y-2">
                    <CopyRow label={t.holder} value={momo.name} />
                    {momo.phone && <CopyRow label={t.phone} value={momo.phone} />}
                  </div>
                </div>
              )}
            </div>

            {international && (
              <div className="card mx-auto mt-6 max-w-md text-center">
                <h2 className="text-lg font-semibold text-ink-900">{t.internationalTitle}</h2>
                <p className="mt-2 text-sm text-ink-500">{t.internationalHint}</p>
                <a
                  href={international.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary mt-4"
                >
                  {international.label}
                </a>
              </div>
            )}

            <div className="mx-auto mt-10 max-w-2xl space-y-2 text-center text-sm text-ink-500">
              <p>{t.note}</p>
              <p>
                {t.otherWays}{" "}
                <a href={href("/#maker")} className="whitespace-nowrap text-brand-ink underline">
                  {t.otherWaysLink}
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
