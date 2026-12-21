"use client";
import { useEffect, useState } from "react";

const COLORS = {
  sand: "#F2EDE4", stone: "#C8BFB0", ink: "#1C1A17", dusk: "#4A3F35",
  gold: "#B8962E", mist: "#EAE4DA", white: "#FDFBF8",
};
const sans = { fontFamily: "system-ui,sans-serif" };
const inp = { width:"100%", background:COLORS.white, border:`1.5px solid ${COLORS.stone}`, color:COLORS.ink, fontFamily:"system-ui", fontSize:"0.88rem", padding:"0.65rem 0.85rem", outline:"none", boxSizing:"border-box" };
const lbl = { ...sans, display:"block", fontSize:"0.68rem", fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:COLORS.dusk, marginBottom:"0.4rem" };

const PRESETS = [25, 70, 120];

export default function GiftVoucherForm() {
  const [amount, setAmount] = useState(70);
  const [customAmount, setCustomAmount] = useState("");
  const [purchaserName, setPurchaserName] = useState("");
  const [purchaserEmail, setPurchaserEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment") === "cancelled") setCancelled(true);
    if (params.get("payment")) window.history.replaceState({}, "", "/gift-voucher");
  }, []);

  const selectedAmount = customAmount ? Number.parseInt(customAmount, 10) : amount;

  const submit = async (e) => {
    e.preventDefault();
    if (!purchaserName.trim() || !purchaserEmail.trim()) {
      setError("Please fill in your name and email.");
      return;
    }
    if (!Number.isInteger(selectedAmount) || selectedAmount < 10 || selectedAmount > 500) {
      setError("Please choose an amount between £10 and £500.");
      return;
    }
    setSubmitting(true); setError("");
    try {
      const res = await fetch("/api/gift-voucher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountGBP: selectedAmount,
          purchaserName, purchaserEmail, recipientName, message,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
    } catch (e) { setError(e.message); }
    setSubmitting(false);
  };

  return (
    <form onSubmit={submit} style={{ maxWidth:560, margin:"0 auto" }}>
      {cancelled && (
        <p style={{ ...sans, fontSize:"0.82rem", color:COLORS.dusk, background:COLORS.sand, border:`1px solid ${COLORS.stone}`, padding:"0.85rem 1rem", marginBottom:"1.25rem" }}>
          Payment was cancelled — no voucher was created. Feel free to try again below.
        </p>
      )}
      <div style={{ marginBottom:"1.25rem" }}>
        <label style={lbl}>Voucher amount</label>
        <div style={{ display:"flex", gap:"0.75rem", flexWrap:"wrap", marginBottom:"0.75rem" }}>
          {PRESETS.map(p => (
            <button
              key={p}
              type="button"
              onClick={() => { setAmount(p); setCustomAmount(""); }}
              style={{
                ...sans, fontSize:"0.85rem", padding:"0.65rem 1.25rem", cursor:"pointer",
                border:`1.5px solid ${!customAmount && amount===p ? COLORS.ink : COLORS.stone}`,
                background: !customAmount && amount===p ? COLORS.ink : COLORS.white,
                color: !customAmount && amount===p ? COLORS.white : COLORS.ink,
              }}
            >
              £{p}
            </button>
          ))}
        </div>
        <input
          type="number" min="10" max="500" style={inp}
          value={customAmount}
          onChange={e=>setCustomAmount(e.target.value)}
          placeholder="Or enter a custom amount (£10–£500)"
        />
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem", marginBottom:"1rem" }}>
        <div>
          <label style={lbl}>Your name</label>
          <input style={inp} value={purchaserName} onChange={e=>setPurchaserName(e.target.value)} placeholder="e.g. Sophie" />
        </div>
        <div>
          <label style={lbl}>Your email</label>
          <input type="email" style={inp} value={purchaserEmail} onChange={e=>setPurchaserEmail(e.target.value)} placeholder="you@example.com" />
        </div>
      </div>
      <div style={{ marginBottom:"1rem" }}>
        <label style={lbl}>Who&apos;s it for? (optional)</label>
        <input style={inp} value={recipientName} onChange={e=>setRecipientName(e.target.value)} placeholder="e.g. Mum & Dad" />
      </div>
      <div style={{ marginBottom:"1.25rem" }}>
        <label style={lbl}>A gift message (optional)</label>
        <textarea
          style={{ ...inp, minHeight:100, resize:"vertical" }}
          value={message}
          onChange={e=>setMessage(e.target.value)}
          placeholder="Add a personal note — it'll be included in the voucher email."
        />
      </div>
      <p style={{ ...sans, fontSize:"0.78rem", color:COLORS.dusk, lineHeight:1.7, marginBottom:"1.25rem" }}>
        We&apos;ll email the voucher code to you to forward on — it&apos;s valid for 24 months and can be used against any of our planning packages. If the package costs more, the rest is paid as normal; vouchers have no cash value and are valid for one trip only.
      </p>
      {error && <p style={{ ...sans, fontSize:"0.8rem", color:"#9B3A2A", marginBottom:"1rem" }}>{error}</p>}
      <button type="submit" disabled={submitting} style={{ ...sans, background:COLORS.ink, color:COLORS.white, border:"none", fontSize:"0.82rem", fontWeight:500, letterSpacing:"0.12em", textTransform:"uppercase", padding:"0.95rem 2.25rem", cursor:"pointer" }}>
        {submitting ? "One moment…" : `Buy voucher — £${Number.isInteger(selectedAmount) ? selectedAmount : ""}`}
      </button>
    </form>
  );
}
