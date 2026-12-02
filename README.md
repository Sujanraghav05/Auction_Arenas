# AuctionArena

A white-label live player auction website. One codebase, any event: set the name and logo, import
the players, add the teams, and run the auction. Built with React + Tailwind (website),
Node + Express + Socket.IO (server) and PostgreSQL on Neon (database).

## What it does

- **Live auction, no timer.** The admin puts a player on the block; team captains bid from their phones
  (one tap). The admin presses **End Auction**: the player goes to the highest bidder, or becomes *unsold* if nobody bid.
  The admin can also bid for a team and undo a mistaken bid.
- **Points rules.** Every team has a total (default 50,000). The captain and the icon player are fixed and cost a set
  amount together (default 20,000), the rest is spent in the auction. A team can never bid so much that it cannot
  afford its remaining squad slots (500 points kept for each). All numbers are editable per team.
- **Captain and icon from the player pool.** Import everyone first, then pick each team's captain and icon from the
  pool. Those players are taken out of the auction and the public player list.
- **Public points table** (`/points`): points used, players bought, points left and players pending for every team,
  updating by itself after every sale.
- **Player profile cards** and **auction rate history** across seasons. Only name, photo, category, proficiency and base price.
- **Import from a Google Form spreadsheet** (CSV), with column matching and a preview.
- **Sponsors page.** Everyone sees it, only the admin can add, edit or remove sponsors.
- **Seasons**, with rename and a reset for practice runs.
- **Accounts.** Email + password, or "Continue with Google" (only shown when you set it up). Logins never expire;
  roles are checked on the server every time, so changes apply immediately.

## Look and name (one setting)

The website reads `VITE_BRAND` when it is built:

| `VITE_BRAND` | Result |
|---|---|
| empty | neutral **AuctionArena** look, no logo |
| `kpl` | **Kodambakkam Premier League**: KPL logo, tagline "Drugs Free Society" |

The season name on the home page always comes from the active season (Admin → Seasons).
To add another event, copy `client/src/brands/arena.js`, edit it, and register it in `client/src/config.js`.
The KPL poster sponsors are added to an **empty** database only when the server has `SEED_DEFAULT_SPONSORS=kpl`.

## Update your deployed site

1. Copy the files from this zip over your project folder. **Keep your own `.env` and `.env.local`** (they are not in this zip).
2. **If this site is for KPL:** in Cloudflare Pages → Settings → Environment variables, add `VITE_BRAND` = `kpl`.
   Without it the site shows the neutral AuctionArena look.
3. `git add .` → `git commit -m "AuctionArena with KPL features"` → `git push`.
4. Render rebuilds the server. Its build runs `prisma db push`, which only **adds** tables and columns (nothing is deleted).
5. Cloudflare Pages rebuilds the website. Refresh the site, then check `https://<your-render-url>/health` says `ok`.

Old logins keep working until their 7-day expiry; after that, everyone logs in once and gets a never-expiring login.

## Running an auction

1. **Admin → Seasons**: create the season and **Make active**.
2. **Player pool**: **Import from Google Form (CSV)** (below) or add players one by one.
3. **Teams**: add each team and pick its **captain** and **icon** from the pool.
4. Captains register on the site. **Users** tab: set them to *Team captain* and choose their team.
5. **Live auction** tab: pick a player → **Start this player** → bids → **End Auction**.
6. After a practice run: **Seasons → Reset this season's auction**.

### Google Form → players

1. In the Form: **Responses → Link to Sheets**. In the sheet: **File → Download → CSV**.
2. Admin → Player pool → **Import from Google Form (CSV)**. Check the matched columns and the preview, then Import.
   Running it twice is safe (existing names are skipped).
3. **Photos:** Google Forms keeps uploaded photos in the form owner's Google Drive. To show them, open that Drive folder
   → Share → *Anyone with the link: Viewer*. Drive links can be slow or stop working, so for photos that matter use
   **Edit → choose photo**, which stores the photo in your own database.

### Google sign-in (optional)

Skip it unless you want it. To enable it: Google Cloud Console → APIs & Services → Credentials → *Create OAuth client ID*
(Web application) → add `https://<your-render-url>/api/auth/google/callback` as an Authorized redirect URI → on Render set
`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_CALLBACK_URL` (the same callback URL). The button then appears on the login page.

## Run it on your computer

```
npm install --prefix server
npm install --prefix client
cd server && npm run prisma:push
cd .. && npm run dev        # server on :4000 and website on :5173
```

Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env.local`, then fill them in.

For the first admin account, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env` (use a password of at least 16 characters). On startup, the server creates that account only if the database has no admin yet. It will not change an existing admin or promote an existing non-admin account. Keep these values private and remove `ADMIN_PASSWORD` after the account is created.

## Security

- Never commit `.env` or `.env.local` (they hold your database password and keys). Both are in `.gitignore`.
- Keep real keys out of `.env.example` files: they are committed to GitHub. If a key was ever pasted into a
  committed file, a chat or an email, create a new one and delete the old one.
- Changing `JWT_SECRET` logs everybody out (use it if a login token is ever leaked).
