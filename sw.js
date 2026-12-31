// Time Tumble service worker: the game's offline copy on the player's phone.
// scripts/make-sw.mjs fills in the version and the file list (file -> fingerprint of its bytes) after each build.
//  - A new version is put together next to the old copy: files that didn't change are taken over from it, the
//    rest is downloaded. Only when every file is there does it replace the old copy. If the line drops half
//    way, the old copy stays, and the next visit carries on where it stopped.
//  - The page itself always comes from the network when there is one, so a deploy shows at the next visit.
//    That visit may still be served by the PREVIOUS version's worker: it then compares fingerprints
//    (files.json) and fetches whatever changed, so new code never gets old pictures.
//  - Anything on another site (the online scoreboard) is left alone: it just fails when offline and
//    the game already handles that.
// Check: npm run update (scripts/update-check.mjs).
const VERSION = '0.50.27';
const CACHE = 'tt-' + VERSION;
const FILES = {"./apple-touch-icon.png":"b35af454f2e95977","./art/README.md":"f5e134226b362bb8","./art/bounce0.webp":"a208e20ec5bc3a08","./art/bounce1.webp":"ded4c78fb1d2e0f5","./art/bounce2.webp":"b5c658404b3feeb0","./art/bounce3.webp":"f0759c2f31560ccd","./art/bounce4.webp":"5fcac57be25d7eda","./art/bounce5.webp":"0d410e279e1033d4","./art/bounce6.webp":"c66c17d21b2b84f7","./art/bounce7.webp":"89a06d36738ccc9c","./art/bounce8.webp":"177ab67d56f0a77d","./art/bounce9.webp":"6756faece7847246","./art/brk0.webp":"c5b0935bc49f23cf","./art/brk1.webp":"b73a415d8c64773f","./art/brk2.webp":"96e6d248ffc6b90b","./art/brk3.webp":"db0c0764d6e8e7e1","./art/brk4.webp":"4aba57982e546e91","./art/brk5.webp":"360b8679e20dc8e0","./art/brk6.webp":"5baff37b84303b9c","./art/brk7.webp":"bf867cb2ee4a0c43","./art/brk8.webp":"55cc376f812035f9","./art/brk9.webp":"987e2723e25db2ed","./art/cave0.webp":"9cc85f1ced51171c","./art/cave1.webp":"8803a0b47bd87d09","./art/cave2.webp":"63e48f8b2e37f1c1","./art/cave3.webp":"a28464270485f68f","./art/cave4.webp":"a5664c2b4322bd29","./art/cave5.webp":"b802ea0893555247","./art/cave6.webp":"525662317c2643bb","./art/cave7.webp":"aaebebb4b7194a50","./art/cave8.webp":"1e6cff9b10441822","./art/cave9.webp":"24482498deece018","./art/cine_bead.webp":"210bd7df967993bb","./art/cine_exhibit.webp":"eae7fd809ed0b511","./art/cine_launch.webp":"a587ca708fca2fb2","./art/cine_mural.webp":"8a129cf5a640c927","./art/cine_swap.webp":"e68231adcb7c4999","./art/cine_thread.webp":"aa20a9a2aeb39767","./art/cine_uhoh.webp":"dc332a9fa5062ed4","./art/cine_unravel.webp":"6f6301865da1e35f","./art/cine_yank.webp":"aa54e74046905402","./art/cloud.webp":"e9bc9c387b073ebd","./art/decor0_0.webp":"3fbd89612618fbaf","./art/decor0_1.webp":"d66a1f6b4e2f7476","./art/decor0_2.webp":"b05d1f4c60f0d022","./art/decor0_3.webp":"565bbefeb4770aa7","./art/decor1_0.webp":"dc418fca681f902c","./art/decor1_1.webp":"cff920262e69c739","./art/decor1_2.webp":"03d2aed70c58f189","./art/decor1_3.webp":"5faa2df57cdddce1","./art/decor2_0.webp":"b7e34bb2250ffdef","./art/decor2_1.webp":"bcb4f3fc04a6cb5d","./art/decor2_2.webp":"b34f887b84332ce4","./art/decor2_3.webp":"1a548f6ebb937277","./art/decor3_0.webp":"d221785bf43a3745","./art/decor3_1.webp":"0a1b4ec4e0ee50b1","./art/decor3_2.webp":"d577f631a4f8a22a","./art/decor3_3.webp":"99b3b1aada83a206","./art/decor4_0.webp":"df4055083397c068","./art/decor4_1.webp":"0754275f835a7712","./art/decor4_2.webp":"73557927541b0634","./art/decor4_3.webp":"3a80404c4c7cd664","./art/decor5_0.webp":"64ae67acf02da7a0","./art/decor5_1.webp":"31aced8f85f84cfe","./art/decor5_2.webp":"8864d1d2bdfa18e0","./art/decor5_3.webp":"91347ec188078fdb","./art/decor6_0.webp":"c7bbfde77a75cb65","./art/decor6_1.webp":"bb4ded2bfc81a253","./art/decor6_2.webp":"db0f24e8b26c2c50","./art/decor6_3.webp":"2352704e190c4eeb","./art/decor7_0.webp":"84ba51d969ac5bcf","./art/decor7_1.webp":"534be650b3fb2b78","./art/decor7_2.webp":"89fc4b992997d813","./art/decor7_3.webp":"e6fbf6dc6ec7eafd","./art/decor8_0.webp":"c687383496fceec4","./art/decor8_1.webp":"5093baac22a303d9","./art/decor8_2.webp":"66500dac07361e0e","./art/decor8_3.webp":"cf375b9147c48bd6","./art/decor9_0.webp":"2c52ae28d12a2adb","./art/decor9_1.webp":"ed98a70fbd6ff995","./art/decor9_2.webp":"2672b38569bcf23d","./art/decor9_3.webp":"b55ba8030aef30c4","./art/far0.webp":"86b6a84e7823730e","./art/far1.webp":"617f8413ad7f8deb","./art/far2.webp":"9c497b4adda0e5e5","./art/far3.webp":"c6d2d711d7c0965b","./art/far4.webp":"4e879b17b5f991cf","./art/far5.webp":"4e3a3b2c3a35fc88","./art/far6.webp":"997a34c5842ce71d","./art/far7.webp":"fe80328d91063258","./art/far8.webp":"95b6f3e55509ac93","./art/far9.webp":"895a2f36b4602212","./art/frame_a.webp":"2184948a6d2695c2","./art/gemShard.webp":"50739ac50d26b299","./art/giant1.webp":"8192bc13fe2e8d7e","./art/giant2.webp":"1b03a5a8343a965b","./art/giant3.webp":"e7439803d733607f","./art/giant4.webp":"fb21cdd231e35944","./art/giant5.webp":"ec4df4ed48e98e50","./art/giant6.webp":"63b5337a1a544284","./art/giant7.webp":"f4ffd9faafc9b4b3","./art/giant8.webp":"7f5c7cd21f0afdcd","./art/giant9.webp":"64f0fa59c4fa5131","./art/herd0.webp":"e98d5907f1abbbed","./art/herd1.webp":"ad993078ff32f6fb","./art/herd2.webp":"416e68468cf46869","./art/herd3.webp":"d352145989e7bcee","./art/herd4.webp":"f467e4c51b49c687","./art/herd5.webp":"386cb6f7e5ce4d0e","./art/herd6.webp":"cf6d72516756d8a9","./art/herd7.webp":"53c946954df4c66c","./art/herd8.webp":"79d9f1e854d2dc49","./art/hillsMid0.webp":"caf9d6d9453bf584","./art/hillsMid1.webp":"1d29c6da220357ce","./art/hillsMid2.webp":"17dea647a05d06c9","./art/hillsMid3.webp":"31b1abe4fa8a03e6","./art/hillsMid4.webp":"7fbc7ecb7073d964","./art/hillsMid5.webp":"8ec7376a90017dab","./art/hillsMid6.webp":"d2d1d03e48838f2e","./art/hillsMid7.webp":"c099e09b1c9cb9c8","./art/hillsMid8.webp":"bab1d92d1a118f35","./art/hillsMid9.webp":"b68467edea4abf2b","./art/ledge0.webp":"46bcc023a88de64b","./art/ledge1.webp":"21a916cb6cc1c98d","./art/ledge2.webp":"b1a2c94d823832ba","./art/ledge3.webp":"0c55f3eb96de66a9","./art/ledge4.webp":"ed6ba45d45bebe42","./art/ledge5.webp":"b1b76da26f716737","./art/ledge6.webp":"6a1d02ac21db6980","./art/ledge7.webp":"7fb84e55aa929ba5","./art/ledge8.webp":"748446da3c71aeab","./art/ledge9.webp":"6ae7507d9e6c2ba8","./art/lip0.webp":"299fdc330306fe26","./art/lip1.webp":"3f2b9733f07a5d22","./art/lip2.webp":"322f97af2d1560fa","./art/lip3.webp":"f4a8a328bd21b2c0","./art/lip4.webp":"1e2f7c58d7149a68","./art/lip5.webp":"5cdea5c956f49127","./art/lip6.webp":"747baca374c3a000","./art/lip7.webp":"cd41e98ccbf67ae2","./art/lip8.webp":"63f89ac0b09a1a8c","./art/lip9.webp":"16bf8fbf9980dc27","./art/manifest.json":"f1b22cd28e992e7b","./art/mat0.webp":"581e7d2cea69ad20","./art/mat1.webp":"5aec7a6bf50c20c9","./art/mat2.webp":"2ab54fff37aa06a2","./art/mat3.webp":"a31132c9de61dc61","./art/mat4.webp":"abca1e848d74022d","./art/mat5.webp":"bbef4b5ac5732b53","./art/mat6.webp":"f5a989391b2cd74a","./art/mat7.webp":"f60da99b9d34e745","./art/mat8.webp":"3ba7435a19c76045","./art/mat9.webp":"6a9fad0f18277850","./art/near0.webp":"80847eb86eacaeeb","./art/near1.webp":"4d89b13658abb56f","./art/near2.webp":"cf5a505e3498f5d8","./art/near3.webp":"ed3bdd724ce19845","./art/near4.webp":"0d2605f296370ddf","./art/near5.webp":"7037cfc7181a0c3d","./art/near6.webp":"b615af9e84945426","./art/near7.webp":"02c4f33f5d9a718b","./art/near8.webp":"c0b7f58fa965f9c2","./art/near9.webp":"9af1a16fd4d23b92","./art/p_blBasket_bl_airship.webp":"6447bd587053ec0b","./art/p_blBasket_bl_moon.webp":"6ad7d9111a12f0a0","./art/p_blBasket_bl_patch.webp":"eb2c27c15518a14d","./art/p_blEnv_bl_airship.webp":"523cf263318a7c91","./art/p_blEnv_bl_moon.webp":"41678cead3d1bd48","./art/p_blEnv_bl_patch.webp":"e9197a16bdcf3bf9","./art/p_bsBody_bs_mammoth.webp":"f1de3c558f1b0bc8","./art/p_bsBody_bs_steed.webp":"cf79556c5aa39909","./art/p_bsBody_bs_trike.webp":"b541795140cdcae7","./art/p_bsHead_bs_mammoth.webp":"fbdf8d106319d4a7","./art/p_bsHead_bs_steed.webp":"6e804fa8d0b43f37","./art/p_bsHead_bs_trike.webp":"d8eef71569fbf368","./art/p_ctRock_ct_oak.webp":"9e3dc99d73ae9e59","./art/p_ctRock_ct_royal.webp":"410f8c6ee5d2ca20","./art/p_ctView_ct_oak.webp":"5968994c5ab6fc9b","./art/p_ctView_ct_royal.webp":"c905e117bc875877","./art/p_hbView_hb_flame.webp":"c7ef943d868af25d","./art/p_hbView_hb_neon.webp":"e250c0b5d5e3fbaf","./art/p_hsBody_hs_black.webp":"4d68cb44ef955a33","./art/p_hsBody_hs_destrier.webp":"bc5ce95ac3856dee","./art/p_hsHead_hs_black.webp":"f05f5a6d177667b0","./art/p_hsHead_hs_destrier.webp":"a2d512a76bdfc8e3","./art/p_jpPack_jp_brass.webp":"2197c59e15bc289d","./art/p_jpPack_jp_rocket.webp":"8788ee39b44f40c0","./art/p_rdBoot.webp":"837ef71ddc1e405e","./art/p_rdChariot_hs_black.webp":"ed22e488b6e5d9e4","./art/p_rdChariot_hs_destrier.webp":"cc53f61d46df938f","./art/p_rdChunkA.webp":"6d8033e4916ea468","./art/p_rdChunkB.webp":"efcf72a25bc67d8a","./art/p_rdCrab.webp":"c5567df7e03ee901","./art/p_rdCrater.webp":"5ddcba7bcaedbf7a","./art/p_rdDino0.webp":"7c710622eea1f5ee","./art/p_rdDino1.webp":"b60ee10970d47bdc","./art/p_rdDino2.webp":"2cff214c994c5633","./art/p_rdDino3.webp":"80eabdf3e4806bfe","./art/p_rdDino4.webp":"cfc4a0c3d7aff9af","./art/p_rdHorse_hs_black_a.webp":"1148376fc177535c","./art/p_rdHorse_hs_black_b.webp":"fe7cc7df9bb0b97e","./art/p_rdHorse_hs_destrier_a.webp":"56d3b3823ac68e73","./art/p_rdHorse_hs_destrier_b.webp":"e981e752c918116b","./art/p_rdKraken.webp":"794b6c53f5dc4a14","./art/p_rdPortal.webp":"ab3fe84eec9eaedd","./art/p_rdRamp.webp":"42c0fef46369b6e3","./art/p_rdSerpent.webp":"a120e62c68de01fe","./art/p_rdTender.webp":"54eabe481d050a14","./art/p_rdTown_cottage.webp":"243d13a503812082","./art/p_rdTown_factory.webp":"b2981bdf5d9a729b","./art/p_rdTown_flats.webp":"de8c584283d586df","./art/p_rdTown_house.webp":"c375ccdb90709193","./art/p_rdTown_hut.webp":"f179e97a5ce800f7","./art/p_rdTown_icetower.webp":"7839479918b93896","./art/p_rdTown_igloo.webp":"c817a77ae186ec8c","./art/p_rdTown_lighthouse.webp":"9f465ee28b92100b","./art/p_rdTown_mudhouse.webp":"70adf792d5570578","./art/p_rdTown_neon.webp":"a013df49e2aa4dd0","./art/p_rdTown_obelisk.webp":"084b268e24b00e28","./art/p_rdTown_pyramid.webp":"05058d9b94c15944","./art/p_rdTown_rubble.webp":"e9c9bc5ed1a1f0ef","./art/p_rdTown_ruin.webp":"5a451942e3498430","./art/p_rdTown_shack.webp":"b2f8909d685d7304","./art/p_rdTown_shop.webp":"16f63984bfd2b0f3","./art/p_rdTown_sky.webp":"1ab23f956d2b8ace","./art/p_rdTown_stilthut.webp":"a7ae87842072b148","./art/p_rdTown_temple.webp":"cf4ba7b35bfcd0f9","./art/p_rdTown_tower.webp":"81a947b20efcb537","./art/p_rdTown_villa.webp":"1bd06c14f8d4ab42","./art/p_rdTreb.webp":"42c4a76b218bc865","./art/p_rdViaduct.webp":"8002a70280cc7cb0","./art/p_rdWhale.webp":"1d1361249b6d2e99","./art/p_rdWing.webp":"88d58691be6f76cd","./art/p_sbDinoBody.webp":"3dec7d5bab827804","./art/p_sbDinoHead.webp":"d71fc3bff6163d81","./art/p_sbGolemBody.webp":"8342e2ae33710f2b","./art/p_sbGolemHead.webp":"1c652d2a8901f872","./art/p_sbHead_admiral.webp":"b6a393ab4c3adf94","./art/p_sbHead_astro.webp":"766158f6b5ee006d","./art/p_sbHead_cleo.webp":"697e79383e5e151b","./art/p_sbHead_fox.webp":"bc7c286f95dc5153","./art/p_sbHead_neo.webp":"2b641be3882575fd","./art/p_sbHead_queen.webp":"bca5a4a7f071f5db","./art/p_sbHead_rex.webp":"61fad2f9f035381a","./art/p_sbHead_sirhop.webp":"b0cd00f6283de4bb","./art/p_sbHead_tumble.webp":"b147bccac6657a41","./art/p_sbHead_viking.webp":"bb53c7a68523dfac","./art/p_sbHead_void.webp":"9fefd82c64ea02a5","./art/p_sbHead_wizard.webp":"23705e2a470f009d","./art/p_sbRobotBody.webp":"f284861a2c98ab36","./art/p_sbRobotHead.webp":"ee82b4e97c7b657e","./art/p_sbTorso_admiral.webp":"47609760848639be","./art/p_sbTorso_astro.webp":"a72fc4c6dc6b10e0","./art/p_sbTorso_cleo.webp":"f54f297762c98f9b","./art/p_sbTorso_fox.webp":"7918440b9243aa4c","./art/p_sbTorso_neo.webp":"47f77ac531142a44","./art/p_sbTorso_queen.webp":"8c749b6878f4491a","./art/p_sbTorso_rex.webp":"bf69b329b2ca4c2a","./art/p_sbTorso_sirhop.webp":"67dfcb8b1dc15c3d","./art/p_sbTorso_tumble.webp":"05fd3b63be922374","./art/p_sbTorso_viking.webp":"8a7e8f901fe1ca0e","./art/p_sbTorso_void.webp":"23e58c4fbc5b8c56","./art/p_sbTorso_wizard.webp":"19ff705e39c2978c","./art/p_scView_sc_gold.webp":"3318a73fe0bba297","./art/p_scView_sc_horus.webp":"f0ea65086d22f52a","./art/p_shHull_sh_ghost.webp":"f7a0b07f0782f8c0","./art/p_shHull_sh_sloop.webp":"d70bd10027e84dfa","./art/p_shSail_sh_ghost.webp":"faaa4e53769c3cf7","./art/p_shSail_sh_sloop.webp":"31e3614d4c2ffdf0","./art/p_trap_chariot.webp":"f665c83515d5d3f6","./art/p_trap_iceledge.webp":"7d72a75632fe0690","./art/p_trap_icicle.webp":"a73e1a15f3746da6","./art/p_trap_laserpylon.webp":"be575c5d4b8121c5","./art/p_trap_pendulum.webp":"1d507e8bbae0be46","./art/p_trap_piston.webp":"b21e43b4a3bd9a7a","./art/p_trap_portcullis.webp":"af9394ea56247410","./art/p_trap_scorpion.webp":"a71cbc9583ad0c0a","./art/p_trap_ship.webp":"e9e657dc71ea2e03","./art/p_trap_trolley.webp":"0e7416257afd0452","./art/p_trex_body.webp":"286eaeb2cd472f6a","./art/p_trex_shin.webp":"18549ab45a3ed48a","./art/p_trex_thigh.webp":"ef8dc83418a35669","./art/p_trophy_bronze.webp":"c300c8157e77716c","./art/p_trophy_gold.webp":"69205342689833e9","./art/p_trophy_part.webp":"00ef330384fe9f81","./art/p_trophy_silver.webp":"d42f31430a19f38b","./art/p_trophy_top10.webp":"fd530b02ca149015","./art/pad0.webp":"7e0cf115fc66fc14","./art/pad2.webp":"240dbefc8b881223","./art/pad4.webp":"dbb2709f96d37fbc","./art/pad5.webp":"f222043e3c64f667","./art/pad6.webp":"5a4cbff128a629ea","./art/pad7.webp":"99bdec7e3fcee521","./art/pad8.webp":"587eb1d54ccc6f5c","./art/pad9.webp":"54ab7656d8a8be68","./art/prop0_block.webp":"c9e9152ae718dc98","./art/prop0_tall.webp":"7389e9447f8eaca9","./art/prop0_wide.webp":"31fd5b1c70879df1","./art/prop1_block.webp":"299531513ea79fdb","./art/prop1_tall.webp":"b5c72809847d72c5","./art/prop1_wide.webp":"888e0330350b81e6","./art/prop2_block.webp":"bb5d583af995623f","./art/prop2_tall.webp":"b7838c6cbf6b6c3d","./art/prop2_wide.webp":"f28f5471ce973b06","./art/prop3_block.webp":"cdf9353945ee01f2","./art/prop3_tall.webp":"60e51d9291c38aa2","./art/prop3_wide.webp":"0655c1d9044c8ff2","./art/prop4_block.webp":"26c28f8bc7f91606","./art/prop4_tall.webp":"e5ab72df7e77565e","./art/prop4_wide.webp":"bfb540efae27cab0","./art/prop5_block.webp":"0ebf942b45df430f","./art/prop5_tall.webp":"dd9e59121204c4a6","./art/prop5_wide.webp":"0232b27d4760eb6d","./art/prop6_block.webp":"4d2b2d84d1233713","./art/prop6_tall.webp":"849a88d2fea348f1","./art/prop6_wide.webp":"1f1c2bc2d9227c77","./art/prop7_block.webp":"80d2527990c06995","./art/prop7_tall.webp":"33341d96079f2baa","./art/prop7_wide.webp":"10d38d4639f28b8a","./art/prop8_block.webp":"c83e293dd4049caa","./art/prop8_tall.webp":"63b7bbadb6b3113b","./art/prop8_wide.webp":"fb0fb4ce36b3871f","./art/prop9_block.webp":"43a851cb2ddfe063","./art/prop9_tall.webp":"0cad5b3523ad795b","./art/prop9_wide.webp":"00689fc4837b6b60","./art/sky0.webp":"1423b3bd004b21a1","./art/sky1.webp":"759c5c14883b5699","./art/sky2.webp":"8decb7f1abd5e585","./art/sky3.webp":"cf0da6bb747577d6","./art/sky4.webp":"9a05f4f7005e291c","./art/sky5.webp":"aacfb989384b85c3","./art/sky6.webp":"b4517fd3327db595","./art/sky7.webp":"5349b1eec756bd9e","./art/sky8.webp":"1f3b193cb3f6a40f","./art/sky9.webp":"020c8602cedb7e29","./art/trexleg.webp":"0a34409b08a3a457","./assets/main-CDsRR_GM.js":"1a96e02f29a5cdcc","./assets/segments-ViEtIGo-.js":"2a386e6ac581fd18","./audio/cine/g_globe.mp3":"0bf6a94a23b08217","./audio/cine/g_questions.mp3":"ecabe9a565abb53f","./audio/cine/g_shard.mp3":"f8991b31f884e0ca","./audio/cine/g_thread.mp3":"b953f619442077fd","./audio/cine/t_run.mp3":"80c87a710cfeb17c","./audio/cine/t_sneak.mp3":"4e784a2c07432670","./audio/cine/t_yawn.mp3":"4160fd0cdbc1e112","./audio/cine/t_yell.mp3":"39949d6fc43ddb26","./audio/sfx/blackhole.mp3":"9300d0b1445f9401","./audio/sfx/combo.mp3":"e29039bcbf519306","./audio/sfx/death.mp3":"2587cdee06fff430","./audio/sfx/grow.mp3":"de8da53d890fd47c","./audio/sfx/jump.mp3":"484e654f7d0c8f25","./audio/sfx/land.mp3":"334d4e87830a0a00","./audio/sfx/power.mp3":"9b842deee17e5355","./audio/sfx/shrink.mp3":"6824c8241c64a2ab","./audio/sfx/smash.mp3":"620e8f073c8b0348","./audio/theme.mp3":"52f0677408d7bf22","./audio/vo/balloon.mp3":"e06a5847d8d52b87","./audio/vo/beast.mp3":"5fa2a22dcb0e3d01","./audio/vo/blackhole.mp3":"98d543f73772be9d","./audio/vo/catapult.mp3":"3d2d446cdf9fe788","./audio/vo/caught.mp3":"ce98ecab042334cc","./audio/vo/combo1.mp3":"43cf48edf44e7da1","./audio/vo/combo2.mp3":"ddf1d0230ed2cdf7","./audio/vo/combo3.mp3":"8f6ddf134324a0b6","./audio/vo/combo4.mp3":"0d3f85d55f94fffa","./audio/vo/combo5.mp3":"f815023dfa42c42e","./audio/vo/combo6.mp3":"73f397913a291089","./audio/vo/combo7.mp3":"e0883e258360943d","./audio/vo/era2.mp3":"72c8b81f92bdd9b9","./audio/vo/era3.mp3":"e7058dcea8e16bce","./audio/vo/era4.mp3":"95e9768a6fdc0d37","./audio/vo/era5.mp3":"9c52d818ecfe65da","./audio/vo/era6.mp3":"b53ce5fbf65beea2","./audio/vo/era7.mp3":"a889fc16f1403009","./audio/vo/era8.mp3":"5938490e26a67b8a","./audio/vo/freeze.mp3":"27998c728ef6da93","./audio/vo/hover.mp3":"6e1d05084641514c","./audio/vo/newRecord.mp3":"7a2fe765af675e8a","./audio/vo/powerEarned.mp3":"64ed58386bb413a8","./audio/vo/scarab.mp3":"5241b2d39e479019","./audio/vo/superbig.mp3":"a878140e99cb9d77","./audio/vo/weekly.mp3":"49227e55c848557c","./favicon-32.png":"968d11d1c35e1008","./icon-192.png":"3502ea7866134116","./icon-512.png":"60e8e897729e9bc9","./icon-maskable-512.png":"b2eee5688e04affa","./icon.svg":"477c9d32414a5644","./index.html":"6e2b75009c5689e4","./manifest.webmanifest":"6d826b102fc379e2","./":"6e2b75009c5689e4"};
const NEWER = './__newer'; // files.json of a newer version whose page is being shown (kept in the cache: a worker is stopped and started at any time)
const CORE = /^\.\/($|index\.html$|assets\/)/; // no game without these

