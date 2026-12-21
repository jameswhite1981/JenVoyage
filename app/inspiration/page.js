import Link from "next/link";
import Image from "next/image";
import Footer from "../components/Footer";

const COLORS = {
  sand: "#F2EDE4", stone: "#C8BFB0", ink: "#1C1A17", dusk: "#4A3F35",
  gold: "#B8962E", mist: "#EAE4DA", white: "#FDFBF8",
};

const sans = { fontFamily: "system-ui,sans-serif" };

const CONTACT_MAILTO = "mailto:jenvoyageyourway@gmail.com?subject=Enquiry%20from%20Jen%20Voyage%20website";

export const metadata = {
  title: "Inspiration",
  description: "Browse real trip itineraries crafted by Jen Voyage — Japan, Thailand, Morocco and more — for ideas on what your own bespoke holiday could look like.",
  alternates: { canonical: "/inspiration" },
};

const TRIPS = [
  {
    flag: "🇯🇵",
    dest: "Japan",
    title: "Cherry Blossom & Ancient Temples",
    route: "Tokyo → Hakone → Kyoto → Nara → Osaka",
    nights: 12,
    videoUrl: "https://youtube.com/shorts/nWpOrseKEvg?feature=share",
    tags: ["Couples", "Culture", "Food & drink"],
    description: "Begin in the electric streets of Tokyo, retreat to Hakone for Fuji views and onsen, then slow down through the ancient capitals of Kyoto and Nara before finishing in the food capital of Osaka. Timed around late March, the cherry blossom transforms every park and temple garden into something extraordinary.",
  },
  {
    flag: "🇹🇭",
    dest: "Thailand",
    title: "Islands, Jungle & Old City",
    route: "Bangkok → Chiang Mai → Koh Lanta",
    nights: 10,
    videoUrl: "https://youtube.com/shorts/d4OgJFgQ8Ys",
    tags: ["Families", "First-timers", "Adventure"],
    description: "Three very different sides of Thailand in one trip. Bangkok for the temples, street food, and the chaos you'll love. Chiang Mai for cooking classes, elephant sanctuaries, and jungle trails. Then south to the quieter islands of the Andaman coast before the crowds find them.",
  },
  {
    flag: "🇲🇦",
    dest: "Morocco",
    title: "Sahara, Souks & High Atlas",
    route: "Marrakech → Fes → Merzouga → Ait Benhaddou",
    nights: 8,
    videoUrl: "https://youtube.com/shorts/4nX0GmlpgqM",
    tags: ["Solo travellers", "Culture", "Adventure"],
    description: "Four days is not enough for Morocco, eight barely is. This route covers the sensory overload of Marrakech's medina, the more authentic maze of Fes, an overnight in the Sahara dunes, and the dramatic kasbahs of the south. Allow time to simply sit in a café and watch the world move differently.",
  },
  {
    flag: "🇬🇧",
    dest: "Dorset",
    title: "Jurassic Coast & Purbeck Castles",
    route: "Lyme Regis → Weymouth → Lulworth Cove → Corfe Castle → Studland",
    nights: 5,
    tags: ["Families", "Coastal", "Weekend break"],
    description: "No passport, no long-haul flight, just the Jurassic Coast's fossil-hunting beaches, the chalk stack of Durdle Door, and Corfe Castle's ruins watching over the Purbeck Hills. A slower kind of trip: coastal path walks, cream teas, and evenings that don't need adjusting for time zones.",
  },
  {
    flag: "🇲🇹",
    dest: "Malta",
    title: "Valletta, Gozo & the Blue Lagoon",
    route: "Valletta → Mdina → Gozo → Comino",
    nights: 7,
    videoUrl: "https://youtu.be/OqNrZlJHpdc",
    tags: ["Family", "Beach", "Culture"],
    description: "Malta punches well above its size. A Baroque walled capital in Valletta, the silent honey-stone streets of Mdina, then a short ferry to Gozo for a slower pace and Comino for the Blue Lagoon's impossibly clear water. Compact enough that you're never far from the next swim stop, with flights under three hours from the UK.",
  },
  {
    flag: "🇱🇰",
    dest: "Sri Lanka",
    title: "Tea Hills & Wildlife Safari",
    route: "Colombo → Kandy → Ella → Yala → Galle",
    nights: 12,
    tags: ["Families", "Nature", "First-timers"],
    description: "Sri Lanka is one of the most manageable long-haul destinations, compact enough to cover properly in under two weeks. The route takes you up through the hill country by scenic train, across tea-terraced hillsides to Ella, then south to Yala for leopard safaris, finishing in the colonial fort city of Galle.",
  },
];

