import type { Metadata } from "next";

import { SupportPage } from "@/components/support/SupportPage";
import { getDictionary } from "@/lib/i18n";
import { alternates } from "@/lib/i18n/metadata";

const t = getDictionary("vi").support;

export const metadata: Metadata = {
  title: t.metaTitle,
  description: t.metaDescription,
  alternates: alternates("vi", "/support"),
};

export default function Page() {
  return <SupportPage />;
}