const at = (f) => new URL(f, self.registration.scope).href;
/** Same fingerprint as `print` in make-sw.mjs. */
async function print(r) {
  const d = await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer());
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

// ------------------------------------------------------------------ putting a version together
async function fill(f, cache, olds) {
  const want = FILES[f];
  for (const c of [cache, ...olds]) {
    const r = await c.match(at(f));
    if (r && await print(r) === want) { if (c !== cache) await cache.put(at(f), r); return; }
  }
  // (the fingerprint in the address: neither the browser nor the site's own caches can hand out last version's file)
  const r = await fetch(at(f) + '?h=' + want, { cache: 'no-cache' }); // line down: this throws
  const right = r.ok && await print(r) === want;
  if (!right && CORE.test(f)) throw new Error('wrong ' + f);
  if (r.ok) await cache.put(at(f), r); // (a missing picture isn't worth holding an update up: the game draws a stand-in)
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const olds = await Promise.all((await caches.keys()).filter((k) => k.startsWith('tt-') && k !== CACHE).map((k) => caches.open(k)));
    const todo = Object.keys(FILES);
    let gone = null;
    // six at a time, so the game that is running keeps some of the line
    await Promise.all(Array.from({ length: 6 }, async () => {
      while (todo.length && !gone) {
        const f = todo.shift();
        try { await fill(f, cache, olds); } catch {
          await new Promise((r) => setTimeout(r, 1500));
          try { await fill(f, cache, olds); } catch (err) { gone = err; }
        }
      }
    }));
    if (gone) throw gone; // not complete: the browser drops this worker and tries again at the next visit
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('tt-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// ------------------------------------------------------------------ a newer page on this worker
let newer; // promise of { version, files } or null
const getNewer = () => (newer ??= caches.open(CACHE).then((c) => c.match(at(NEWER))).then((r) => (r ? r.json() : null)).catch(() => null));
async function setNewer(page) {
  const cache = await caches.open(CACHE);
  if (!page) { if (await getNewer()) { newer = Promise.resolve(null); await cache.delete(at(NEWER)); } return; }
  let list = null;
  try { list = await (await inTime(fetch(at('./files.json'), { cache: 'no-cache' }))).json(); } catch { /* unknown: see below */ }
  if (!list || !list.files || list.files['./'] !== page) list = { version: null, files: {} }; // can't tell what changed: ask the network for everything
  newer = Promise.resolve(list);
  await cache.put(at(NEWER), new Response(JSON.stringify(list))).catch(() => { /* phone full: remembered while this worker runs */ });
}

const inTime = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]);

