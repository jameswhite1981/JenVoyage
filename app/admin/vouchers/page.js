"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const C = { sand:"#F2EDE4", stone:"#C8BFB0", ink:"#1C1A17", dusk:"#4A3F35", gold:"#B8962E", white:"#FDFBF8", mist:"#EAE4DA" };
const sans = { fontFamily:"system-ui,sans-serif" };
const inp = { ...sans, width:"100%", background:C.white, border:`1.5px solid ${C.stone}`, color:C.ink, fontSize:"0.85rem", padding:"0.55rem 0.75rem", outline:"none", boxSizing:"border-box" };
const lbl = { ...sans, display:"block", fontSize:"0.65rem", fontWeight:500, letterSpacing:"0.08em", textTransform:"uppercase", color:C.dusk, marginBottom:"0.3rem" };

function fmtDate(s) {
  return s ? new Date(s).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }) : "—";
}

function statusOf(v) {
  if (v.redeemed_at) return { label: "Redeemed", color: "#4A3F35" };
  if (!v.paid_at) return { label: "Unpaid", color: "#9B3A2A" };
  if (new Date(v.expires_at) < new Date()) return { label: "Expired", color: "#9B3A2A" };
  return { label: "Active", color: "#2F6B3A" };
}

function IssueForm({ onIssued }) {
  const [open, setOpen] = useState(false);
  const [amountGBP, setAmountGBP] = useState("25");
  const [purchaserName, setPurchaserName] = useState("");
  const [purchaserEmail, setPurchaserEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError("");
    try {
      const res = await fetch("/api/admin/vouchers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountGBP, purchaserName, purchaserEmail, recipientName, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setPurchaserName(""); setPurchaserEmail(""); setRecipientName(""); setMessage("");
      setOpen(false);
      onIssued();
    } catch (e) { setError(e.message); }
    setSubmitting(false);
  };

  if (!open) {
    return (
      <button onClick={()=>setOpen(true)} style={{ ...sans, background:C.ink, color:C.white, border:"none", fontSize:"0.72rem", fontWeight:500, letterSpacing:"0.1em", textTransform:"uppercase", padding:"0.6rem 1.1rem", cursor:"pointer" }}>
        Issue manual voucher
      </button>
    );
  }

  return (
    <form onSubmit={submit} style={{ background:C.white, border:`1px solid ${C.stone}`, padding:"1.25rem 1.5rem", marginBottom:"2rem" }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0.9rem", marginBottom:"0.9rem" }}>
        <div>
          <label style={lbl}>Amount (£)</label>
          <input type="number" min="1" style={inp} value={amountGBP} onChange={e=>setAmountGBP(e.target.value)} />
        </div>
        <div>
          <label style={lbl}>Recipient&apos;s name</label>
          <input style={inp} value={purchaserName} onChange={e=>setPurchaserName(e.target.value)} />
        </div>
        <div>
          <label style={lbl}>Recipient&apos;s email</label>
          <input type="email" style={inp} value={purchaserEmail} onChange={e=>setPurchaserEmail(e.target.value)} />
        </div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 2fr", gap:"0.9rem", marginBottom:"0.9rem" }}>
        <div>
          <label style={lbl}>&quot;For&quot; name (optional)</label>
          <input style={inp} value={recipientName} onChange={e=>setRecipientName(e.target.value)} />
        </div>
        <div>
          <label style={lbl}>Message (optional)</label>
          <input style={inp} value={message} onChange={e=>setMessage(e.target.value)} />
        </div>
      </div>
      {error && <p style={{ ...sans, fontSize:"0.78rem", color:"#9B3A2A", marginBottom:"0.75rem" }}>{error}</p>}
      <div style={{ display:"flex", gap:"0.6rem" }}>
        <button type="submit" disabled={submitting} style={{ ...sans, background:C.ink, color:C.white, border:"none", fontSize:"0.72rem", fontWeight:500, letterSpacing:"0.1em", textTransform:"uppercase", padding:"0.55rem 1.1rem", cursor:"pointer" }}>
          {submitting ? "Issuing…" : "Issue & email"}
        </button>
        <button type="button" onClick={()=>setOpen(false)} style={{ ...sans, background:"none", border:`1px solid ${C.stone}`, color:C.dusk, fontSize:"0.72rem", fontWeight:500, letterSpacing:"0.1em", textTransform:"uppercase", padding:"0.55rem 1.1rem", cursor:"pointer" }}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function AdminVouchersPage() {
  const [vouchers, setVouchers] = useState(null);

  const load = () => fetch("/api/admin/vouchers").then(r => r.json()).then(setVouchers);
  useEffect(() => { load(); }, []);

  if (!vouchers) return <div style={{ fontFamily:"Georgia,serif", background:C.sand, minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", color:C.stone }}>Loading…</div>;

  return (
    <div style={{ fontFamily:"Georgia,serif", background:C.sand, minHeight:"100vh", color:C.ink }}>
      <div style={{ maxWidth:1000, margin:"0 auto", padding:"2.5rem 1.5rem 5rem" }}>
        <div style={{ paddingBottom:"1.5rem", borderBottom:`1px solid ${C.stone}`, marginBottom:"2rem" }}>
          <Link href="/admin" style={{ ...sans, fontSize:"0.72rem", letterSpacing:"0.1em", textTransform:"uppercase", color:C.dusk, textDecoration:"none" }}>← Dashboard</Link>
          <h1 style={{ fontSize:"1.6rem", fontWeight:300, margin:"0.4rem 0 0.2rem" }}>Gift Vouchers</h1>
          <div style={{ ...sans, fontSize:"0.78rem", color:C.stone }}>{vouchers.length} total</div>
        </div>

        <IssueForm onIssued={load} />

        {vouchers.length === 0 && <p style={{ ...sans, fontSize:"0.85rem", color:C.stone }}>No vouchers yet.</p>}

        {vouchers.map(v => {
          const status = statusOf(v);
          return (
            <div key={v.id} style={{ background:C.white, border:`1px solid ${C.stone}`, padding:"1rem 1.5rem", marginBottom:"0.75rem" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:"0.6rem" }}>
                <div>
                  <div style={{ display:"flex", alignItems:"center", gap:"0.6rem" }}>
                    <span style={{ fontFamily:"system-ui,sans-serif", fontWeight:600, fontSize:"0.95rem", letterSpacing:"0.04em" }}>{v.code}</span>
                    <span style={{ ...sans, fontSize:"0.62rem", fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", color:status.color }}>{status.label}</span>
                  </div>
                  <div style={{ ...sans, fontSize:"0.78rem", color:C.dusk, marginTop:"0.3rem" }}>
                    £{v.amount_gbp} · {v.purchaser_name} ({v.purchaser_email}){v.recipient_name ? ` · for ${v.recipient_name}` : ""}
                  </div>
                  <div style={{ ...sans, fontSize:"0.72rem", color:C.stone, marginTop:"0.2rem" }}>
                    Created {fmtDate(v.created_at)} · Expires {fmtDate(v.expires_at)}
                    {v.redeemed_at && ` · Redeemed ${fmtDate(v.redeemed_at)}`}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
