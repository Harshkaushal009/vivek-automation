export function formatINR(amount: number) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function generateOrderNumber() {
  const part = Math.random().toString(36).slice(2, 6).toUpperCase();
  const ts = Date.now().toString().slice(-4);
  return `VA-${ts}${part}`;
}

export function buildUpiUri(params: {
  upiId: string;
  payeeName: string;
  amount: number;
  orderNumber: string;
}) {
  const q = new URLSearchParams({
    pa: params.upiId,
    pn: params.payeeName,
    am: String(Math.max(1, Math.round(params.amount))),
    cu: "INR",
    tn: `Order ${params.orderNumber}`,
  });
  return `upi://pay?${q.toString()}`;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function buildWhatsAppLink(phone: string, message: string) {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