async function openPage(req) {
  const cache = await caches.open(CACHE);
  const mine = await cache.match(at('./'));
  let r = null, page = '';
  // (all of it, not just its first bytes: a page that stops half way must give way to the saved one)
  const ask = async () => { const got = await fetch(new Request(req, { cache: 'no-cache' })); return [got, await print(got)]; };
  try { [r, page] = await (mine ? inTime(ask()) : ask()); } catch { /* offline or very slow */ }
  if (mine && !(r && r.ok)) { await setNewer(null); return mine; }
  if (!r) return Response.error();
  await setNewer(!r.ok || page === FILES['./'] ? null : page);
  return r;
}

/** Keep a file for later without holding the game up; a full phone just doesn't keep it. */
const keep = (e, name, f, r) => { const copy = r.clone(); e.waitUntil(caches.open(name).then((c) => c.put(at(f), copy)).catch(() => {})); };

async function getFile(e, f) {
  const req = e.request;
  const cache = await caches.open(CACHE);
  const hit = f in FILES ? await cache.match(at(f)) : undefined;
  const list = await getNewer();
  if (!list) {
    if (hit || !(f in FILES)) return hit || fetch(req);
    const r = await fetch(req);
    if (r.ok) keep(e, CACHE, f, r);
    return r;
  }
  if (hit && list.files[f] === FILES[f]) return hit;
  try {
    const r = await fetch(req, { cache: 'no-cache' });
    // (kept for the new version's own copy, which checks the fingerprint before using it)
    if (r.ok && list.version && list.version !== VERSION && f in list.files) keep(e, 'tt-' + list.version, f, r);
    if (r.ok || !hit) return r;
  } catch (err) { if (!hit) throw err; }
  return hit;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!url.href.startsWith(self.registration.scope)) return;
  const f = './' + decodeURIComponent(url.href.slice(self.registration.scope.length).replace(/[?#].*$/, ''));
  if (req.mode === 'navigate') {
    // (v0.49: the control centre, and anything else that isn't the game's page, comes straight from the network)
    if (f === './' || f === './index.html') e.respondWith(openPage(req));
    return;
  }
  if (f === './files.json' || f === './version.json' || f === './sw.js') return;
  e.respondWith(getFile(e, f));
});