export default function InspirationPage() {
  return (
    <div style={{ fontFamily: "Georgia,serif", backgroundImage: `linear-gradient(rgba(242,237,228,0.88),rgba(242,237,228,0.88)),url('/map-bg.svg')`, backgroundSize: "cover", backgroundAttachment: "fixed", minHeight: "100vh", color: COLORS.ink }}>
      {/* Minimal nav */}
      <div className="jv-nav" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"1.5rem 2rem", borderBottom:`1px solid ${COLORS.stone}` }}>
        <Link href="/" style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:COLORS.dusk, textDecoration:"none" }}>← Home</Link>
        <div className="jv-nav-links" style={{ display:"flex", gap:"2rem" }}>
          <Link href="/inspiration" style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:COLORS.ink, textDecoration:"none", borderBottom:`1px solid ${COLORS.ink}`, paddingBottom:"1px" }}>Inspiration</Link>
          <Link href="/about" style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:COLORS.dusk, textDecoration:"none" }}>About</Link>
          <Link href="/reviews" style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:COLORS.dusk, textDecoration:"none" }}>Reviews</Link>
          <Link href="/faq" style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:COLORS.dusk, textDecoration:"none" }}>FAQ</Link>
          <Link href="/deal-check" style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:COLORS.dusk, textDecoration:"none" }}>Deal Check</Link>
          <Link href="/gift-voucher" style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:COLORS.dusk, textDecoration:"none" }}>Gift Voucher</Link>
          <a href={CONTACT_MAILTO} style={{ ...sans, fontSize:"0.75rem", letterSpacing:"0.1em", textTransform:"uppercase", color:COLORS.dusk, textDecoration:"none", border:`1px solid ${COLORS.stone}`, padding:"0.4rem 0.9rem" }}>Contact</a>
        </div>
      </div>

      {/* Header */}
      <div className="jv-page-header" style={{ maxWidth: 760, margin: "0 auto", padding: "1.25rem 1.5rem", borderBottom: `1px solid ${COLORS.stone}`, display:"flex", alignItems:"flex-start", gap:"2rem" }}>
        <div className="jv-header-logo" style={{ width:200, height:200, borderRadius:"50%", overflow:"hidden", position:"relative", background:COLORS.sand, flexShrink:0 }}>
          <Image src="/logo.jpg" alt="Jen Voyage" width={200} height={200} style={{ objectFit:"contain", mixBlendMode:"multiply" }} />
        </div>
        <div>
          <div style={{ ...sans, fontSize: "0.68rem", letterSpacing: "0.2em", textTransform: "uppercase", color: COLORS.gold, marginBottom: "1.25rem" }}>Inspiration</div>
          <h1 style={{ fontSize: "clamp(2.2rem,5vw,3.8rem)", fontWeight: 300, lineHeight: 1.1, marginBottom: "1rem", maxWidth: "18ch", color: "#1C3461" }}>
            Six trips worth dreaming about.
          </h1>
          <p style={{ ...sans, fontSize: "1rem", fontWeight: 300, color: COLORS.dusk, lineHeight: 1.8, maxWidth: "52ch", margin: 0 }}>
            These are examples of the kind of itineraries we build, each one crafted around a real brief. Your version would be shaped around your dates, your group, and what genuinely excites you.
          </p>
        </div>
      </div>

      {/* Trip cards */}
      <div style={{ maxWidth: 1060, margin: "0 auto", padding: "1.5rem 1.5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: "1.5rem" }}>
          {TRIPS.map((t, i) => (
            <div key={i} style={{ background: COLORS.white, border: `1px solid ${COLORS.stone}`, display: "flex", flexDirection: "column" }}>
              {/* Card header */}
              <div style={{ padding: "1.75rem 1.75rem 1rem", borderBottom: `1px solid ${COLORS.mist}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.75rem" }}>
                  <span style={{ fontSize: "1.5rem" }}>{t.flag}</span>
                  <span style={{ ...sans, fontSize: "0.68rem", letterSpacing: "0.15em", textTransform: "uppercase", color: COLORS.gold }}>{t.dest}</span>
                </div>
                <h2 style={{ fontSize: "1.2rem", fontWeight: 400, lineHeight: 1.25, margin: "0 0 0.5rem" }}>{t.title}</h2>
                <div style={{ ...sans, fontSize: "0.75rem", color: COLORS.dusk, fontStyle: "italic" }}>{t.route}</div>
              </div>

              {/* Card body */}
              <div style={{ padding: "1.25rem 1.75rem", flexGrow: 1 }}>
                <p style={{ ...sans, fontSize: "0.84rem", fontWeight: 300, color: COLORS.dusk, lineHeight: 1.8, margin: "0 0 1.25rem" }}>{t.description}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                  {t.tags.map((tag, j) => (
                    <span key={j} style={{ ...sans, fontSize: "0.7rem", letterSpacing: "0.06em", border: `1px solid ${COLORS.stone}`, color: COLORS.dusk, padding: "0.25rem 0.6rem" }}>{tag}</span>
                  ))}
                </div>
              </div>

              {/* Card footer */}
              <div style={{ padding: "1rem 1.75rem 1.5rem", borderTop: `1px solid ${COLORS.mist}`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }}>
                <div style={{ ...sans, fontSize: "0.72rem", color: COLORS.stone, letterSpacing: "0.06em" }}>{t.nights} nights</div>
                {t.videoUrl && (
                  <a href={t.videoUrl} target="_blank" rel="noopener noreferrer" style={{ ...sans, background: "none", border: `1.5px solid ${COLORS.stone}`, color: COLORS.dusk, fontSize: "0.72rem", fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", padding: "0.6rem 1rem", textDecoration: "none" }}>
                    ▶ Watch
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ background: COLORS.mist, borderTop: `1px solid ${COLORS.stone}`, padding: "4rem 1.5rem", textAlign: "center" }}>
        <div style={{ maxWidth: 540, margin: "0 auto" }}>
          <h3 style={{ fontSize: "clamp(1.4rem,3vw,2rem)", fontWeight: 300, lineHeight: 1.2, marginBottom: "1rem" }}>
            Don't see what you have in mind?
          </h3>
          <p style={{ ...sans, fontSize: "0.9rem", fontWeight: 300, color: COLORS.dusk, lineHeight: 1.7, marginBottom: "2rem" }}>
            These are just examples. We build every itinerary from scratch: tell us your destination and we'll start from there.
          </p>
          <Link href="/" style={{ fontFamily: "system-ui,sans-serif", background: COLORS.ink, color: COLORS.white, fontSize: "0.82rem", fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", padding: "0.95rem 2.25rem", textDecoration: "none", display: "inline-block" }}>
            Begin Planning
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
