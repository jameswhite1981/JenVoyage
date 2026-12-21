import crypto from "node:crypto";

// Excludes visually ambiguous characters (0/O, 1/I/L) so a recipient typing
// the code back in by hand — likely from a printed/forwarded email rather
// than copy-pasting — isn't tripped up by a font that renders them alike.
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function randomSegment(length) {
  let out = "";
  for (let i = 0; i < length; i++) out += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
  return out;
}

// "JV-XXXX-XXXX" — short enough to type, long enough (32^8 combinations)
// that guessing a valid, unredeemed code isn't realistic.
export function generateVoucherCode() {
  return `JV-${randomSegment(4)}-${randomSegment(4)}`;
}

export function normalizeVoucherCode(raw) {
  return String(raw || "").trim().toUpperCase();
}
