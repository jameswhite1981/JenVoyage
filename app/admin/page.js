import { listEnquiries } from "../../lib/storage.js";
import Link from "next/link";
import DeleteEnquiryButton from "./DeleteEnquiryButton.js";
import ResendEmailButton from "./ResendEmailButton.js";
import GetShareLinkButton from "./GetShareLinkButton.js";

// This dashboard shows live enquiry data behind auth middleware — it must
// never be statically prerendered/cached, or it would freeze on whatever
// data existed at build time.
export const dynamic = "force-dynamic";

const C = { sand:"#F2EDE4", stone:"#C8BFB0", ink:"#1C1A17", dusk:"#4A3F35", gold:"#B8962E", white:"#FDFBF8", mist:"#EAE4DA" };
const sans = { fontFamily:"system-ui,sans-serif" };

const STATUS_BADGE = {
  pending:          { text:"Pending",           bg:"#EAE4DA", color:"#4A3F35" },
  generating:       { text:"Generating",        bg:"#EAE4DA", color:"#4A3F35" },
  ai_ready:         { text:"Ready to review",   bg:"#B8962E", color:"#FDFBF8" },
  wants_to_proceed: { text:"Wants to proceed!", bg:"#2F6B3A", color:"#FDFBF8" },
  published:        { text:"Published",         bg:"#1C1A17", color:"#FDFBF8" },
};

const CONTACT_METHOD_LABEL = {
  call:     { icon:"📞", text:"Wants a call" },
  whatsapp: { icon:"💬", text:"Wants WhatsApp" },
  email:    { icon:"✉️", text:"Wants an email" },
};

function fmtDate(s) {
  return new Date(s).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" });
}

function EnquiryRow({ e }) {
  const badge = STATUS_BADGE[e.status] || STATUS_BADGE.pending;
  // Once published, the "customer wants contact" request has already been
  // acted on — don't keep flagging it as an open item.
  const contact = e.status !== "published" ? CONTACT_METHOD_LABEL[e.unsure_contact_method] : null;
  const contactDetail = e.unsure_contact_method === "email" ? e.email : (e.phone || e.email);
  const displayName = `${e.first_name} ${e.last_name || ""}`.trim();
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem", background:C.white, border:`1px solid ${contact ? C.gold : C.stone}`, padding:"1.1rem 1.5rem", transition:"border-color 0.15s" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"0.5rem" }}>
        <Link href={`/admin/enquiry/${e.id}`} style={{ flex:1, display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:"0.75rem", textDecoration:"none", color:C.ink, minWidth:0 }}>
          <div>
            <div style={{ fontSize:"1rem", fontWeight:400 }}>{displayName}</div>
            <div style={{ ...sans, fontSize:"0.75rem", color:C.stone }}>{e.email}</div>
          </div>
          <div style={{ ...sans, fontSize:"0.88rem", color:C.dusk }}>{e.destination_name}</div>
          <div style={{ ...sans, fontSize:"0.75rem", color:C.stone }}>{fmtDate(e.created_at)}</div>
          <span style={{ ...sans, fontSize:"0.65rem", fontWeight:500, letterSpacing:"0.12em", textTransform:"uppercase", background:badge.bg, color:badge.color, padding:"0.3rem 0.7rem" }}>{badge.text}</span>
          {e.paid_at && (
            <span style={{ ...sans, fontSize:"0.65rem", fontWeight:500, letterSpacing:"0.12em", textTransform:"uppercase", background:"#2F6B3A", color:"#FDFBF8", padding:"0.3rem 0.7rem" }}>
              Paid £{(e.amount_paid / 100).toFixed(2)}
            </span>
          )}
        </Link>
        {e.status === "published" && (
          <ResendEmailButton email={e.email} firstName={e.first_name} destinationName={e.destination_name} enquiryId={e.id} personalMessage={e.personal_message} />
        )}
        {e.status === "published" && (
          <GetShareLinkButton email={e.email} enquiryId={e.id} />
        )}
        <DeleteEnquiryButton id={e.id} name={displayName} />
      </div>
      {contact && (
        <div style={{ ...sans, fontSize:"0.78rem", color:"#8a6416", background:"#fdf3e3", border:"1px solid #e8d3a0", padding:"0.5rem 0.85rem", display:"flex", alignItems:"center", gap:"0.5rem" }}>
          <span>{contact.icon} {contact.text}:</span>
          <strong>{contactDetail}</strong>
        </div>
      )}
    </div>
  );
}

