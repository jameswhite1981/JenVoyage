import { getEnquiry, updateEnquiry, getVoucherByCode, redeemVoucher } from "../../../../../lib/storage.js";
import { getStripe } from "../../../../../lib/stripe.js";
import { pickPricingTier } from "../../../../../lib/pricing.js";
import { normalizeVoucherCode } from "../../../../../lib/voucher.js";

function randomLetters(n) {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  let out = "";
  for (let i = 0; i < n; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

async function validateVoucher(rawCode) {
  const code = normalizeVoucherCode(rawCode);
  if (!code) return { voucher: null };

  const voucher = await getVoucherByCode(code);
  if (!voucher) return { error: "That voucher code wasn't found." };
  if (!voucher.paid_at) return { error: "That voucher hasn't completed payment yet." };
  if (voucher.redeemed_at) return { error: "That voucher has already been used." };
  if (new Date(voucher.expires_at) < new Date()) return { error: "That voucher has expired." };

  return { voucher };
}

export async function POST(request, { params }) {
  const { id } = await params;
  const { cancellationChoice, voucherCode } = await request.json().catch(() => ({}));
  if (!["waive_48h", "wait_14_days"].includes(cancellationChoice)) {
    return Response.json({ error: "Please choose a cancellation option." }, { status: 400 });
  }

  const enquiry = await getEnquiry(id);
  if (!enquiry) return Response.json({ error: "Not found" }, { status: 404 });

  const { voucher, error: voucherError } = await validateVoucher(voucherCode);
  if (voucherError) return Response.json({ error: voucherError }, { status: 400 });

  await updateEnquiry(id, {
    status: "wants_to_proceed",
    proceed_requested_at: new Date().toISOString(),
    cancellation_choice: cancellationChoice,
    cancellation_consent_at: new Date().toISOString(),
  });

  const tier = pickPricingTier(enquiry.brief);
  const base = process.env.NEXT_PUBLIC_BASE_URL;

  // Fully covered by the voucher — no Stripe session needed at all.
  if (voucher && voucher.amount_gbp >= tier.amountGBP) {
    try {
      await updateEnquiry(id, {
        paid_at: new Date().toISOString(),
        amount_paid: tier.amountGBP * 100, // pence, for consistency with Stripe-paid records
        voucher_id: voucher.id,
      });
      const redeemed = await redeemVoucher(voucher.id, id);
      if (!redeemed) {
        // Lost a race with another redemption attempt — undo the enquiry update and fall through to Stripe.
        await updateEnquiry(id, { paid_at: null, amount_paid: null, voucher_id: null });
        return Response.json({ error: "That voucher has just been used elsewhere. Please try again without it." }, { status: 409 });
      }
      return Response.json({ ok: true, fullyCoveredByVoucher: true });
    } catch (err) {
      console.error("[voucher] failed to redeem voucher fully covering enquiry", id, "—", err?.message || err);
      return Response.json({ error: "Could not apply the voucher. Please try again." }, { status: 500 });
    }
  }

  const remainingGBP = voucher ? tier.amountGBP - voucher.amount_gbp : tier.amountGBP;

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      line_items: [{
        price_data: {
          currency: "gbp",
          unit_amount: remainingGBP * 100,
          product_data: {
            name: voucher ? `${tier.name} (after £${voucher.amount_gbp} gift voucher)` : tier.name,
            description: `${enquiry.destination_name} itinerary — Jen Voyage`,
          },
        },
        quantity: 1,
      }],
      customer_email: enquiry.email,
      metadata: { enquiry_id: id, tier: tier.key, ...(voucher ? { voucher_id: voucher.id } : {}) },
      success_url: `${base}/?payment=success`,
      cancel_url: `${base}/?payment=cancelled`,
      integration_identifier: `jenvoyage-checkout-${randomLetters(8)}`,
    });

    return Response.json({ ok: true, url: session.url });
  } catch (err) {
    console.error("[stripe] failed to create checkout session for", id, "—", err?.message || err);
    return Response.json({ error: "Could not start payment." }, { status: 500 });
  }
}
