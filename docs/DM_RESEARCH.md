# DM tools — research and direction

Research only. Nothing here is scheduled; building any of it needs the user's go-ahead (D173, D277). Prices and limits come from search results in November 2026; some pages were old or blocked automated reads, so check them again before building.

## The idea (from the user)

A DM area in OmniDnD with:

- an easy view of every player's stats
- a monster and NPC library
- plot and event branches (only the planned parts; play stays free-form)
- a map editor with separate objects that can change during play (a burned bush disappears)
- ambient sound (adventure, epic, sea travel, jungle, ...)

## How the group plays (user's answers, 2026-11-28)

- **At the table, no paper map or minis.** The DM's computer shows the map on a TV. Players interact with that map from their phones.
- **375 px is not required for DM screens.** DM screens target laptop and tablet. The player view on a phone must still work at 375 px.
- **Cloud first, device second.** Store maps and tokens in the cloud; fall back to the device only if the cloud runs out. When a campaign ends, one button exports everything to the device and clears that campaign from the cloud.
- **Budget is always 0 USD.**

## 1. Existing tools (free or open source)

### Virtual tabletops (maps)

| Tool | Cost | Strengths | Weaknesses |
|---|---|---|---|
| Owlbear Rodeo 2.0 | Free: 200 MB, 2 rooms (an older post said 100 MB). Paid: 5–10 GB | Simple, browser-based, many extensions (fog, initiative) | No D&D rules. Small free storage |
| D&D Beyond Maps | Free since 2025-09-16 | Linked to D&D Beyond sheets | Own maps and tokens need the paid Master tier. Needs owned books. D&D Beyond now leads with 2024 rules |
| Fantasy Grounds | Free to play since 2025-11 | Full DM toolset, strong rules automation | Desktop app, heavy, steep learning. Book content still paid |
| Roll20 | Free: 100 MB, 20 MB per file | Most popular | Dynamic lighting is paid. Free tier is limited |
| Foundry VTT | 50 USD once, not open source | Most powerful, thousands of modules | Not free. Self-hosted |
| PlanarAlly | Free, MIT | Self-host, works offline, character vision | Needs your own server. Small community |
| MapTool | Free, open source | Very deep customisation | Java desktop app, dated UI |
| Dungeon Revealer | Free, open source | Fog for in-person play, separate DM and player views | Maps only. Self-hosted |
| Owlbear Legacy (1.0) | Source available, non-commercial only | Self-hostable | No longer maintained |

### Story, NPCs, wiki

- **Kanka:** free with unlimited campaigns. Source available but not fully open source. Small uploads on the free tier.
- **World Anvil free:** 2 worlds, content must be public.
- **LegendKeeper:** no free tier for creating projects; 9 USD per month.
- **Obsidian with TTRPG plugins** (Fantasy Statblocks, Initiative Tracker): free app, community plugins. Strong for notes and prep, but you assemble it yourself and it cannot see players' live stats.

### Combat and encounters

- **Improved Initiative** (MIT) and **Kobold+ Fight Club** (XP encounter builder). Both good, but separate from player sheets.

### Sound

- **Tabletop Audio:** free to listen, licensed CC BY-NC-ND 4.0. It cannot be bundled or remixed in the app.
- **Syrinscape:** 15 free sets; full library 10.99 USD per month.
- **Kenku FM** (GPL-3.0): plays audio into Discord.

### Map making

- **Watabou generators:** output images are free to use; the code is not open.
- **Dungeon Scrawl:** free; exports are limited in resolution.

### Gap in the market

Maps and VTTs are crowded, with good free options. No free tool is a DM cockpit that follows 2014 rules, sees players' live stats from their own sheets, and works offline and on phones. OmniDnD already holds that data.

## 2. Feasibility

### Storage sizes (estimates)

| Item | Size |
|---|---|
| Map 30×40 squares at 70 px per square (2100×2800), WebP | about 1–2 MB |
| Token 256 px, WebP | 10–30 KB each; 300 tokens about 3–9 MB |
| Map state (300 objects as JSON) | about 60 KB |
| Typical campaign (20 maps, tokens, handouts) | about 45 MB; heavy use about 150 MB |
| Ambient loop, Opus 64 kbps | about 0.5 MB per minute; 12 two-minute loops about 12 MB |

