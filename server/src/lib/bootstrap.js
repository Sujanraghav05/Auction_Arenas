import bcrypt from "bcryptjs";
import prisma from "../db.js";

export async function seedAdmin() {
  const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || "");
  if (await prisma.user.findFirst({ where: { role: "ADMIN" }, select: { id: true } })) return;
  if (!email && !password) return;
  if (!email || !password) {
    throw new Error("Set both ADMIN_EMAIL and ADMIN_PASSWORD to seed the initial admin account");
  }
  if (!email.includes("@") || password.length < 16) {
    throw new Error("ADMIN_EMAIL must be valid and ADMIN_PASSWORD must be at least 16 characters");
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error("Cannot seed the admin account: ADMIN_EMAIL already belongs to a non-admin user");
  }

  await prisma.user.create({
    data: {
      email,
      password: await bcrypt.hash(password, 12),
      name: String(process.env.ADMIN_NAME || "").trim() || "Auction Arena Admin",
      role: "ADMIN",
    },
  });
  console.log(`Seeded initial admin account for ${email}`);
}

// The five sponsors printed on the KPL poster. Their logos ship with the website
// (client/public/sponsors). They are added only when SEED_DEFAULT_SPONSORS=kpl is set on the server,
// so other events start with an empty list. After the first start, only the admin changes it.
const DEFAULT_SPONSORS = [
  { name: "Star Sports", logoUrl: "/sponsors/star-sports.png" },
  { name: "Dream11", logoUrl: "/sponsors/dream11.png" },
  { name: "Naturals", logoUrl: "/sponsors/naturals.png" },
  { name: "Apollo Hospitals", logoUrl: "/sponsors/apollo.png" },
  { name: "RKG Group", logoUrl: "/sponsors/rkg-group.png" },
];

export async function seedDefaultSponsors() {
  if (String(process.env.SEED_DEFAULT_SPONSORS || "").trim().toLowerCase() !== "kpl") return;
  const done = await prisma.setting.findUnique({ where: { key: "sponsorsSeeded" } });
  if (done) return; // seeded once; if the admin later removes them, they stay removed
  if ((await prisma.sponsor.count()) === 0) {
    await prisma.sponsor.createMany({ data: DEFAULT_SPONSORS.map((s, position) => ({ ...s, position })) });
  }
  await prisma.setting.upsert({
    where: { key: "sponsorsSeeded" },
    update: { value: "1" },
    create: { key: "sponsorsSeeded", value: "1" },
  });
}

// If the server restarted while a player was on the block, that live bidding is gone.
// Put the player back in the pool so the admin can simply start them again.
export async function recoverInterruptedAuction() {
  await prisma.auctionResult.updateMany({ where: { status: "IN_AUCTION" }, data: { status: "UNSOLD_POOL" } });
  await prisma.player.updateMany({ where: { status: "IN_AUCTION" }, data: { status: "UNSOLD_POOL" } });
}

export async function readSetting(key) {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? null;
}

export async function writeSetting(key, value) {
  await prisma.setting.upsert({ where: { key }, update: { value: String(value) }, create: { key, value: String(value) } });
}
