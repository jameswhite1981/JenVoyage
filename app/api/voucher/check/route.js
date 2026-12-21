import { getVoucherByCode } from "../../../../lib/storage.js";
import { normalizeVoucherCode } from "../../../../lib/voucher.js";
import { isRateLimited, clientIp } from "../../../../lib/rateLimit.js";

export async function POST(request) {
  if (isRateLimited(`voucher-check:${clientIp(request)}`, 20, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many attempts. Please try again shortly." }, { status: 429 });
  }

  const { code } = await request.json().catch(() => ({}));
  const normalized = normalizeVoucherCode(code);
  if (!normalized) return Response.json({ error: "Please enter a voucher code." }, { status: 400 });

  const voucher = await getVoucherByCode(normalized);
  if (!voucher) return Response.json({ error: "That voucher code wasn't found." }, { status: 404 });
  if (!voucher.paid_at) return Response.json({ error: "That voucher hasn't completed payment yet." }, { status: 400 });
  if (voucher.redeemed_at) return Response.json({ error: "That voucher has already been used." }, { status: 400 });
  if (new Date(voucher.expires_at) < new Date()) return Response.json({ error: "That voucher has expired." }, { status: 400 });

  return Response.json({ ok: true, amountGBP: voucher.amount_gbp });
}
