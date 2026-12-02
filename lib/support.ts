/**
 * "Mời mình ly cà phê" (/support): ways to send the owner a small tip.
 * Static only: QR pictures in public/support/, nothing is fetched or sent.
 * A method left null is not shown. Novian gives the real QR / account; never invent one.
 */
export type SupportInfo = {
  /** MoMo: QR picture (from the MoMo app → "Nhận tiền" → save QR) and the name shown under it. */
  momo: { qr: string; name: string; phone?: string } | null;
  /** Bank transfer: VietQR picture from the bank app + the account details to copy. */
  bank: { qr: string; bank: string; account: string; holder: string } | null;
  /** International: a PayPal.Me or Buy Me a Coffee link. */
  international: { label: string; url: string } | null;
};

// TODO(Novian): replace the placeholder with the real QR + account before merging.
export const SUPPORT: SupportInfo = {
  momo: null,
  bank: {
    qr: "/support/qr-placeholder.svg",
    bank: "(chờ Novian gửi)",
    account: "0000000000",
    holder: "NGUYEN VAN KHANH NHAN",
  },
  international: null,
};
