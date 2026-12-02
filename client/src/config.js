import arena from "./brands/arena.js";
import kpl from "./brands/kpl.js";

// One codebase, many events. The website picks its name, tagline and logo from VITE_BRAND
// (set it in Cloudflare Pages / client/.env). Leave it empty for the neutral AuctionArena look.
// To add another event: copy src/brands/arena.js, edit it, and register it below.
const BRANDS = { arena, kpl };

export function pickBrand(name) {
  return BRANDS[String(name || "").trim().toLowerCase()] || arena;
}

export const LEAGUE = pickBrand(import.meta.env?.VITE_BRAND);

// The season name shown on the home page comes from the active season (Admin -> Seasons).

// Auction prices are in points. To show rupees instead, set PRICE_UNIT to "₹" and PRICE_UNIT_BEFORE to true.
export const PRICE_UNIT = "pts";
export const PRICE_UNIT_BEFORE = false;

export const CATEGORIES = ["Batsman", "Bowler", "All Rounder", "Wicketkeeper"];
export const PROFICIENCIES = ["Right Hand", "Left Hand"];
export const DEFAULT_BASE_PRICE = 500;
