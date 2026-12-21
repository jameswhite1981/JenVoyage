import { listVouchers, createVoucher } from "../../../../lib/storage.js";
import { generateVoucherCode } from "../../../../lib/voucher.js";
import { sendVoucherEmail } from "../../../../lib/email.js";

export async function GET() {
  const vouchers = await listVouchers();
  return Response.json(vouchers);
}

// Manual/goodwill issue — marked paid immediately, no Stripe session, since
// it's Jen giving a voucher away rather than someone buying one.
export async function POST(request) {
  const { amountGBP, purchaserName, purchaserEmail, recipientName, message, validityMonths } = await request.json().catch(() => ({}));

  const amount = Number.parseInt(amountGBP, 10);
  if (!Number.isInteger(amount) || amount <= 0) {
    return Response.json({ error: "Please enter a valid amount." }, { status: 400 });
  }
  if (!purchaserName?.trim() || !purchaserEmail?.trim()) {
    return Response.json({ error: "Please fill in a name and email." }, { status: 400 });
  }

  const expiresAt = new Date();
  expiresAt.setMonth(expiresAt.getMonth() + (Number.parseInt(validityMonths, 10) || 24));

  const voucher = await createVoucher({
    code: generateVoucherCode(),
    amount_gbp: amount,
    purchaser_name: purchaserName.trim(),
    purchaser_email: purchaserEmail.trim(),
    recipient_name: recipientName?.trim() || null,
    message: message?.trim() || null,
    paid_at: new Date().toISOString(),
    expires_at: expiresAt.toISOString(),
  });

  await sendVoucherEmail(
    voucher.purchaser_email,
    voucher.purchaser_name,
    voucher.code,
    voucher.amount_gbp,
    voucher.recipient_name,
    voucher.message,
    voucher.expires_at
  );

  return Response.json(voucher);
}