### On the device

- IndexedDB has room: Chrome and Safari 17+ allow a site up to about 60% of the disk.
- Risk: iOS deletes data for a site that is not installed after 7 days without a visit. Installed home-screen apps are exempt.
- Call `navigator.storage.persist()` and keep a backup button.

### Supabase free (shared by the whole project)

- Limits: 1 GB file storage, 50 MB per upload, 5 GB egress per month, 500 MB database.
- If phones cache maps after the first download, a session costs about 27 MB of egress, so 5 GB covers about 180 sessions per month.
- 1 GB holds about 20 typical campaigns at once. With export-and-clear per campaign (user's answer), this is enough for a few active DMs.
- The current avatar approach (data URL inside a database row) does not scale to maps; maps need a Storage bucket.
- **Free projects pause after about a week of low activity.** Phones could not join until someone restores the project in the dashboard. A free Cloudflare cron that touches the project weekly may prevent this; check the terms first.

### Cloudflare R2 free

- 10 GB storage, free egress, and the app already runs on Cloudflare.
- A third-party guide says R2 asks for a payment method before the first bucket; no official page confirmed this. With a 0 USD budget, treat R2 as a fallback only (Q58).

### Realtime for token moves

- Supabase free Realtime: 200 concurrent connections, 100 messages per second, 2 million messages per month.
- Sending at most 10 messages per second while dragging and one on drop gives about 9,000 messages per session, so 2 million covers about 200 sessions per month.

### Performance

- **Drawing library:** Konva (MIT, Canvas 2D) handles dragging, picking and removing a few hundred objects. PixiJS (WebGL) is only needed for thousands of objects or dynamic light.
- **Avoid tldraw:** production use needs a license key; the hobby license shows a watermark. Excalidraw and React Flow are MIT and fit a story board.
- **Image limits on phones:** 4096 px is a safe GPU texture size. iOS 18 canvas allows 8192 px, but Safari caps total canvas memory. A decoded 4096×4096 image uses about 67 MB of RAM. On import, downscale the long edge to 4096 px and convert to WebP.
- **Audio:** a decoded one-minute loop uses about 23 MB of RAM. Use short loops for beds (rain, wind) and stream long music. iOS needs a tap before audio plays and may mute when the screen locks; test on a real device.
- **App size:** dist is 5.1 MB today. Load the map and audio code only when opened, so sheet-only users pay nothing.

### Design risks against current rules

- **Hidden DM content must be filtered on the server.** Hidden objects and tokens must not reach players' phones, or a player can read them in the network panel.
- **D175: the DM cannot change players' characters.** Rewards and loot work as "DM offers, player accepts".
- **Every command is logged and undoable.** One token drag becomes one command on drop.
- **DM outcomes stay manual.** A player tapping an object on the map sends a request; the DM decides what happens.
- **Public repo:** bundled sounds must be CC0 or allow redistribution. Never bundle Tabletop Audio.

## 3. Direction after the user's answers

The TV-plus-phones setup changes the earlier plan:

- **The TV view is a second window on the DM's laptop** (extended display or screen mirroring). It syncs with the DM window locally, with no server.
- **Sound plays only from the DM's laptop** through the TV. No audio sync, no audio in the cloud. Users bring their own files; a few CC0 loops can be offered.
- **Phones are the only part that needs the cloud.** Each phone downloads the map once and caches it, then follows token and object changes over Realtime. A player moves their own token, pings a spot, or taps an object to ask the DM.
- **Storage: Supabase Storage first.** Use a private bucket readable only by campaign members, with DM-only files in a separate path. Show a usage meter per campaign. "End campaign" exports a zip (JSON, images, audio list) to the device, then clears that campaign's cloud files after a confirm. A later import brings it back.
- **Fog of war on phones (Q57):** the phone holds the full map image, so fog drawn on top only stops casual peeking. Truly hiding areas would mean cutting or masking images per reveal, which is much more work.
- **Peer-to-peer later, maybe:** the DM laptop could send maps straight to phones over the same Wi-Fi (WebRTC, with Supabase as the go-between for setup). It costs no storage, but some routers block it and a relay server is not free. Keep it as an option, not the plan.

### Suggested phases (cheap and valuable first)

1. **A. DM cockpit** — medium, no new infrastructure.
   - Live party table: HP, AC, passives, conditions, spell slots, concentration.
   - Encounter builder with 2014 XP budgets that feeds the existing tracker.
   - Homebrew monster and NPC editor.
   - Session notes and a story list of clues, secrets and links between them. No branch diagram yet.
2. **B. Ambient mixer on the DM laptop** — small to medium.
   - Own files plus a few CC0 loops loaded on demand.
   - Scene presets, for example Tavern = music + rain + crowd.
3. **C. Scene board and TV view** — large, local only.
   - Import a map, align the grid, place tokens from the party and monsters.
   - Object layer: hide or remove objects (the burned bush).
   - Manual fog.
   - Second window for the TV.
4. **D. Phones join the map** — large; this is the group's real goal.
   - Supabase Storage for map images and tokens, Realtime for moves.
   - Server-side filtering of hidden objects and tokens.
   - Player phone view at 375 px: own token, pings, tap-to-ask.
   - End-campaign export and clear.

**Skip:** dynamic lighting, 3D, full VTT chat and dice (the group talks face to face).

**Extra ideas:** handouts sent to players, in-game calendar and clock, random tables, session recap from the event log (already in the backlog).

## Sources

- [Owlbear Rodeo pricing](https://www.owlbear.rodeo/pricing) · [Owlbear subscriptions blog](https://blog.owlbear.rodeo/state-of-the-rodeo-lets-talk-about-subscriptions) · [Owlbear Legacy](https://blog.owlbear.rodeo/owlbear-rodeo-legacy-edition/)
- [D&D Beyond free Maps](https://dndbeyond-support.wizards.com/hc/en-us/articles/46363177582612-What-s-included-in-the-new-free-Maps-experience) · [Fantasy Grounds free](https://www.gamingonlinux.com/2025/11/fantasy-grounds-virtual-tabletop-vtt-is-now-free-to-play) · [Roll20 Free](https://wiki.roll20.net/Free) · [Foundry FAQ](https://foundryvtt.com/article/faq/)
- [PlanarAlly](https://github.com/Kruptein/PlanarAlly) · [MapTool alternatives](https://alternativeto.net/software/maptool) · [Dungeon Revealer](https://docs.elfhosted.com/app/dungeonrevealer/)
- [Kanka](https://www.github.com/owlchester/kanka) · [LegendKeeper pricing](https://www.legendkeeper.com/pricing) · [World Anvil features](https://www.worldanvil.com/learn/account/list-features) · [Obsidian Initiative Tracker](https://community.obsidian.md/plugins/initiative-tracker)
- [Improved Initiative](https://github.com/danlite/improved-initiative) · [Kobold+ Fight Club](https://www.github.com/fantasycalendar/kobold-plus-fight-club)
- [Tabletop Audio about](https://tabletopaudio.com/about.html) · [Syrinscape](https://syrinscape.com/) · [Kenku FM](https://www.github.com/owlbear-rodeo/kenku-fm) · [Watabou One Page Dungeon](https://watabou.itch.io/one-page-dungeon)
- [Supabase pricing](https://supabase.com/pricing) · [Supabase project pausing](https://supabase.com/docs/guides/platform/free-project-pausing.md) · [Supabase Realtime limits](https://supabase.com/docs/guides/realtime/limits)
- [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing) · [R2 setup guide (payment prompt)](https://tech-insider.org/how-to-set-up-cloudflare-r2-2026/)
- [MDN storage quotas](https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) · [web.dev storage](https://web.dev/articles/storage-for-the-web) · [Safari canvas limit](https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/) · [Web3D MAX_TEXTURE_SIZE](https://web3dsurvey.com/webgl/parameters/MAX_TEXTURE_SIZE)
- [Konva vs PixiJS](https://konvajs.org/docs/guides/best-canvas-library.html) · [tldraw license key](https://tldraw.dev/sdk-features/license-key) · [Excalidraw](https://github.com/excalidraw/excalidraw/)