export default async function AdminDashboard() {
  const enquiries = await listEnquiries();

  const counts = { pending:0, generating:0, ai_ready:0, wants_to_proceed:0, published:0 };
  let wantsContact = 0;
  enquiries?.forEach(e => {
    if (counts[e.status] !== undefined) counts[e.status]++;
    if (e.unsure_contact_method && e.status !== "published") wantsContact++;
  });

  const activeEnquiries = enquiries?.filter(e => e.status !== "published") || [];
  const publishedEnquiries = enquiries?.filter(e => e.status === "published") || [];

  return (
    <div style={{ fontFamily:"Georgia,serif", background:C.sand, minHeight:"100vh", color:C.ink }}>
      <div style={{ maxWidth:1000, margin:"0 auto", padding:"3rem 1.5rem 5rem" }}>

        {/* Header */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingBottom:"1.5rem", borderBottom:`1px solid ${C.stone}`, marginBottom:"2.5rem" }}>
          <div>
            <div style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.3em", textTransform:"uppercase", color:C.gold }}>Jen Voyage</div>
            <div style={{ ...sans, fontSize:"0.65rem", letterSpacing:"0.2em", textTransform:"uppercase", color:C.stone }}>Admin</div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:"1.5rem" }}>
            <Link href="/admin/templates" style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:C.dusk, textDecoration:"none" }}>Templates</Link>
            <Link href="/admin/reviews" style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:C.dusk, textDecoration:"none" }}>Reviews</Link>
            <Link href="/admin/deal-checks" style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:C.dusk, textDecoration:"none" }}>Deal Check</Link>
            <Link href="/admin/vouchers" style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:C.dusk, textDecoration:"none" }}>Vouchers</Link>
            <form action="/api/admin/logout" method="POST">
              <button style={{ ...sans, background:"none", border:"none", fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:C.dusk, cursor:"pointer" }}>Sign out</button>
            </form>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:"1px", background:C.stone, border:`1px solid ${C.stone}`, marginBottom:"2.5rem" }}>
          {[["Pending",counts.pending],["Generating",counts.generating],["Awaiting review",counts.ai_ready],["Wants to proceed",counts.wants_to_proceed],["Wants contact",wantsContact],["Published",counts.published]].map(([lbl,n]) => (
            <div key={lbl} style={{ background:C.white, padding:"1.25rem", textAlign:"center" }}>
              <div style={{ fontSize:"2rem", fontWeight:300 }}>{n}</div>
              <div style={{ ...sans, fontSize:"0.65rem", letterSpacing:"0.1em", textTransform:"uppercase", color:C.dusk, marginTop:"0.25rem" }}>{lbl}</div>
            </div>
          ))}
        </div>

        {/* Active enquiries */}
        <h2 style={{ fontSize:"1.4rem", fontWeight:300, marginBottom:"1.25rem" }}>Active enquiries</h2>
        {!activeEnquiries.length && <p style={{ ...sans, color:C.dusk, marginBottom:"2.5rem" }}>No active enquiries.</p>}
        {!!activeEnquiries.length && (
          <div style={{ display:"flex", flexDirection:"column", gap:"0.75rem", marginBottom:"3rem" }}>
            {activeEnquiries.map(e => <EnquiryRow key={e.id} e={e} />)}
          </div>
        )}

        {/* Published */}
        <h2 style={{ fontSize:"1.4rem", fontWeight:300, marginBottom:"1.25rem" }}>Published</h2>
        {!publishedEnquiries.length && <p style={{ ...sans, color:C.dusk }}>No published itineraries yet.</p>}
        {!!publishedEnquiries.length && (
          <div style={{ display:"flex", flexDirection:"column", gap:"0.75rem" }}>
            {publishedEnquiries.map(e => <EnquiryRow key={e.id} e={e} />)}
          </div>
        )}
      </div>
    </div>
  );
}
