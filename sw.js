// Time Tumble service worker. vite.config.ts copies this to dist/sw.js and fills in the version and
// the file list at build time, so every deploy gets its own cache and the old one is deleted.
//  - The page (index.html), version.json and art/manifest.json are fetched from the network first, so
//    a new deploy is always picked up as soon as you're online (cache is only the offline fallback).
//  - Everything else is built to a hashed name or is a picture/sound, so it's served from the cache.
//  - Anything on another site (the online scoreboard) is left alone: it just fails when offline and
//    the game already handles that.
const VERSION = '0.50.1';
const CACHE = 'tt-' + VERSION;
const FILES = ["./","./apple-touch-icon.png","./art/bounce0.webp","./art/bounce1.webp","./art/bounce2.webp","./art/bounce3.webp","./art/bounce4.webp","./art/bounce5.webp","./art/bounce6.webp","./art/bounce7.webp","./art/bounce8.webp","./art/bounce9.webp","./art/brk0.webp","./art/brk1.webp","./art/brk2.webp","./art/brk3.webp","./art/brk4.webp","./art/brk5.webp","./art/brk6.webp","./art/brk7.webp","./art/brk8.webp","./art/brk9.webp","./art/cave0.webp","./art/cave1.webp","./art/cave2.webp","./art/cave3.webp","./art/cave4.webp","./art/cave5.webp","./art/cave6.webp","./art/cave7.webp","./art/cave8.webp","./art/cave9.webp","./art/cine_bead.webp","./art/cine_exhibit.webp","./art/cine_launch.webp","./art/cine_mural.webp","./art/cine_swap.webp","./art/cine_thread.webp","./art/cine_uhoh.webp","./art/cine_unravel.webp","./art/cine_yank.webp","./art/cloud.webp","./art/decor0_0.webp","./art/decor0_1.webp","./art/decor0_2.webp","./art/decor0_3.webp","./art/decor1_0.webp","./art/decor1_1.webp","./art/decor1_2.webp","./art/decor1_3.webp","./art/decor2_0.webp","./art/decor2_1.webp","./art/decor2_2.webp","./art/decor2_3.webp","./art/decor3_0.webp","./art/decor3_1.webp","./art/decor3_2.webp","./art/decor3_3.webp","./art/decor4_0.webp","./art/decor4_1.webp","./art/decor4_2.webp","./art/decor4_3.webp","./art/decor5_0.webp","./art/decor5_1.webp","./art/decor5_2.webp","./art/decor5_3.webp","./art/decor6_0.webp","./art/decor6_1.webp","./art/decor6_2.webp","./art/decor6_3.webp","./art/decor7_0.webp","./art/decor7_1.webp","./art/decor7_2.webp","./art/decor7_3.webp","./art/decor8_0.webp","./art/decor8_1.webp","./art/decor8_2.webp","./art/decor8_3.webp","./art/decor9_0.webp","./art/decor9_1.webp","./art/decor9_2.webp","./art/decor9_3.webp","./art/far0.webp","./art/far1.webp","./art/far2.webp","./art/far3.webp","./art/far4.webp","./art/far5.webp","./art/far6.webp","./art/far7.webp","./art/far8.webp","./art/far9.webp","./art/frame_a.webp","./art/gemShard.webp","./art/giant1.webp","./art/giant2.webp","./art/giant3.webp","./art/giant4.webp","./art/giant5.webp","./art/giant6.webp","./art/giant7.webp","./art/giant8.webp","./art/giant9.webp","./art/herd0.webp","./art/herd1.webp","./art/herd2.webp","./art/herd3.webp","./art/herd4.webp","./art/herd5.webp","./art/herd6.webp","./art/herd7.webp","./art/herd8.webp","./art/hillsMid0.webp","./art/hillsMid1.webp","./art/hillsMid2.webp","./art/hillsMid3.webp","./art/hillsMid4.webp","./art/hillsMid5.webp","./art/hillsMid6.webp","./art/hillsMid7.webp","./art/hillsMid8.webp","./art/hillsMid9.webp","./art/ledge0.webp","./art/ledge1.webp","./art/ledge2.webp","./art/ledge3.webp","./art/ledge4.webp","./art/ledge5.webp","./art/ledge6.webp","./art/ledge7.webp","./art/ledge8.webp","./art/ledge9.webp","./art/lip0.webp","./art/lip1.webp","./art/lip2.webp","./art/lip3.webp","./art/lip4.webp","./art/lip5.webp","./art/lip6.webp","./art/lip7.webp","./art/lip8.webp","./art/lip9.webp","./art/manifest.json","./art/mat0.webp","./art/mat1.webp","./art/mat2.webp","./art/mat3.webp","./art/mat4.webp","./art/mat5.webp","./art/mat6.webp","./art/mat7.webp","./art/mat8.webp","./art/mat9.webp","./art/near0.webp","./art/near1.webp","./art/near2.webp","./art/near3.webp","./art/near4.webp","./art/near5.webp","./art/near6.webp","./art/near7.webp","./art/near8.webp","./art/near9.webp","./art/pad0.webp","./art/pad2.webp","./art/pad4.webp","./art/pad5.webp","./art/pad6.webp","./art/pad7.webp","./art/pad8.webp","./art/pad9.webp","./art/prop0_block.webp","./art/prop0_tall.webp","./art/prop0_wide.webp","./art/prop1_block.webp","./art/prop1_tall.webp","./art/prop1_wide.webp","./art/prop2_block.webp","./art/prop2_tall.webp","./art/prop2_wide.webp","./art/prop3_block.webp","./art/prop3_tall.webp","./art/prop3_wide.webp","./art/prop4_block.webp","./art/prop4_tall.webp","./art/prop4_wide.webp","./art/prop5_block.webp","./art/prop5_tall.webp","./art/prop5_wide.webp","./art/prop6_block.webp","./art/prop6_tall.webp","./art/prop6_wide.webp","./art/prop7_block.webp","./art/prop7_tall.webp","./art/prop7_wide.webp","./art/prop8_block.webp","./art/prop8_tall.webp","./art/prop8_wide.webp","./art/prop9_block.webp","./art/prop9_tall.webp","./art/prop9_wide.webp","./art/p_blBasket_bl_airship.webp","./art/p_blBasket_bl_moon.webp","./art/p_blBasket_bl_patch.webp","./art/p_blEnv_bl_airship.webp","./art/p_blEnv_bl_moon.webp","./art/p_blEnv_bl_patch.webp","./art/p_bsBody_bs_mammoth.webp","./art/p_bsBody_bs_steed.webp","./art/p_bsBody_bs_trike.webp","./art/p_bsHead_bs_mammoth.webp","./art/p_bsHead_bs_steed.webp","./art/p_bsHead_bs_trike.webp","./art/p_ctView_ct_oak.webp","./art/p_ctView_ct_royal.webp","./art/p_hbView_hb_flame.webp","./art/p_hbView_hb_neon.webp","./art/p_hsBody_hs_black.webp","./art/p_hsBody_hs_destrier.webp","./art/p_hsHead_hs_black.webp","./art/p_hsHead_hs_destrier.webp","./art/p_jpPack_jp_brass.webp","./art/p_jpPack_jp_rocket.webp","./art/p_rdChariot_hs_black.webp","./art/p_rdChariot_hs_destrier.webp","./art/p_rdChunkA.webp","./art/p_rdChunkB.webp","./art/p_rdCrab.webp","./art/p_rdDino0.webp","./art/p_rdDino1.webp","./art/p_rdDino2.webp","./art/p_rdDino3.webp","./art/p_rdDino4.webp","./art/p_rdHorse_hs_black_a.webp","./art/p_rdHorse_hs_black_b.webp","./art/p_rdHorse_hs_destrier_a.webp","./art/p_rdHorse_hs_destrier_b.webp","./art/p_rdKraken.webp","./art/p_rdPortal.webp","./art/p_rdRamp.webp","./art/p_rdSerpent.webp","./art/p_rdTender.webp","./art/p_rdTown_cottage.webp","./art/p_rdTown_flats.webp","./art/p_rdTown_house.webp","./art/p_rdTown_rubble.webp","./art/p_rdTown_shop.webp","./art/p_rdTown_sky.webp","./art/p_rdTown_temple.webp","./art/p_rdTown_tower.webp","./art/p_rdTreb.webp","./art/p_rdViaduct.webp","./art/p_rdWhale.webp","./art/p_rdWing.webp","./art/p_sbDinoBody.webp","./art/p_sbDinoHead.webp","./art/p_sbGolemBody.webp","./art/p_sbGolemHead.webp","./art/p_sbHead_admiral.webp","./art/p_sbHead_astro.webp","./art/p_sbHead_cleo.webp","./art/p_sbHead_fox.webp","./art/p_sbHead_neo.webp","./art/p_sbHead_queen.webp","./art/p_sbHead_rex.webp","./art/p_sbHead_sirhop.webp","./art/p_sbHead_tumble.webp","./art/p_sbHead_viking.webp","./art/p_sbHead_void.webp","./art/p_sbHead_wizard.webp","./art/p_sbRobotBody.webp","./art/p_sbRobotHead.webp","./art/p_sbTorso_admiral.webp","./art/p_sbTorso_astro.webp","./art/p_sbTorso_cleo.webp","./art/p_sbTorso_fox.webp","./art/p_sbTorso_neo.webp","./art/p_sbTorso_queen.webp","./art/p_sbTorso_rex.webp","./art/p_sbTorso_sirhop.webp","./art/p_sbTorso_tumble.webp","./art/p_sbTorso_viking.webp","./art/p_sbTorso_void.webp","./art/p_sbTorso_wizard.webp","./art/p_scView_sc_gold.webp","./art/p_scView_sc_horus.webp","./art/p_shHull_sh_ghost.webp","./art/p_shHull_sh_sloop.webp","./art/p_shSail_sh_ghost.webp","./art/p_shSail_sh_sloop.webp","./art/p_trap_chariot.webp","./art/p_trap_iceledge.webp","./art/p_trap_icicle.webp","./art/p_trap_laserpylon.webp","./art/p_trap_pendulum.webp","./art/p_trap_piston.webp","./art/p_trap_portcullis.webp","./art/p_trap_scorpion.webp","./art/p_trap_ship.webp","./art/p_trap_trolley.webp","./art/p_trophy_bronze.webp","./art/p_trophy_gold.webp","./art/p_trophy_part.webp","./art/p_trophy_silver.webp","./art/p_trophy_top10.webp","./art/README.md","./art/sky0.webp","./art/sky1.webp","./art/sky2.webp","./art/sky3.webp","./art/sky4.webp","./art/sky5.webp","./art/sky6.webp","./art/sky7.webp","./art/sky8.webp","./art/sky9.webp","./art/trexleg.webp","./assets/main-DabfhYyq.js","./assets/segments-DIJyRTwN.js","./audio/cine/g_globe.mp3","./audio/cine/g_questions.mp3","./audio/cine/g_shard.mp3","./audio/cine/g_thread.mp3","./audio/cine/t_run.mp3","./audio/cine/t_sneak.mp3","./audio/cine/t_yawn.mp3","./audio/cine/t_yell.mp3","./audio/sfx/blackhole.mp3","./audio/sfx/combo.mp3","./audio/sfx/death.mp3","./audio/sfx/grow.mp3","./audio/sfx/jump.mp3","./audio/sfx/land.mp3","./audio/sfx/power.mp3","./audio/sfx/shrink.mp3","./audio/sfx/smash.mp3","./audio/theme.mp3","./audio/vo/balloon.mp3","./audio/vo/beast.mp3","./audio/vo/blackhole.mp3","./audio/vo/catapult.mp3","./audio/vo/caught.mp3","./audio/vo/combo1.mp3","./audio/vo/combo2.mp3","./audio/vo/combo3.mp3","./audio/vo/combo4.mp3","./audio/vo/combo5.mp3","./audio/vo/combo6.mp3","./audio/vo/combo7.mp3","./audio/vo/era2.mp3","./audio/vo/era3.mp3","./audio/vo/era4.mp3","./audio/vo/era5.mp3","./audio/vo/era6.mp3","./audio/vo/era7.mp3","./audio/vo/era8.mp3","./audio/vo/freeze.mp3","./audio/vo/hover.mp3","./audio/vo/newRecord.mp3","./audio/vo/powerEarned.mp3","./audio/vo/scarab.mp3","./audio/vo/superbig.mp3","./audio/vo/weekly.mp3","./favicon-32.png","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./icon.svg","./index.html","./manifest.webmanifest"];
const NETWORK_FIRST = /(^|\/)(index\.html|version\.json|manifest\.webmanifest|art\/manifest\.json)$/;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // bypass the browser's own cache so we never store last version's files under this version
    await Promise.all(FILES.map(async (f) => {
      try { const r = await fetch(new Request(f, { cache: 'reload' })); if (r.ok) await cache.put(f, r); } catch { /* fetched on demand later */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('tt-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function networkFirst(req, fallbackKey) {
  const cache = await caches.open(CACHE);
  try {
    const r = await Promise.race([fetch(new Request(req, { cache: 'no-cache' })), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]);
    if (r.ok) cache.put(fallbackKey || req, r.clone());
    return r;
  } catch (err) {
    return (await cache.match(fallbackKey || req, { ignoreSearch: true })) || Response.error();
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/\/control\.html$/.test(url.pathname)) return; // v0.49: the control centre always comes straight from the network (and never replaces the game's page)
  if (req.mode === 'navigate') { e.respondWith(networkFirst(req, new URL('./', self.registration.scope).href)); return; }
  if (NETWORK_FIRST.test(url.pathname)) { e.respondWith(networkFirst(req)); return; }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(req);
    if (r.ok) cache.put(req, r.clone());
    return r;
  })());
});
