// --- Persistent Save & Economy State ---
const SAVE_KEY = 'doomsday_3d_squad_save_v1';

const DEFAULT_SAVE = {
  shards: 250,          // Arcane Shards (earned in battles & free pass)
  crystals: 60,         // Nexus Crystals (premium currency, real-money IAP)
  unlockedStage: 1,
  stageStars: {},       // { "1": 3, ... }
  upgrades: {
    bolt: 1,            // +damage & multiShot
    reactor: 1,         // +fireRate
    armor: 1,           // +maxHp & speed
    shockwave: 1,       // +shockwave power & cooldown reduction
    arc: 0              // Fingers of Doom chain lightning
  },
  alliesUnlocked: ['hulk', 'wanda'],
  allyLevels: { hulk: 1, wanda: 1, loki: 1, magneto: 1 },
  activeSquad: ['hulk', 'wanda'], // up to 3 squadmates
  unlockedSkins: ['classic'],
  equippedSkin: 'classic',
  unlockedAnimEffects: [],        // 'emerald_vortex', 'rift_steps', 'crimson_shock'
  equippedAnimEffects: [],
  passXP: 0,
  elitePassOwned: false,
  claimedFreeTiers: [],
  claimedPaidTiers: [],
  settings: {
    camZoom: 'standard',
    dmgNums: true,
    nameplates: true,
    showFps: false,
    masterVol: 80,
    sfxVol: 85,
    muted: false,
    gfxQuality: 'high',
    shadows: true,
    embers: true
  }
};

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...parsed,
      upgrades: { ...DEFAULT_SAVE.upgrades, ...(parsed.upgrades || {}) },
      allyLevels: { ...DEFAULT_SAVE.allyLevels, ...(parsed.allyLevels || {}) },
      settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) }
    };
  } catch (e) {
    return structuredClone(DEFAULT_SAVE);
  }
}

let save = loadSave();
function writeSave() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch (e) {
    // Ignore storage quota errors
  }
}

// --- Clean Ad & IAP SDK Adapter Hooks (Wire to AdMob/Unity Ads/Stripe/Play Billing) ---
window.DoomsdayAdSDK = {
  // Replace showRewardedAd with your production AdMob/Unity/H5 SDK call
  showRewardedAd(placement, onSuccess, onCancel) {
    openSimulatedAd(placement, onSuccess, onCancel);
  }
};

window.DoomsdayIAPSDK = {
  // Replace purchaseProduct with Play Billing / App Store / Stripe checkout
  purchaseProduct(sku, title, priceLabel, onSuccess, onCancel) {
    openSimulatedPurchase(sku, title, priceLabel, onSuccess, onCancel);
  }
};

// --- Catalog Data: Skins, Stages, Elite Pass, Store ---
const SKINS = {
  classic: {
    name: 'Classic Latveria',
    rarity: 'DEFAULT',
    costShards: 0,
    costCrystals: 0,
    cloak: 0x15803d,
    armor: 0xcbd5e1,
    visor: 0x4ade80,
    bolt: 0x4ade80,
    desc: 'Iconic emerald cloak and titanium Doom mask.'
  },
  sorcerer: {
    name: 'Sorcerer Supreme Doom',
    rarity: 'RARE',
    costShards: 900,
    costCrystals: 0,
    cloak: 0xb91c1c,
    armor: 0xfacc15,
    visor: 0xfde047,
    bolt: 0xfde047,
    desc: 'Crimson mystic cape & gold armor. +10% Mystic Bolt speed.'
  },
  infamous: {
    name: 'Infamous Iron Doom',
    rarity: 'EPIC',
    costShards: 0,
    costCrystals: 220,
    cloak: 0x0369a1,
    armor: 0x334155,
    visor: 0x38bdf8,
    bolt: 0x38bdf8,
    desc: 'Arc-reactor titanium armor firing high-velocity cyan repulsor bolts.'
  },
  cyber2099: {
    name: 'Doom 2099 Cybernetic',
    rarity: 'EPIC',
    costShards: 0,
    costCrystals: 320,
    cloak: 0x6b21a8,
    armor: 0x1e1b4b,
    visor: 0x22d3ee,
    bolt: 0x22d3ee,
    desc: 'Holographic 2099 Latverian armor with neon plasma resonance.'
  },
  godemperor: {
    name: 'God Emperor Doom',
    rarity: 'MYTHIC',
    costShards: 0,
    costCrystals: 550,
    cloak: 0xf8fafc,
    armor: 0xfacc15,
    visor: 0xfef08a,
    bolt: 0xfef08a,
    hasHalo: true,
    desc: 'Battleworld Mythic regalia: pure white cloak, radiant gold armor & cosmic halo.'
  }
};

const ANIM_EFFECTS = {
  emerald_vortex: { name: 'Emerald Vortex Aura', desc: 'Animated swirling green rune halo beneath Doctor Doom.' },
  rift_steps: { name: 'Multiverse Rift Steps', desc: 'Leaves glowing cyan-violet multiverse embers as Doom moves.' },
  crimson_shock: { name: 'Crimson Chaos Shockwave', desc: 'Transforms Mystic Shockwave into a blazing Chaos Magic ring.' }
};

const ALLY_CATALOG = {
  hulk: { name: 'The Hulk', role: 'Gamma Bruiser', desc: 'Leaps into enemy squads with Gamma Smash shockwaves.', costShards: 0, costCrystals: 0 },
  wanda: { name: 'Scarlet Witch', role: 'Chaos Sorceress', desc: 'Orbits Doom firing homing Chaos Magic Hex Orbs.', costShards: 0, costCrystals: 0 },
  loki: { name: 'Loki (God of Stories)', role: 'Time-Slip Assassin', desc: 'Fires twin golden daggers across the battlefield.', costShards: 750, costCrystals: 90 },
  magneto: { name: 'Magneto', role: 'Master of Magnetism', desc: 'Launches piercing 3-way magnetic shrapnel discs.', costShards: 1100, costCrystals: 140 }
};

const STAGES = [
  { stage: 1, title: 'AVENGERS RECON', faction: 'THE AVENGERS', roster: 'Cap • Iron Man', heroes: ['cap', 'ironman'], boss: 'ironman', bossName: 'IRON MAN (HULKBUSTER MK)', duration: 55, diff: 1.0, rewardShards: 140, passXp: 60 },
  { stage: 2, title: 'ASGARDIAN THUNDER', faction: 'THE AVENGERS', roster: 'Cap • Iron Man • Thor • Shang-Chi', heroes: ['cap', 'ironman', 'thor', 'shangchi'], boss: 'thor', bossName: 'ALL-FATHER THOR', duration: 70, diff: 1.25, rewardShards: 210, passXp: 80 },
  { stage: 3, title: 'THUNDERBOLTS STRIKE', faction: 'NEW AVENGERS / THUNDERBOLTS', roster: 'Bucky • Ghost • U.S. Agent • Sentry', heroes: ['bucky', 'ghost', 'usagent', 'sentry'], boss: 'sentry', bossName: 'SENTRY (GOLDEN GUARDIAN)', duration: 80, diff: 1.5, rewardShards: 290, passXp: 100 },
  { stage: 4, title: 'BAXTER BUILDING SIEGE', faction: 'THE FANTASTIC FOUR', roster: 'Reed • Sue • Human Torch • The Thing', heroes: ['reed', 'sue', 'torch', 'thing'], boss: 'thing', bossName: 'THE THING (COSMIC TITAN)', duration: 90, diff: 1.8, rewardShards: 380, passXp: 120 },
  { stage: 5, title: "XAVIER'S VANGUARD", faction: 'THE X-MEN & WAKANDA', roster: 'Cyclops • Gambit • Nightcrawler • Black Panther', heroes: ['cyclops', 'gambit', 'nightcrawler', 'panther'], boss: 'cyclops', bossName: 'OMEGA CYCLOPS', duration: 95, diff: 2.15, rewardShards: 480, passXp: 145 },
  { stage: 6, title: 'MULTIVERSE CONVERGENCE', faction: 'ALLIED MARVEL SQUADS', roster: 'Iron Man • Thor • Torch • Cyclops • Sentry', heroes: ['ironman', 'thor', 'torch', 'cyclops', 'sentry', 'cap'], boss: 'void', bossName: 'THE VOID — OMEGA SENTRY', duration: 110, diff: 2.6, rewardShards: 650, passXp: 190 }
];

function getStageConfig(stageNum) {
  if (stageNum <= STAGES.length) return STAGES[stageNum - 1];
  const extra = stageNum - STAGES.length;
  return {
    stage: stageNum,
    title: `OMEGA INCURSION ${stageNum}`,
    faction: 'MULTIVERSE ALLIANCE',
    roster: 'All Announced Heroes (Scaled)',
    heroes: ['cap', 'ironman', 'thor', 'sentry', 'torch', 'cyclops', 'nightcrawler', 'panther'],
    boss: 'void',
    bossName: `THE VOID TIER ${extra + 1}`,
    duration: 115,
    diff: +(2.6 + extra * 0.45).toFixed(2),
    rewardShards: 650 + extra * 180,
    passXp: 200 + extra * 30
  };
}

const PASS_TIERS = [
  { tier: 1, free: { label: '+150 Arcane Shards', grant: () => (save.shards += 150) }, paid: { label: 'Anim: Emerald Vortex Aura', grant: () => unlockAnim('emerald_vortex') } },
  { tier: 2, free: { label: '+220 Arcane Shards', grant: () => (save.shards += 220) }, paid: { label: '+100 Nexus Crystals', grant: () => (save.crystals += 100) } },
  { tier: 3, free: { label: '+15 Nexus Crystals', grant: () => (save.crystals += 15) }, paid: { label: 'Epic Skin: Infamous Iron Doom', grant: () => unlockSkin('infamous') } },
  { tier: 4, free: { label: '+300 Arcane Shards', grant: () => (save.shards += 300) }, paid: { label: 'Anim: Multiverse Rift Steps', grant: () => unlockAnim('rift_steps') } },
  { tier: 5, free: { label: 'Unlock: Loki (Team Doom)', grant: () => unlockAlly('loki') }, paid: { label: 'Unlock: Magneto (Team Doom)', grant: () => unlockAlly('magneto') } },
  { tier: 6, free: { label: '+400 Arcane Shards', grant: () => (save.shards += 400) }, paid: { label: '+150 Nexus Crystals', grant: () => (save.crystals += 150) } },
  { tier: 7, free: { label: '+25 Nexus Crystals', grant: () => (save.crystals += 25) }, paid: { label: 'Anim: Crimson Chaos Shockwave', grant: () => unlockAnim('crimson_shock') } },
  { tier: 8, free: { label: '+550 Arcane Shards', grant: () => (save.shards += 550) }, paid: { label: 'Epic Skin: Doom 2099 Cyber', grant: () => unlockSkin('cyber2099') } },
  { tier: 9, free: { label: '+35 Nexus Crystals', grant: () => (save.crystals += 35) }, paid: { label: '+1,000 Arcane Shards', grant: () => (save.shards += 1000) } },
  { tier: 10, free: { label: 'Skin: Sorcerer Supreme Doom', grant: () => unlockSkin('sorcerer') }, paid: { label: 'MYTHIC: God Emperor Doom', grant: () => unlockSkin('godemperor') } }
];

const CRYSTAL_PACKS = [
  { sku: 'crystals_120', title: 'Starter Pouch', crystals: 120, bonus: '', price: '$0.99' },
  { sku: 'crystals_750', title: 'Latverian Vault', crystals: 750, bonus: '+100 BONUS', price: '$4.99' },
  { sku: 'crystals_1700', title: 'Multiverse Chest', crystals: 1700, bonus: '+300 BONUS', price: '$9.99', epic: true },
  { sku: 'crystals_4000', title: 'God Emperor Bundle', crystals: 4000, bonus: '+800 BONUS', price: '$19.99', mythic: true }
];

function unlockSkin(id) {
  if (!save.unlockedSkins.includes(id)) save.unlockedSkins.push(id);
  save.equippedSkin = id;
  applyDoomSkinVisuals();
}
function unlockAlly(id) {
  if (!save.alliesUnlocked.includes(id)) save.alliesUnlocked.push(id);
  if (save.activeSquad.length < 3 && !save.activeSquad.includes(id)) save.activeSquad.push(id);
}
function unlockAnim(id) {
  if (!save.unlockedAnimEffects.includes(id)) save.unlockedAnimEffects.push(id);
  if (!save.equippedAnimEffects.includes(id)) save.equippedAnimEffects.push(id);
}

// --- Web Audio Synth Engine (Master & SFX Volume Controlled) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, type, duration, vol = 0.08, endFreq = 40) {
  if (save.settings.muted) return;
  const master = (save.settings.masterVol / 100) * (save.settings.sfxVol / 100);
  const finalVol = vol * master;
  if (finalVol <= 0.001) return;

  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), audioCtx.currentTime + duration);
  gain.gain.setValueAtTime(finalVol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// --- Procedural Canvas Textures ---
function createRuneCircuitTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#06100b';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(22, 101, 52, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= size; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(74, 222, 128, 0.48)';
  ctx.lineWidth = 2.5;
  const traces = [
    [[0, 96], [128, 96], [160, 128], [256, 128]],
    [[512, 96], [384, 96], [352, 128], [256, 128]],
    [[96, 0], [96, 160], [160, 224], [160, 352]],
    [[416, 512], [416, 352], [352, 288], [352, 160]]
  ];
  traces.forEach((pts) => {
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    const last = pts[pts.length - 1];
    ctx.fillStyle = '#4ade80';
    ctx.beginPath(); ctx.arc(last[0], last[1], 4.5, 0, Math.PI * 2); ctx.fill();
  });

  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 7);
  return tex;
}

function createSoftGlowTexture() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.65)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

// --- Three.js 3D Scene Setup ---
const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x040806);
scene.fog = new THREE.FogExp2(0x040806, 0.02);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 130);
camera.position.set(0, 22, 18);
camera.lookAt(0, 0, 0);

const ambientLight = new THREE.AmbientLight(0x1e3a2f, 1.5);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xa7f3d0, 1.65);
dirLight.position.set(12, 25, 10);
scene.add(dirLight);

const doomGlow = new THREE.PointLight(0x22c55e, 2.8, 18);
scene.add(doomGlow);

const runeTex = createRuneCircuitTexture();
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(92, 92),
  new THREE.MeshStandardMaterial({
    map: runeTex,
    emissiveMap: runeTex,
    emissive: new THREE.Color(0x22c55e),
    emissiveIntensity: 0.65,
    roughness: 0.65,
    metalness: 0.35
  })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const arenaBoundary = new THREE.Mesh(
  new THREE.RingGeometry(38.6, 39.2, 64),
  new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
);
arenaBoundary.rotation.x = -Math.PI / 2;
arenaBoundary.position.y = 0.03;
scene.add(arenaBoundary);

// Floating Multiverse Portal Rings
const portalRings = [];
const portalColors = [0x4ade80, 0x38bdf8, 0xa855f7];
for (let i = 0; i < 6; i++) {
  const angle = (i / 6) * Math.PI * 2;
  const radius = 40.5;
  const pColor = portalColors[i % portalColors.length];

  const portalGroup = new THREE.Group();
  portalGroup.position.set(Math.cos(angle) * radius, 4.4, Math.sin(angle) * radius);
  portalGroup.lookAt(0, 4.4, 0);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.2, 10, 32), new THREE.MeshBasicMaterial({ color: pColor }));
  portalGroup.add(outerRing);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.12, 8, 28), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85 }));
  portalGroup.add(innerRing);
  const coreDisc = new THREE.Mesh(new THREE.CircleGeometry(2.25, 24), new THREE.MeshBasicMaterial({ color: pColor, transparent: true, opacity: 0.2, side: THREE.DoubleSide }));
  portalGroup.add(coreDisc);

  scene.add(portalGroup);
  portalRings.push({ group: portalGroup, outerRing, innerRing, coreDisc, phase: i * 1.1, baseY: 4.4 });
}

// Atmospheric Floating Embers
const emberCount = 220;
const emberPositions = new Float32Array(emberCount * 3);
const emberColors = new Float32Array(emberCount * 3);
const emberSpeeds = [];
const palette = [new THREE.Color(0x4ade80), new THREE.Color(0x38bdf8), new THREE.Color(0xfacc15)];
for (let i = 0; i < emberCount; i++) {
  emberPositions[i * 3] = (Math.random() - 0.5) * 84;
  emberPositions[i * 3 + 1] = Math.random() * 10 + 0.3;
  emberPositions[i * 3 + 2] = (Math.random() - 0.5) * 84;
  const col = palette[i % palette.length];
  emberColors[i * 3] = col.r;
  emberColors[i * 3 + 1] = col.g;
  emberColors[i * 3 + 2] = col.b;
  emberSpeeds.push({ vy: 0.015 + Math.random() * 0.03, drift: Math.random() * Math.PI * 2 });
}
const emberGeo = new THREE.BufferGeometry();
emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3));
emberGeo.setAttribute('color', new THREE.BufferAttribute(emberColors, 3));
const emberField = new THREE.Points(
  emberGeo,
  new THREE.PointsMaterial({
    size: 0.95,
    map: createSoftGlowTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);
scene.add(emberField);

// --- Build 3D Player Model: Doctor Doom (Dynamic Skins + Animated Aura) ---
const playerGroup = new THREE.Group();
const doomArmorMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.88 });
const doomCloakMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5, metalness: 0.2 });
const doomGoldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.85 });
const doomGlowMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });

const doomTunic = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.85, 1.3, 8), doomCloakMat);
doomTunic.position.y = 0.65;
doomTunic.castShadow = true;
playerGroup.add(doomTunic);

const doomChest = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.55, 0.95, 8), doomArmorMat);
doomChest.position.y = 1.6;
doomChest.castShadow = true;
playerGroup.add(doomChest);

const doomCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), doomGlowMat);
doomCore.position.set(0, 1.65, 0.55);
playerGroup.add(doomCore);

const doomCape = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.85, 0.16), doomCloakMat);
doomCape.position.set(0, 1.15, -0.56);
doomCape.rotation.x = 0.15;
playerGroup.add(doomCape);

[-0.56, 0.56].forEach((sx) => {
  const clasp = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 12), doomGoldMat);
  clasp.rotation.x = Math.PI / 2;
  clasp.position.set(sx, 1.98, 0.34);
  playerGroup.add(clasp);
});

const doomHood = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.05, 8), doomCloakMat);
doomHood.position.set(0, 2.55, -0.08);
doomHood.rotation.x = -0.15;
playerGroup.add(doomHood);

const doomMask = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46), doomArmorMat);
doomMask.position.set(0, 2.38, 0.08);
playerGroup.add(doomMask);

const doomVisor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.42), doomGlowMat);
doomVisor.position.set(0, 2.42, 0.36);
playerGroup.add(doomVisor);

// Mythic God Emperor Halo + Animated Vortex Ring
const mythicHalo = new THREE.Mesh(
  new THREE.TorusGeometry(0.95, 0.07, 8, 24),
  new THREE.MeshBasicMaterial({ color: 0xfef08a })
);
mythicHalo.position.set(0, 2.8, -0.2);
mythicHalo.visible = false;
playerGroup.add(mythicHalo);

const vortexAuraMesh = new THREE.Mesh(
  new THREE.TorusGeometry(1.55, 0.09, 8, 28),
  new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.75 })
);
vortexAuraMesh.rotation.x = Math.PI / 2;
vortexAuraMesh.position.y = 0.14;
vortexAuraMesh.visible = false;
playerGroup.add(vortexAuraMesh);

scene.add(playerGroup);

const orbitalGroup = new THREE.Group();
scene.add(orbitalGroup);

// Shared Geometries & Dynamic Bolt Materials
const boltCoreGeo = new THREE.SphereGeometry(0.42, 10, 10);
const boltAuraGeo = new THREE.SphereGeometry(0.68, 10, 10);
const boltCoreMat = new THREE.MeshBasicMaterial({ color: 0xbbf7d0 });
const boltAuraMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.45 });
const gemGeo = new THREE.OctahedronGeometry(0.46);
const gemAuraGeo = new THREE.OctahedronGeometry(0.66);
const particleGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
const trailSphereGeo = new THREE.SphereGeometry(0.38, 8, 8);
const enemyBoltGeo = new THREE.SphereGeometry(0.34, 8, 8);

function applyDoomSkinVisuals() {
  const skin = SKINS[save.equippedSkin] || SKINS.classic;
  doomCloakMat.color.setHex(skin.cloak);
  doomArmorMat.color.setHex(skin.armor);
  doomGlowMat.color.setHex(skin.visor);
  doomGlow.color.setHex(skin.bolt);
  boltCoreMat.color.setHex(skin.bolt);
  boltAuraMat.color.setHex(skin.visor);
  mythicHalo.visible = !!skin.hasHalo;
  vortexAuraMesh.visible = save.equippedAnimEffects.includes('emerald_vortex');
}

// --- Game Runtime State ---
let selectedStage = Math.min(save.unlockedStage, STAGES.length);
let gameRunning = false;
let paused = false;
let currentStageCfg = getStageConfig(1);
let kills = 0;
let level = 1;
let xp = 0;
let xpNext = 50;
let timeLeft = 60;
let elapsedFrames = 0;
let bossSpawned = false;
let bossEntity = null;
let shake = 0;
let hitStop = 0;
let playerInvuln = 0;
let reviveUsed = false;

const COMBO_WINDOW_FRAMES = 210;
let comboCount = 0;
let comboTimer = 0;
let comboMultiplier = 1;
let maxCombo = 0;
let maxComboMult = 1;

const stats = {
  hp: 100,
  maxHp: 100,
  speed: 0.22,
  fireRate: 24,
  multiShot: 1,
  damage: 35,
  orbitals: 0,
  shockwaveCooldown: 0,
  shockwaveMaxCd: 180,
  shockwaveRadius: 10.5,
  doomArcLevel: 0,
  doomArcTimer: 0,
  allyPower: 1.0
};

let enemies = [];
let allies = [];
let bullets = [];
let enemyBullets = [];
let xpGems = [];
let particles = [];
let shockwaveRings = [];
let lightningStrikes = [];
let trails = [];
let keys = {};
let frame = 0;

// FPS Tracker
let fpsFrames = 0;
let fpsLastTime = performance.now();

// --- UI References ---
const hubTopbar = document.getElementById('hub-topbar');
const hubScreen = document.getElementById('hub-screen');
const hud = document.getElementById('hud');
const endScreen = document.getElementById('end-screen');
const upgradeModal = document.getElementById('upgrade-modal');
const cardsContainer = document.getElementById('cards-container');
const pauseModal = document.getElementById('pause-modal');
const settingsModal = document.getElementById('settings-modal');
const armoryModal = document.getElementById('armory-modal');
const passModal = document.getElementById('pass-modal');
const storeModal = document.getElementById('store-modal');
const reviveModal = document.getElementById('revive-modal');
const sdkSimModal = document.getElementById('sdk-sim-modal');

const damageLayer = document.getElementById('damage-layer');
const nameplateLayer = document.getElementById('nameplate-layer');
const mobileControls = document.getElementById('mobile-controls');
const joystickZone = document.getElementById('joystick-zone');
const joystickBase = document.getElementById('joystick-base');
const joystickKnob = document.getElementById('joystick-knob');
const shockwaveBtn = document.getElementById('shockwave-btn');
const swCdText = document.getElementById('sw-cd-text');
const shockwaveHud = document.getElementById('shockwave-hud');
const shockwaveHudText = document.getElementById('shockwave-hud-text');
const comboHud = document.getElementById('combo-hud');
const comboMultEl = document.getElementById('combo-mult');
const comboTierEl = document.getElementById('combo-tier');
const comboCountEl = document.getElementById('combo-count');
const comboBarEl = document.getElementById('combo-bar');
const copyScoreBtn = document.getElementById('copy-score-btn');
const factionBadge = document.getElementById('faction-badge');
const factionToast = document.getElementById('faction-toast');
const toastTitle = document.getElementById('toast-title');
const toastRoster = document.getElementById('toast-roster');
const teamDoomChips = document.getElementById('team-doom-chips');
const fpsCounterEl = document.getElementById('fps-counter');

// --- Apply Display / Audio / Graphics Settings ---
function applySettingsToEngine() {
  const s = save.settings;
  const qScale = s.gfxQuality === 'low' ? 0.75 : s.gfxQuality === 'medium' ? 1.0 : Math.min(window.devicePixelRatio, 2);
  renderer.setPixelRatio(qScale);
  renderer.shadowMap.enabled = !!s.shadows && s.gfxQuality !== 'low';
  dirLight.castShadow = renderer.shadowMap.enabled;
  emberField.visible = !!s.embers && s.gfxQuality !== 'low';

  camera.fov = s.camZoom === 'wide' ? 60 : 50;
  camera.updateProjectionMatrix();

  if (!s.nameplates) nameplateLayer.innerHTML = '';
  fpsCounterEl.classList.toggle('hidden', !s.showFps);

  // Sync Settings UI inputs
  document.getElementById('set-cam-zoom').value = s.camZoom;
  document.getElementById('set-dmg-nums').checked = s.dmgNums;
  document.getElementById('set-nameplates').checked = s.nameplates;
  document.getElementById('set-fps').checked = s.showFps;
  document.getElementById('set-master-vol').value = s.masterVol;
  document.getElementById('set-sfx-vol').value = s.sfxVol;
  document.getElementById('set-mute').checked = s.muted;
  document.getElementById('set-gfx-quality').value = s.gfxQuality;
  document.getElementById('set-shadows').checked = s.shadows;
  document.getElementById('set-embers').checked = s.embers;
}

// Settings Event Bindings
[
  ['set-cam-zoom', 'camZoom', 'value'],
  ['set-dmg-nums', 'dmgNums', 'checked'],
  ['set-nameplates', 'nameplates', 'checked'],
  ['set-fps', 'showFps', 'checked'],
  ['set-master-vol', 'masterVol', 'number'],
  ['set-sfx-vol', 'sfxVol', 'number'],
  ['set-mute', 'muted', 'checked'],
  ['set-gfx-quality', 'gfxQuality', 'value'],
  ['set-shadows', 'shadows', 'checked'],
  ['set-embers', 'embers', 'checked']
].forEach(([elId, key, mode]) => {
  document.getElementById(elId).addEventListener('input', (e) => {
    save.settings[key] = mode === 'checked' ? e.target.checked : mode === 'number' ? Number(e.target.value) : e.target.value;
    writeSave();
    applySettingsToEngine();
  });
});

// Touch Detection
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
  document.body.classList.add('is-touch');
}

// Desktop Keyboard Listeners
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (gameRunning && (e.code === 'Space' || e.code.startsWith('Arrow'))) e.preventDefault();
  if (e.code === 'Escape' && gameRunning) {
    if (!settingsModal.classList.contains('hidden')) closeSettings();
    else if (paused && !pauseModal.classList.contains('hidden')) resumeGame();
    else if (!paused) openPauseMenu();
  }
  if (e.code === 'Space' && gameRunning && !paused) triggerShockwave();
});
window.addEventListener('keyup', (e) => (keys[e.key.toLowerCase()] = false));
window.addEventListener('blur', () => {
  keys = {};
  resetJoystick();
});

// Virtual Joystick
const JOY_MAX_RADIUS = 42;
let joystickTouchId = null;
let joyX = 0;
let joyZ = 0;

function resetJoystick() {
  joystickTouchId = null;
  joyX = 0;
  joyZ = 0;
  joystickKnob.style.transform = 'translate(0px, 0px)';
}

function updateJoystickFromTouch(touch) {
  const rect = joystickBase.getBoundingClientRect();
  const dx = touch.clientX - (rect.left + rect.width / 2);
  const dy = touch.clientY - (rect.top + rect.height / 2);
  const dist = Math.hypot(dx, dy);
  const clamped = Math.min(dist, JOY_MAX_RADIUS);
  const angle = Math.atan2(dy, dx);
  joystickKnob.style.transform = `translate(${Math.cos(angle) * clamped}px, ${Math.sin(angle) * clamped}px)`;
  const norm = clamped / JOY_MAX_RADIUS;
  if (norm < 0.14) {
    joyX = 0; joyZ = 0;
  } else {
    joyX = Math.cos(angle) * norm;
    joyZ = Math.sin(angle) * norm;
  }
}

joystickZone.addEventListener('touchstart', (e) => {
  document.body.classList.add('is-touch');
  if (!gameRunning || paused) return;
  e.preventDefault();
  if (joystickTouchId === null && e.changedTouches.length > 0) {
    const t = e.changedTouches[0];
    joystickTouchId = t.identifier;
    updateJoystickFromTouch(t);
  }
}, { passive: false });

joystickZone.addEventListener('touchmove', (e) => {
  if (joystickTouchId === null) return;
  e.preventDefault();
  for (let i = 0; i < e.changedTouches.length; i++) {
    if (e.changedTouches[i].identifier === joystickTouchId) {
      updateJoystickFromTouch(e.changedTouches[i]);
      break;
    }
  }
}, { passive: false });

function handleJoystickEnd(e) {
  if (joystickTouchId === null) return;
  for (let i = 0; i < e.changedTouches.length; i++) {
    if (e.changedTouches[i].identifier === joystickTouchId) {
      resetJoystick();
      break;
    }
  }
}
joystickZone.addEventListener('touchend', handleJoystickEnd);
joystickZone.addEventListener('touchcancel', handleJoystickEnd);

shockwaveBtn.addEventListener('touchstart', (e) => {
  document.body.classList.add('is-touch');
  e.preventDefault();
  e.stopPropagation();
  if (gameRunning && !paused) triggerShockwave();
}, { passive: false });
shockwaveBtn.addEventListener('click', (e) => {
  e.preventDefault();
  if (gameRunning && !paused) triggerShockwave();
});

// --- Announced Marvel Hero Definitions ---
const HERO_DEFS = {
  cap: { name: 'CAPTAIN AMERICA', color: 0x1d4ed8, accent: 0xef4444, ring: 0xf8fafc, scale: 1.04, speed: 0.085, hp: 48, hasShield: true, throwsShield: true },
  ironman: { name: 'IRON MAN', color: 0xdc2626, accent: 0xfacc15, ring: 0x38bdf8, scale: 1.0, speed: 0.092, hp: 44, firesProj: 'repulsor', arcCore: true },
  thor: { name: 'THOR', color: 0x475569, accent: 0xb91c1c, ring: 0xfacc15, scale: 1.22, speed: 0.072, hp: 68, hasLightning: true, hasCape: 0xb91c1c },
  shangchi: { name: 'SHANG-CHI', color: 0xb91c1c, accent: 0xfacc15, ring: 0xfde047, scale: 0.98, speed: 0.11, hp: 42, tenRings: true },
  sentry: { name: 'SENTRY', color: 0xfacc15, accent: 0x1e3a8a, ring: 0xfef08a, scale: 1.15, speed: 0.112, hp: 65, dashes: true, trailColor: 0xfde047, hasCape: 0x1e3a8a },
  bucky: { name: 'WINTER SOLDIER', color: 0x1e293b, accent: 0x94a3b8, ring: 0xef4444, scale: 1.0, speed: 0.09, hp: 48, firesProj: 'bullet', metalArm: true },
  ghost: { name: 'GHOST', color: 0xe2e8f0, accent: 0x38bdf8, ring: 0x67e8f9, scale: 0.94, speed: 0.108, hp: 36, teleports: true, translucent: true },
  usagent: { name: 'U.S. AGENT', color: 0x1e293b, accent: 0xdc2626, ring: 0xf8fafc, scale: 1.05, speed: 0.088, hp: 54, hasShield: true },
  reed: { name: 'MR. FANTASTIC', color: 0x2563eb, accent: 0xf8fafc, ring: 0x93c5fd, scale: 1.0, speed: 0.102, hp: 48 },
  sue: { name: 'INVISIBLE WOMAN', color: 0x3b82f6, accent: 0xe0f2fe, ring: 0xbae6fd, scale: 0.96, speed: 0.09, hp: 58, forceField: true },
  torch: { name: 'HUMAN TORCH', color: 0xf97316, accent: 0xfacc15, ring: 0xfb923c, scale: 0.98, speed: 0.112, hp: 42, firesProj: 'fireball', trailColor: 0xf97316, dashes: true },
  thing: { name: 'THE THING', color: 0xd97706, accent: 0x78350f, ring: 0x2563eb, scale: 1.38, speed: 0.068, hp: 95 },
  cyclops: { name: 'CYCLOPS', color: 0x1d4ed8, accent: 0xfacc15, ring: 0xef4444, scale: 1.0, speed: 0.088, hp: 46, firesProj: 'optic', rubyVisor: true },
  gambit: { name: 'GAMBIT', color: 0x78350f, accent: 0xa855f7, ring: 0xf472b6, scale: 0.98, speed: 0.096, hp: 44, firesProj: 'card' },
  nightcrawler: { name: 'NIGHTCRAWLER', color: 0x312e81, accent: 0x9333ea, ring: 0xc084fc, scale: 0.94, speed: 0.11, hp: 38, teleports: true, trailColor: 0xa855f7 },
  panther: { name: 'BLACK PANTHER', color: 0x18181b, accent: 0x7c3aed, ring: 0xa855f7, scale: 1.0, speed: 0.118, hp: 52, dashes: true, trailColor: 0x8b5cf6 },
  void: { name: 'THE VOID (SENTRY)', color: 0x18181b, accent: 0xfacc15, ring: 0xa855f7, scale: 2.75, speed: 0.058, hp: 1200, hasLightning: true, hasCape: 0x581c87 }
};

// --- Hub, Armory, Pass, Store UI Rendering ---
function refreshTopCurrencies() {
  document.getElementById('shards-val').textContent = save.shards.toLocaleString();
  document.getElementById('crystals-val').textContent = save.crystals.toLocaleString();

  // Check if any Pass reward is claimable
  const currentTier = Math.min(10, Math.floor(save.passXP / 100) + 1);
  const hasClaimable = PASS_TIERS.some((pt) => {
    if (pt.tier > currentTier) return false;
    if (!save.claimedFreeTiers.includes(pt.tier)) return true;
    if (save.elitePassOwned && !save.claimedPaidTiers.includes(pt.tier)) return true;
    return false;
  });
  document.getElementById('pass-badge-dot').classList.toggle('hidden', !hasClaimable);
}

function renderHub() {
  refreshTopCurrencies();
  const cfg = getStageConfig(selectedStage);
  document.getElementById('selected-lvl-title').textContent = `LVL ${cfg.stage}: ${cfg.title}`;
  document.getElementById('lvl-badge-num').textContent = `STAGE ${cfg.stage}`;
  document.getElementById('selected-lvl-faction').textContent = `VS: ${cfg.roster}`;
  document.getElementById('selected-lvl-diff').textContent = `DIFFICULTY: ${cfg.diff}x`;
  document.getElementById('selected-lvl-reward').textContent = `REWARD: +${cfg.rewardShards} Shards`;
  const stars = save.stageStars[cfg.stage] || 0;
  document.getElementById('selected-lvl-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);

  document.getElementById('prev-lvl-btn').disabled = selectedStage <= 1;
  document.getElementById('next-lvl-btn').disabled = selectedStage >= save.unlockedStage;

  let chips = '<span class="ally-chip doom">DOOM</span>';
  save.activeSquad.forEach((id) => {
    chips += `<span class="ally-chip ${id}">${id.toUpperCase()}</span>`;
  });
  document.getElementById('hub-squad-chips').innerHTML = chips;
}

document.getElementById('prev-lvl-btn').onclick = () => {
  if (selectedStage > 1) { selectedStage--; renderHub(); }
};
document.getElementById('next-lvl-btn').onclick = () => {
  if (selectedStage < save.unlockedStage) { selectedStage++; renderHub(); }
};

// Armory Rendering
let currentArmoryTab = 'abilities';
function renderArmory() {
  refreshTopCurrencies();
  const container = document.getElementById('armory-content');
  container.innerHTML = '';

  if (currentArmoryTab === 'abilities') {
    const abList = [
      { key: 'bolt', title: 'Mystic Plasma Bolt', desc: 'Increases base bolt damage & adds multi-shot at Lv.3 & Lv.6.', baseCost: 110, max: 8 },
      { key: 'reactor', title: 'Latverian Reactor', desc: 'Increases Doctor Doom attack fire rate.', baseCost: 120, max: 6 },
      { key: 'armor', title: 'Titanium Nano-Armor', desc: 'Boosts Max HP (+20/lvl) and movement speed.', baseCost: 100, max: 8 },
      { key: 'shockwave', title: 'Mystic Shockwave', desc: 'Boosts shockwave damage, radius, and cuts cooldown.', baseCost: 130, max: 6 },
      { key: 'arc', title: 'Fingers of Doom (Lightning)', desc: 'Unlocks automatic emerald arc-lightning chains.', baseCost: 180, max: 5 }
    ];
    abList.forEach((ab) => {
      const lv = save.upgrades[ab.key] || 0;
      const maxed = lv >= ab.max;
      const cost = ab.baseCost * (lv + 1);
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `
        <div>
          <div class="item-top"><span class="item-title">${ab.title}</span><span class="item-tag">LV ${lv}/${ab.max}</span></div>
          <div class="item-desc">${ab.desc}</div>
        </div>
        <div class="item-actions">
          <button ${maxed || save.shards < cost ? 'disabled' : ''}>${maxed ? 'MAXED' : `UPGRADE (${cost} ✦)`}</button>
        </div>`;
      card.querySelector('button').onclick = () => {
        if (maxed || save.shards < cost) return;
        save.shards -= cost;
        save.upgrades[ab.key] = lv + 1;
        writeSave();
        playTone(620, 'triangle', 0.14, 0.08, 880);
        renderArmory();
      };
      container.appendChild(card);
    });
  } else if (currentArmoryTab === 'squad') {
    Object.entries(ALLY_CATALOG).forEach(([id, info]) => {
      const unlocked = save.alliesUnlocked.includes(id);
      const active = save.activeSquad.includes(id);
      const lv = save.allyLevels[id] || 1;
      const upgCost = 140 * lv;
      const card = document.createElement('div');
      card.className = `item-card ${unlocked ? '' : 'epic'}`;
      card.innerHTML = `
        <div>
          <div class="item-top"><span class="item-title">${info.name}</span><span class="item-tag ${unlocked ? '' : 'gold'}">${unlocked ? `LV ${lv}` : 'LOCKED'}</span></div>
          <div class="item-desc"><strong>${info.role}</strong> — ${info.desc}</div>
        </div>
        <div class="item-actions"></div>`;
      const actDiv = card.querySelector('.item-actions');

      if (!unlocked) {
        if (info.costShards > 0) {
          const b1 = document.createElement('button');
          b1.textContent = `${info.costShards} ✦`;
          b1.disabled = save.shards < info.costShards;
          b1.onclick = () => {
            save.shards -= info.costShards;
            unlockAlly(id);
            writeSave();
            renderArmory(); renderHub();
          };
          actDiv.appendChild(b1);
        }
        const b2 = document.createElement('button');
        b2.className = 'btn-secondary';
        b2.textContent = `${info.costCrystals} 💎`;
        b2.disabled = save.crystals < info.costCrystals;
        b2.onclick = () => {
          save.crystals -= info.costCrystals;
          unlockAlly(id);
          writeSave();
          renderArmory(); renderHub();
        };
        actDiv.appendChild(b2);
      } else {
        const eqBtn = document.createElement('button');
        eqBtn.className = active ? 'btn-outline' : '';
        eqBtn.textContent = active ? 'DEPLOYED ✓' : 'DEPLOY';
        eqBtn.onclick = () => {
          if (active) {
            if (save.activeSquad.length > 1) {
              save.activeSquad = save.activeSquad.filter((x) => x !== id);
            }
          } else {
            if (save.activeSquad.length >= 3) save.activeSquad.shift();
            save.activeSquad.push(id);
          }
          writeSave();
          renderArmory(); renderHub();
        };
        actDiv.appendChild(eqBtn);

        const upBtn = document.createElement('button');
        upBtn.textContent = `LVL UP (${upgCost} ✦)`;
        upBtn.disabled = save.shards < upgCost;
        upBtn.onclick = () => {
          save.shards -= upgCost;
          save.allyLevels[id] = lv + 1;
          writeSave();
          playTone(640, 'triangle', 0.14, 0.08, 920);
          renderArmory();
        };
        actDiv.appendChild(upBtn);
      }
      container.appendChild(card);
    });
  } else {
    // Skins & Animations
    Object.entries(SKINS).forEach(([id, sk]) => {
      const owned = save.unlockedSkins.includes(id);
      const equipped = save.equippedSkin === id;
      const card = document.createElement('div');
      card.className = `item-card ${sk.rarity === 'MYTHIC' ? 'mythic' : sk.rarity === 'EPIC' ? 'epic' : ''}`;
      const c1 = `#${sk.cloak.toString(16).padStart(6, '0')}`;
      const c2 = `#${sk.armor.toString(16).padStart(6, '0')}`;
      card.innerHTML = `
        <div>
          <div class="item-top"><span class="item-title">${sk.name}</span><span class="item-tag ${sk.rarity === 'MYTHIC' ? 'gold' : 'cyan'}">${sk.rarity}</span></div>
          <div class="skin-swatch" style="background:linear-gradient(90deg, ${c1}, ${c2}); margin:6px 0;"></div>
          <div class="item-desc">${sk.desc}</div>
        </div>
        <div class="item-actions"></div>`;
      const act = card.querySelector('.item-actions');
      const btn = document.createElement('button');
      if (owned) {
        btn.className = equipped ? 'btn-outline' : '';
        btn.textContent = equipped ? 'EQUIPPED ✓' : 'EQUIP SKIN';
        btn.onclick = () => {
          save.equippedSkin = id;
          applyDoomSkinVisuals();
          writeSave();
          renderArmory();
        };
      } else if (sk.costShards > 0) {
        btn.textContent = `BUY (${sk.costShards} ✦)`;
        btn.disabled = save.shards < sk.costShards;
        btn.onclick = () => {
          save.shards -= sk.costShards;
          unlockSkin(id);
          writeSave();
          renderArmory();
        };
      } else {
        btn.className = 'btn-secondary';
        btn.textContent = `BUY (${sk.costCrystals} 💎)`;
        btn.disabled = save.crystals < sk.costCrystals;
        btn.onclick = () => {
          save.crystals -= sk.costCrystals;
          unlockSkin(id);
          writeSave();
          renderArmory();
        };
      }
      act.appendChild(btn);
      container.appendChild(card);
    });

    // Animated Cosmetics Section
    Object.entries(ANIM_EFFECTS).forEach(([id, fx]) => {
      const owned = save.unlockedAnimEffects.includes(id);
      const eq = save.equippedAnimEffects.includes(id);
      const card = document.createElement('div');
      card.className = 'item-card epic';
      card.innerHTML = `
        <div>
          <div class="item-top"><span class="item-title">${fx.name}</span><span class="item-tag gold">ELITE FX</span></div>
          <div class="item-desc">${fx.desc}</div>
        </div>
        <div class="item-actions"></div>`;
      const btn = document.createElement('button');
      if (!owned) {
        btn.textContent = 'UNLOCK IN ELITE PASS';
        btn.disabled = true;
      } else {
        btn.className = eq ? 'btn-outline' : '';
        btn.textContent = eq ? 'ACTIVE ✓' : 'ACTIVATE FX';
        btn.onclick = () => {
          if (eq) save.equippedAnimEffects = save.equippedAnimEffects.filter((x) => x !== id);
          else save.equippedAnimEffects.push(id);
          applyDoomSkinVisuals();
          writeSave();
          renderArmory();
        };
      }
      card.querySelector('.item-actions').appendChild(btn);
      container.appendChild(card);
    });
  }
}

document.querySelectorAll('[data-armory-tab]').forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll('[data-armory-tab]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentArmoryTab = btn.dataset.armoryTab;
    renderArmory();
  };
});

// Elite Pass Rendering
function renderPass() {
  refreshTopCurrencies();
  const currentTier = Math.min(10, Math.floor(save.passXP / 100) + 1);
  const xpInTier = save.passXP % 100;
  document.getElementById('pass-tier-num').textContent = currentTier;
  document.getElementById('pass-xp-bar').style.width = currentTier >= 10 && save.passXP >= 900 ? '100%' : `${xpInTier}%`;
  document.getElementById('pass-xp-label').textContent = `${xpInTier} / 100 PASS XP`;

  const unlockBtn = document.getElementById('unlock-elite-pass-btn');
  if (save.elitePassOwned) {
    unlockBtn.textContent = 'ELITE PASS ACTIVE 👑';
    unlockBtn.disabled = true;
  } else {
    unlockBtn.textContent = 'UNLOCK ELITE PASS (350 💎)';
    unlockBtn.disabled = false;
  }

  const list = document.getElementById('pass-tiers-list');
  list.innerHTML = '';

  PASS_TIERS.forEach((pt) => {
    const unlocked = currentTier >= pt.tier;
    const freeClaimed = save.claimedFreeTiers.includes(pt.tier);
    const paidClaimed = save.claimedPaidTiers.includes(pt.tier);

    const row = document.createElement('div');
    row.className = 'pass-tier-row';
    row.innerHTML = `
      <div class="tier-num-box ${unlocked ? '' : 'locked'}"><span>TIER</span><strong>${pt.tier}</strong></div>
      <div class="pass-reward-cell">
        <div><span class="item-tag">FREE</span> <strong style="font-size:0.8rem">${pt.free.label}</strong></div>
        <button class="free-claim-btn"></button>
      </div>
      <div class="pass-reward-cell paid">
        <div><span class="item-tag gold">ELITE PAID</span> <strong style="font-size:0.8rem">${pt.paid.label}</strong></div>
        <button class="paid-claim-btn btn-gold"></button>
      </div>`;

    const fBtn = row.querySelector('.free-claim-btn');
    if (freeClaimed) { fBtn.textContent = 'CLAIMED ✓'; fBtn.disabled = true; }
    else if (!unlocked) { fBtn.textContent = 'LOCKED'; fBtn.disabled = true; }
    else {
      fBtn.textContent = 'CLAIM FREE';
      fBtn.onclick = () => {
        save.claimedFreeTiers.push(pt.tier);
        pt.free.grant();
        writeSave();
        playTone(760, 'sine', 0.16, 0.08, 1080);
        renderPass(); renderHub();
      };
    }

    const pBtn = row.querySelector('.paid-claim-btn');
    if (paidClaimed) { pBtn.textContent = 'CLAIMED ✓'; pBtn.disabled = true; }
    else if (!save.elitePassOwned) { pBtn.textContent = 'ELITE REQUIRED'; pBtn.disabled = true; }
    else if (!unlocked) { pBtn.textContent = 'LOCKED'; pBtn.disabled = true; }
    else {
      pBtn.textContent = 'CLAIM ELITE';
      pBtn.onclick = () => {
        save.claimedPaidTiers.push(pt.tier);
        pt.paid.grant();
        writeSave();
        playTone(880, 'triangle', 0.2, 0.09, 1320);
        renderPass(); renderHub();
      };
    }

    list.appendChild(row);
  });
}

document.getElementById('unlock-elite-pass-btn').onclick = () => {
  if (save.elitePassOwned) return;
  if (save.crystals >= 350) {
    save.crystals -= 350;
    save.elitePassOwned = true;
    writeSave();
    playTone(700, 'triangle', 0.25, 0.1, 1100);
    renderPass();
  } else {
    passModal.classList.add('hidden');
    openStore();
  }
};

// Nexus Store Rendering (Real-Money IAP Crystal Packs + Featured Epic Offers)
function renderStore() {
  refreshTopCurrencies();
  const container = document.getElementById('store-content');
  container.innerHTML = '';

  CRYSTAL_PACKS.forEach((pack) => {
    const card = document.createElement('div');
    card.className = `item-card ${pack.mythic ? 'mythic' : pack.epic ? 'epic' : ''}`;
    card.innerHTML = `
      <div>
        <div class="item-top"><span class="item-title">💎 ${pack.crystals} Crystals</span>${pack.bonus ? `<span class="item-tag gold">${pack.bonus}</span>` : '<span class="item-tag cyan">IAP PACK</span>'}</div>
        <div class="item-desc"><strong>${pack.title}</strong> — Instant Nexus Crystals via real-money IAP checkout.</div>
      </div>
      <div class="item-actions">
        <button class="btn-secondary">${pack.price} (PURCHASE)</button>
      </div>`;
    card.querySelector('button').onclick = () => {
      window.DoomsdayIAPSDK.purchaseProduct(pack.sku, `${pack.title} (${pack.crystals} 💎)`, pack.price, () => {
        save.crystals += pack.crystals;
        writeSave();
        playTone(820, 'sine', 0.22, 0.09, 1240);
        renderStore(); renderHub();
      });
    };
    container.appendChild(card);
  });

  // Direct Elite Pass IAP Shortcut
  if (!save.elitePassOwned) {
    const epCard = document.createElement('div');
    epCard.className = 'item-card mythic';
    epCard.innerHTML = `
      <div>
        <div class="item-top"><span class="item-title">👑 Season 1 Elite Pass</span><span class="item-tag gold">BEST VALUE</span></div>
        <div class="item-desc">Unlocks Paid Tier: God Emperor Doom, Infamous Iron Doom, Magneto &amp; Animated FX.</div>
      </div>
      <div class="item-actions"><button class="btn-gold">$4.99 (UNLOCK PASS)</button></div>`;
    epCard.querySelector('button').onclick = () => {
      window.DoomsdayIAPSDK.purchaseProduct('elite_pass_s1', 'Season 1 Elite Pass', '$4.99', () => {
        save.elitePassOwned = true;
        writeSave();
        renderStore(); renderHub();
      });
    };
    container.appendChild(epCard);
  }

  // Featured Epic Outfits & Characters purchasable with Nexus Crystals
  Object.entries(SKINS).forEach(([id, sk]) => {
    if (sk.costCrystals <= 0) return;
    const owned = save.unlockedSkins.includes(id);
    const card = document.createElement('div');
    card.className = `item-card ${sk.rarity === 'MYTHIC' ? 'mythic' : 'epic'}`;
    card.innerHTML = `
      <div>
        <div class="item-top"><span class="item-title">${sk.name}</span><span class="item-tag gold">${sk.rarity} SKIN</span></div>
        <div class="item-desc">${sk.desc}</div>
      </div>
      <div class="item-actions"><button class="btn-secondary">${owned ? 'OWNED ✓' : `BUY (${sk.costCrystals} 💎)`}</button></div>`;
    const btn = card.querySelector('button');
    btn.disabled = owned || save.crystals < sk.costCrystals;
    btn.onclick = () => {
      if (owned || save.crystals < sk.costCrystals) return;
      save.crystals -= sk.costCrystals;
      unlockSkin(id);
      writeSave();
      playTone(860, 'triangle', 0.2, 0.09, 1280);
      renderStore(); renderHub();
    };
    container.appendChild(card);
  });

  ['loki', 'magneto'].forEach((id) => {
    const info = ALLY_CATALOG[id];
    const owned = save.alliesUnlocked.includes(id);
    const card = document.createElement('div');
    card.className = 'item-card epic';
    card.innerHTML = `
      <div>
        <div class="item-top"><span class="item-title">${info.name}</span><span class="item-tag cyan">SQUAD HERO</span></div>
        <div class="item-desc">${info.desc}</div>
      </div>
      <div class="item-actions"><button class="btn-secondary">${owned ? 'RECRUITED ✓' : `RECRUIT (${info.costCrystals} 💎)`}</button></div>`;
    const btn = card.querySelector('button');
    btn.disabled = owned || save.crystals < info.costCrystals;
    btn.onclick = () => {
      if (owned || save.crystals < info.costCrystals) return;
      save.crystals -= info.costCrystals;
      unlockAlly(id);
      writeSave();
      playTone(860, 'triangle', 0.2, 0.09, 1280);
      renderStore(); renderHub();
    };
    container.appendChild(card);
  });
}

// --- Simulated SDK Modals (Ad & IAP Preview) ---
function openSimulatedAd(placement, onSuccess, onCancel) {
  sdkSimModal.classList.remove('hidden');
  document.getElementById('sdk-sim-badge').textContent = 'REWARDED AD SDK HOOK';
  document.getElementById('sdk-sim-title').textContent = 'MULTIVERSE TRANSMISSION...';
  document.getElementById('sdk-sim-desc').textContent = `Placement: "${placement}" — Reviving in 3s`;
  document.getElementById('sdk-sim-actions').classList.add('hidden');
  const bar = document.getElementById('sdk-sim-bar');
  bar.style.width = '0%';

  let pct = 0;
  const iv = setInterval(() => {
    pct += 5;
    bar.style.width = `${Math.min(100, pct)}%`;
    if (pct >= 100) {
      clearInterval(iv);
      sdkSimModal.classList.add('hidden');
      if (onSuccess) onSuccess();
    }
  }, 120);
}

function openSimulatedPurchase(sku, title, priceLabel, onSuccess, onCancel) {
  sdkSimModal.classList.remove('hidden');
  document.getElementById('sdk-sim-badge').textContent = 'IAP CHECKOUT HOOK';
  document.getElementById('sdk-sim-title').textContent = title;
  document.getElementById('sdk-sim-desc').textContent = `SKU: ${sku} • Price: ${priceLabel} (Demo Mode)`;
  document.getElementById('sdk-sim-bar').style.width = '100%';
  const acts = document.getElementById('sdk-sim-actions');
  acts.classList.remove('hidden');

  document.getElementById('sdk-sim-confirm').onclick = () => {
    sdkSimModal.classList.add('hidden');
    if (onSuccess) onSuccess();
  };
  document.getElementById('sdk-sim-cancel').onclick = () => {
    sdkSimModal.classList.add('hidden');
    if (onCancel) onCancel();
  };
}

// --- Hub & Modal Navigation ---
function openSettings() { settingsModal.classList.remove('hidden'); }
function closeSettings() { settingsModal.classList.add('hidden'); }
function openStore() { renderStore(); storeModal.classList.remove('hidden'); }

document.getElementById('hub-settings-btn').onclick = openSettings;
document.getElementById('ingame-settings-btn').onclick = () => { if (gameRunning && !paused) openPauseMenu(); openSettings(); };
document.getElementById('pause-settings-btn').onclick = openSettings;
document.getElementById('close-settings-btn').onclick = closeSettings;

document.getElementById('nav-armory-btn').onclick = () => { renderArmory(); armoryModal.classList.remove('hidden'); };
document.getElementById('close-armory-btn').onclick = () => { armoryModal.classList.add('hidden'); renderHub(); };

document.getElementById('nav-pass-btn').onclick = () => { renderPass(); passModal.classList.remove('hidden'); };
document.getElementById('close-pass-btn').onclick = () => { passModal.classList.add('hidden'); renderHub(); };

document.getElementById('nav-store-btn').onclick = openStore;
document.getElementById('quick-buy-crystals').onclick = openStore;
document.getElementById('close-store-btn').onclick = () => { storeModal.classList.add('hidden'); renderHub(); };

function openPauseMenu() {
  paused = true;
  resetJoystick();
  mobileControls.classList.add('hidden');
  pauseModal.classList.remove('hidden');
}
function resumeGame() {
  pauseModal.classList.add('hidden');
  paused = false;
  mobileControls.classList.remove('hidden');
}
document.getElementById('pause-btn').onclick = openPauseMenu;
document.getElementById('resume-btn').onclick = resumeGame;
document.getElementById('pause-restart-btn').onclick = () => { pauseModal.classList.add('hidden'); startGame(); };
document.getElementById('pause-hub-btn').onclick = () => { pauseModal.classList.add('hidden'); returnToHub(); };
document.getElementById('end-hub-btn').onclick = returnToHub;
document.getElementById('deploy-btn').onclick = startGame;
document.getElementById('restart-btn').onclick = startGame;
document.getElementById('next-stage-btn').onclick = () => {
  selectedStage = Math.min(save.unlockedStage, selectedStage + 1);
  startGame();
};

function returnToHub() {
  gameRunning = false;
  paused = false;
  clearDynamicEntities();
  playerGroup.position.set(0, 0, 0);
  hud.classList.add('hidden');
  endScreen.classList.add('hidden');
  mobileControls.classList.add('hidden');
  factionToast.classList.add('hidden');
  hubTopbar.classList.remove('hidden');
  hubScreen.classList.remove('hidden');
  renderHub();
}

// --- Combat & Gameplay Helpers ---
function addOrbitalBlade() {
  stats.orbitals++;
  while (orbitalGroup.children.length > 0) orbitalGroup.remove(orbitalGroup.children[0]);
  for (let i = 0; i < stats.orbitals; i++) {
    const blade = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.48),
      new THREE.MeshBasicMaterial({ color: SKINS[save.equippedSkin]?.bolt || 0x4ade80 })
    );
    const angle = (i / stats.orbitals) * Math.PI * 2;
    blade.position.set(Math.cos(angle) * 3.2, 1.2, Math.sin(angle) * 3.2);
    orbitalGroup.add(blade);
  }
}

function createUnitTag(text, cls) {
  const el = document.createElement('div');
  el.className = `unit-tag ${cls}`;
  el.textContent = text;
  nameplateLayer.appendChild(el);
  return el;
}

function refreshTeamDoomChips() {
  let html = '<span class="ally-chip doom">DOOM</span>';
  allies.forEach((a) => {
    html += `<span class="ally-chip ${a.type}">${a.shortName}</span>`;
  });
  teamDoomChips.innerHTML = html;
}

function spawnTeamDoomAlly(type) {
  const group = new THREE.Group();
  let shortName = '';
  let tagClass = 'ally';
  let scale = 1.0;

  if (type === 'hulk') {
    shortName = 'HULK';
    scale = 1.38;
    const hulkSkin = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45, metalness: 0.15 });
    const hulkShorts = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.6 });
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 0.85, 8), hulkShorts);
    legs.position.y = 0.45; group.add(legs);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.25, 0.95), hulkSkin);
    torso.position.y = 1.45; torso.castShadow = true; group.add(torso);
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46), hulkSkin);
    head.position.y = 2.38; group.add(head);
    const aura = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.08, 8, 24), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
    aura.rotation.x = Math.PI / 2; aura.position.y = 0.15; group.add(aura);
  } else if (type === 'wanda') {
    shortName = 'WANDA';
    tagClass = 'wanda-tag';
    const wandaRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.3 });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.9, 8), wandaRed);
    body.position.y = 0.95; body.castShadow = true; group.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), new THREE.MeshStandardMaterial({ color: 0xfecdd3 }));
    head.position.y = 2.05; group.add(head);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 6, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    crown.position.set(0, 2.3, 0.15); group.add(crown);
    const hexRing = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.07, 8, 24), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    hexRing.rotation.x = Math.PI / 2; hexRing.position.y = 0.15; group.add(hexRing);
  } else if (type === 'loki') {
    shortName = 'LOKI';
    const lokiGreen = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35, metalness: 0.4 });
    const lokiGold = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.9 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.72, 1.85, 8), lokiGreen);
    body.position.y = 0.95; group.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), lokiGold);
    head.position.y = 2.05; group.add(head);
    [-0.28, 0.28].forEach((hx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.65, 6), lokiGold);
      horn.position.set(hx, 2.48, 0.1);
      horn.rotation.z = hx < 0 ? 0.35 : -0.35;
      group.add(horn);
    });
  } else if (type === 'magneto') {
    shortName = 'MAGNETO';
    const magPurple = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.3, metalness: 0.6 });
    const magRed = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35, metalness: 0.5 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.72, 1.9, 8), magRed);
    body.position.y = 0.95; group.add(body);
    const helmet = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44), magPurple);
    helmet.position.y = 2.1; group.add(helmet);
    const magRing = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.08, 8, 24), new THREE.MeshBasicMaterial({ color: 0xc084fc }));
    magRing.rotation.x = Math.PI / 2; magRing.position.y = 1.1; group.add(magRing);
  }

  const angle = Math.random() * Math.PI * 2;
  group.position.set(Math.cos(angle) * 3.5, 0, Math.sin(angle) * 3.5);
  scene.add(group);

  const tagEl = createUnitTag(shortName, tagClass);
  allies.push({
    type,
    shortName,
    mesh: group,
    tagEl,
    heightOffset: 2.7 * scale,
    cooldown: 35,
    orbitPhase: allies.length * 2.1,
    levelScale: 1 + ((save.allyLevels[type] || 1) - 1) * 0.25
  });
  refreshTeamDoomChips();
}

function spawnShockwaveRing(pos, primaryColor = 0x4ade80, secondaryColor = 0x86efac, maxScale = 10.5) {
  const ringGroup = new THREE.Group();
  ringGroup.position.set(pos.x, 0.45, pos.z);
  const flatRingMat = new THREE.MeshBasicMaterial({ color: primaryColor, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
  const flatRing = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.25, 40), flatRingMat);
  flatRing.rotation.x = -Math.PI / 2;
  ringGroup.add(flatRing);

  const torusMat = new THREE.MeshBasicMaterial({ color: secondaryColor, transparent: true, opacity: 0.85 });
  const torus = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.14, 8, 40), torusMat);
  torus.rotation.x = Math.PI / 2;
  ringGroup.add(torus);

  scene.add(ringGroup);
  shockwaveRings.push({ group: ringGroup, mats: [flatRingMat, torusMat], life: 24, maxLife: 24, maxScale });
}

function updateShockwaveUI() {
  if (stats.shockwaveCooldown <= 0) {
    shockwaveBtn.classList.remove('cooldown');
    swCdText.textContent = 'READY';
    shockwaveHud.classList.add('ready');
    shockwaveHudText.textContent = 'SPACE: MYSTIC SHOCKWAVE READY';
  } else {
    const secs = (stats.shockwaveCooldown / 60).toFixed(1);
    shockwaveBtn.classList.add('cooldown');
    swCdText.textContent = `${secs}s`;
    shockwaveHud.classList.remove('ready');
    shockwaveHudText.textContent = `SHOCKWAVE: ${secs}s`;
  }
}

function triggerShockwave(freeCast = false) {
  if (!freeCast && stats.shockwaveCooldown > 0) return;
  if (!freeCast) stats.shockwaveCooldown = stats.shockwaveMaxCd;
  shake = Math.max(shake, 0.68);
  playTone(180, 'sawtooth', 0.45, 0.15);

  const useCrimson = save.equippedAnimEffects.includes('crimson_shock');
  const col1 = useCrimson ? 0xf43f5e : (SKINS[save.equippedSkin]?.bolt || 0x4ade80);
  const col2 = useCrimson ? 0xfde047 : 0x86efac;

  spawnBurst(playerGroup.position, col1, 26);
  spawnShockwaveRing(playerGroup.position, col1, col2, stats.shockwaveRadius);
  updateShockwaveUI();

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    const eb = enemyBullets[i];
    const d = Math.hypot(eb.mesh.position.x - playerGroup.position.x, eb.mesh.position.z - playerGroup.position.z);
    if (d < stats.shockwaveRadius + 1) {
      spawnBurst(eb.mesh.position, col1, 4);
      scene.remove(eb.mesh);
      enemyBullets.splice(i, 1);
    }
  }

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    const dist = Math.hypot(e.mesh.position.x - playerGroup.position.x, e.mesh.position.z - playerGroup.position.z);
    if (dist < stats.shockwaveRadius) {
      if (dist > 0.001) {
        e.mesh.position.x += ((e.mesh.position.x - playerGroup.position.x) / dist) * 5.2;
        e.mesh.position.z += ((e.mesh.position.z - playerGroup.position.z) / dist) * 5.2;
      }
      damageEnemy(e, stats.damage * (1.45 + (save.upgrades.shockwave - 1) * 0.2));
    }
  }
}

function spawnFloatingDamage(worldPos, label, clsName = '') {
  if (!save.settings.dmgNums) return;
  const vec = worldPos.clone();
  vec.y += 1.5;
  vec.project(camera);
  if (vec.z > 1) return;
  const x = (vec.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-(vec.y * 0.5) + 0.5) * window.innerHeight;
  const el = document.createElement('div');
  el.className = `dmg-num ${clsName}`.trim();
  el.textContent = typeof label === 'number' ? Math.round(label) : label;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  damageLayer.appendChild(el);
  setTimeout(() => el.remove(), 700);
}

function spawnBurst(pos, colorHex, count = 10) {
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  const c = save.settings.gfxQuality === 'low' ? Math.ceil(count / 2) : count;
  for (let i = 0; i < c; i++) {
    const m = new THREE.Mesh(particleGeo, mat);
    m.position.copy(pos);
    m.position.y += 1;
    scene.add(m);
    particles.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * 0.42, Math.random() * 0.38, (Math.random() - 0.5) * 0.42),
      life: 24
    });
  }
}

// --- Combo System ---
function getComboTier(count) {
  if (count >= 12) return { mult: 5, label: 'DOOM STREAK', cls: 'tier-5' };
  if (count >= 6) return { mult: 3, label: 'STREAK', cls: 'tier-3' };
  if (count >= 3) return { mult: 2, label: 'STREAK', cls: 'tier-2' };
  return { mult: 1, label: '', cls: '' };
}

function updateComboHUD(pulse = false) {
  if (comboCount < 3) {
    comboHud.classList.add('hidden');
    return;
  }
  const tier = getComboTier(comboCount);
  comboHud.classList.remove('hidden', 'tier-2', 'tier-3', 'tier-5');
  if (tier.cls) comboHud.classList.add(tier.cls);
  comboMultEl.textContent = `${tier.mult}x`;
  comboTierEl.textContent = tier.label;
  comboCountEl.textContent = `${comboCount} KO'S`;
  comboBarEl.style.width = `${(comboTimer / COMBO_WINDOW_FRAMES) * 100}%`;
  if (pulse) {
    comboHud.classList.remove('pulse');
    void comboHud.offsetWidth;
    comboHud.classList.add('pulse');
  }
}

function registerKillCombo() {
  comboCount++;
  comboTimer = COMBO_WINDOW_FRAMES;
  const tier = getComboTier(comboCount);
  comboMultiplier = tier.mult;
  if (comboCount > maxCombo) maxCombo = comboCount;
  if (comboMultiplier > maxComboMult) maxComboMult = comboMultiplier;
  updateComboHUD(true);
}

// --- Enemy Factory (Scaled by Stage Difficulty) ---
function createShieldAccessory(scale, isUSAgent = false) {
  const pivot = new THREE.Group();
  pivot.position.y = 1.05 * scale;
  const shieldGroup = new THREE.Group();
  shieldGroup.position.set(1.18 * scale, 0, 0);
  shieldGroup.rotation.y = Math.PI / 2;

  const outer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62 * scale, 0.62 * scale, 0.08 * scale, 20),
    new THREE.MeshStandardMaterial({ color: isUSAgent ? 0x1e293b : 0xef4444, roughness: 0.3, metalness: 0.55 })
  );
  outer.rotation.x = Math.PI / 2; shieldGroup.add(outer);

  const mid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.43 * scale, 0.43 * scale, 0.1 * scale, 20),
    new THREE.MeshStandardMaterial({ color: isUSAgent ? 0xdc2626 : 0xf8fafc, roughness: 0.25, metalness: 0.4 })
  );
  mid.rotation.x = Math.PI / 2; shieldGroup.add(mid);

  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 * scale, 0.22 * scale, 0.12 * scale, 16),
    new THREE.MeshStandardMaterial({ color: isUSAgent ? 0xf8fafc : 0x2563eb, roughness: 0.25, metalness: 0.5 })
  );
  core.rotation.x = Math.PI / 2; shieldGroup.add(core);

  pivot.add(shieldGroup);
  return { pivot, shieldGroup };
}

function buildLightningArcGeometry(radius, height) {
  const pts = [];
  const baseAngle = Math.random() * Math.PI * 2;
  for (let s = 0; s <= 5; s++) {
    const t = s / 5;
    const a = baseAngle + (Math.random() - 0.5) * 1.1;
    const r = radius + (Math.random() - 0.5) * 0.45;
    pts.push(new THREE.Vector3(Math.cos(a) * r, 0.2 + t * height, Math.sin(a) * r));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

function spawnThunderStrikeTelegraph(x, z, colorHex = 0xfacc15) {
  const outerMat = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.55, 32), outerMat);
  outerRing.rotation.x = -Math.PI / 2; outerRing.position.set(x, 0.05, z);
  scene.add(outerRing);

  const innerMat = new THREE.MeshBasicMaterial({ color: colorHex === 0xa855f7 ? 0xd8b4fe : 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.28 });
  const innerDisc = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), innerMat);
  innerDisc.rotation.x = -Math.PI / 2; innerDisc.position.set(x, 0.04, z);
  innerDisc.scale.set(0.05, 0.05, 1);
  scene.add(innerDisc);

  lightningStrikes.push({ x, z, colorHex, outerRing, innerDisc, outerMat, innerMat, boltMesh: null, timer: 65, maxTimer: 65, struck: false });
}

function spawnEnemyProjectile(fromPos, dirX, dirZ, projKind) {
  const styles = {
    repulsor: { color: 0x38bdf8, speed: 0.34, dmg: 7, size: 0.35 },
    shield: { color: 0xef4444, speed: 0.29, dmg: 8, size: 0.52, isDisc: true },
    bullet: { color: 0xfbbf24, speed: 0.38, dmg: 6, size: 0.24 },
    fireball: { color: 0xf97316, speed: 0.31, dmg: 8, size: 0.42 },
    optic: { color: 0xef4444, speed: 0.44, dmg: 8, size: 0.34 },
    card: { color: 0xf472b6, speed: 0.34, dmg: 7, size: 0.36, isDisc: true },
    voidOrb: { color: 0xa855f7, speed: 0.3, dmg: 10, size: 0.48 }
  };
  const cfg = styles[projKind] || styles.repulsor;
  const mat = new THREE.MeshBasicMaterial({ color: cfg.color });
  const mesh = cfg.isDisc
    ? new THREE.Mesh(new THREE.CylinderGeometry(cfg.size, cfg.size, 0.1, 14), mat)
    : new THREE.Mesh(enemyBoltGeo, mat);
  if (!cfg.isDisc) mesh.scale.setScalar(cfg.size / 0.34);
  mesh.position.set(fromPos.x, 1.35, fromPos.z);
  scene.add(mesh);

  enemyBullets.push({
    mesh,
    vx: dirX * cfg.speed,
    vz: dirZ * cfg.speed,
    dmg: Math.round(cfg.dmg * Math.min(2.2, 0.85 + currentStageCfg.diff * 0.2)),
    isDisc: !!cfg.isDisc,
    life: 115
  });
}

function spawnEnemy(isBoss = false) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 26;
  const x = Math.max(-37, Math.min(37, playerGroup.position.x + Math.cos(angle) * radius));
  const z = Math.max(-37, Math.min(37, playerGroup.position.z + Math.sin(angle) * radius));

  const heroPool = currentStageCfg.heroes;
  const heroKey = isBoss ? currentStageCfg.boss : heroPool[Math.floor(Math.random() * heroPool.length)];
  const def = HERO_DEFS[heroKey] || HERO_DEFS.cap;
  const scale = isBoss ? 2.6 : def.scale;

  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: isBoss && heroKey === 'void' ? 0x18181b : def.color,
    roughness: 0.32,
    metalness: 0.58,
    transparent: !isBoss && !!def.translucent,
    opacity: !isBoss && def.translucent ? 0.65 : 1,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.58 * scale, 0.72 * scale, 1.7 * scale, 8), bodyMat);
  body.position.y = 0.85 * scale; body.castShadow = true; group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.4 * scale, 10, 10), new THREE.MeshStandardMaterial({ color: def.accent, roughness: 0.25, metalness: 0.7 }));
  head.position.y = 1.95 * scale; group.add(head);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95 * scale, 0.09 * scale, 8, 20), new THREE.MeshBasicMaterial({ color: isBoss ? 0xef4444 : def.ring }));
  halo.rotation.x = Math.PI / 2; halo.position.y = 0.18; group.add(halo);

  let shieldPivot = null;
  let shieldDisc = null;
  let extraOrbit = null;
  const lightningArcs = [];

  if (def.hasShield) {
    const s = createShieldAccessory(scale, heroKey === 'usagent');
    shieldPivot = s.pivot; shieldDisc = s.shieldGroup; group.add(shieldPivot);
  }
  if (def.hasLightning || isBoss) {
    const arcCount = isBoss ? 4 : 3;
    for (let a = 0; a < arcCount; a++) {
      const col = isBoss ? (a % 2 === 0 ? 0xa855f7 : 0xfacc15) : (a % 2 === 0 ? 0xfacc15 : 0x38bdf8);
      const arc = new THREE.Line(buildLightningArcGeometry(0.95 * scale, 1.9 * scale), new THREE.LineBasicMaterial({ color: col }));
      group.add(arc);
      lightningArcs.push({ line: arc, radius: 0.95 * scale, height: 1.9 * scale });
    }
  }
  if (def.hasCape) {
    const cape = new THREE.Mesh(new THREE.BoxGeometry(1.15 * scale, 1.5 * scale, 0.14 * scale), new THREE.MeshStandardMaterial({ color: def.hasCape, roughness: 0.5 }));
    cape.position.set(0, 0.95 * scale, -0.58 * scale); group.add(cape);
  }
  if (def.arcCore) {
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    core.rotation.x = Math.PI / 2; core.position.set(0, 1.15 * scale, 0.62 * scale); group.add(core);
  }
  if (def.rubyVisor) {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.32), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    visor.position.set(0, 1.98 * scale, 0.28 * scale); group.add(visor);
  }
  if (def.tenRings) {
    extraOrbit = new THREE.Group();
    for (let r = 0; r < 5; r++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 6, 12), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      const ra = (r / 5) * Math.PI * 2;
      ring.position.set(Math.cos(ra) * 1.1, 1.1, Math.sin(ra) * 1.1);
      extraOrbit.add(ring);
    }
    group.add(extraOrbit);
  }
  if (def.forceField) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.15 * scale, 12, 12), new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.22, wireframe: true }));
    dome.position.y = 1.0 * scale; group.add(dome);
  }
  if (def.metalArm) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, 0.32), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.95 }));
    arm.position.set(-0.72 * scale, 1.1 * scale, 0.15); group.add(arm);
  }

  group.position.set(x, 0, z);
  scene.add(group);

  const diff = currentStageCfg.diff;
  const baseHp = isBoss
    ? Math.round(950 * diff)
    : Math.round((def.hp + (level - 1) * 10) * diff);
  const displayName = isBoss ? currentStageCfg.bossName : def.name;
  const tagEl = createUnitTag(displayName, isBoss ? 'boss-tag' : 'enemy-tag');

  const enemyObj = {
    heroKey,
    name: displayName,
    def,
    mesh: group,
    bodyMat,
    tagEl,
    heightOffset: 2.35 * scale,
    flashTimer: 0,
    shieldPivot,
    shieldDisc,
    extraOrbit,
    lightningArcs,
    strikeCooldown: isBoss ? 105 : 140 + Math.floor(Math.random() * 90),
    projCooldown: 95 + Math.floor(Math.random() * 80),
    dashCooldown: 85 + Math.floor(Math.random() * 60),
    dashTimer: 0,
    dashDirX: 0,
    dashDirZ: 0,
    teleportCooldown: 140 + Math.floor(Math.random() * 80),
    hp: baseHp,
    maxHp: baseHp,
    speed: (isBoss ? 0.06 : def.speed) * Math.min(1.45, 0.92 + diff * 0.08),
    color: isBoss ? 0xa855f7 : def.color,
    isBoss
  };
  enemies.push(enemyObj);
  if (isBoss) {
    bossEntity = enemyObj;
    document.getElementById('boss-name-label').textContent = displayName;
    document.getElementById('boss-bar').style.width = '100%';
    document.getElementById('boss-hud').classList.remove('hidden');
  }
}

function damageEnemy(e, dmg, showNumber = true) {
  if (e.hp <= 0) return;
  e.hp -= dmg;

  e.bodyMat.emissive.setHex(0xffffff);
  e.bodyMat.emissiveIntensity = 1.0;
  e.flashTimer = 6;

  if (showNumber) spawnFloatingDamage(e.mesh.position, dmg);
  if (e.isBoss) {
    document.getElementById('boss-bar').style.width = `${Math.max(0, (e.hp / e.maxHp) * 100)}%`;
  }
  if (e.hp <= 0) {
    const idx = enemies.indexOf(e);
    if (idx > -1) {
      enemies.splice(idx, 1);
      scene.remove(e.mesh);
      if (e.tagEl) e.tagEl.remove();
      kills++;
      document.getElementById('kills-val').textContent = kills;
      registerKillCombo();

      hitStop = Math.max(hitStop, e.isBoss ? 8 : 2);
      shake = Math.max(shake, e.isBoss ? 1.2 : 0.32);

      playTone(120, 'square', 0.25, 0.1);
      spawnBurst(e.mesh.position, e.color, e.isBoss ? 40 : 12);

      const gemGroup = new THREE.Group();
      gemGroup.add(new THREE.Mesh(gemGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8 })));
      gemGroup.add(new THREE.Mesh(gemAuraGeo, new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.35 })));
      gemGroup.position.set(e.mesh.position.x, 0.7, e.mesh.position.z);
      scene.add(gemGroup);
      xpGems.push({ mesh: gemGroup, val: e.isBoss ? 200 : 18, phase: Math.random() * Math.PI * 2 });

      if (e.isBoss) endGame(true);
    }
  }
}

// --- In-Match Level-Up Upgrades ---
const MATCH_UPGRADES = [
  { title: 'TRI-MYSTIC VOLLEY', desc: 'Fire +1 extra mystic-plasma bolt every volley.', apply: () => (stats.multiShot += 1) },
  { title: 'DOOMBOT ORBITALS', desc: 'Summon a spinning plasma blade orbiting Doctor Doom.', apply: () => addOrbitalBlade() },
  { title: 'FINGERS OF DOOM', desc: 'Chain emerald lightning zapping nearby opponents.', apply: () => (stats.doomArcLevel += 1) },
  { title: 'LATVERIAN OVERCLOCK', desc: '+25% faster firing speed and +10 plasma damage.', apply: () => { stats.fireRate = Math.max(8, Math.floor(stats.fireRate * 0.75)); stats.damage += 10; } },
  { title: 'TITANIUM NANO-ARMOR', desc: 'Restore 50% Armor HP and boost movement speed.', apply: () => { stats.hp = Math.min(stats.maxHp, stats.hp + Math.round(stats.maxHp * 0.5)); stats.speed += 0.035; } },
  { title: 'SQUAD OVERDRIVE', desc: 'Empower all Team Doom allies (+40% superpower damage).', apply: () => (stats.allyPower += 0.4) }
];

function showLevelUp() {
  paused = true;
  resetJoystick();
  mobileControls.classList.add('hidden');
  cardsContainer.innerHTML = '';
  const shuffled = [...MATCH_UPGRADES].sort(() => 0.5 - Math.random()).slice(0, 3);
  shuffled.forEach((u) => {
    const card = document.createElement('div');
    card.className = 'upgrade-card';
    card.innerHTML = `<h3>${u.title}</h3><p>${u.desc}</p>`;
    card.onclick = () => {
      u.apply();
      upgradeModal.classList.add('hidden');
      paused = false;
      mobileControls.classList.remove('hidden');
      updateHUD();
    };
    cardsContainer.appendChild(card);
  });
  upgradeModal.classList.remove('hidden');
}

function updateHUD() {
  document.getElementById('lvl-val').textContent = level;
  document.getElementById('kills-val').textContent = kills;
  const hpNow = Math.max(0, Math.ceil(stats.hp));
  document.getElementById('hp-num-label').textContent = `${hpNow}/${stats.maxHp}`;
  document.getElementById('hp-bar').style.width = `${Math.max(0, (stats.hp / stats.maxHp) * 100)}%`;
  document.getElementById('xp-bar').style.width = `${Math.min(100, (xp / xpNext) * 100)}%`;
}

function clearDynamicEntities() {
  enemies.forEach((e) => { scene.remove(e.mesh); if (e.tagEl) e.tagEl.remove(); });
  allies.forEach((a) => { scene.remove(a.mesh); if (a.tagEl) a.tagEl.remove(); });
  bullets.forEach((b) => scene.remove(b.mesh));
  enemyBullets.forEach((eb) => scene.remove(eb.mesh));
  xpGems.forEach((g) => scene.remove(g.mesh));
  particles.forEach((p) => scene.remove(p.mesh));
  shockwaveRings.forEach((r) => scene.remove(r.group));
  trails.forEach((t) => scene.remove(t.mesh));
  lightningStrikes.forEach((s) => {
    scene.remove(s.outerRing); scene.remove(s.innerDisc);
    if (s.boltMesh) scene.remove(s.boltMesh);
  });
  enemies = []; allies = []; bullets = []; enemyBullets = [];
  xpGems = []; particles = []; shockwaveRings = []; trails = []; lightningStrikes = [];
  nameplateLayer.innerHTML = '';
}

function showStageToast(title, roster) {
  toastTitle.textContent = title;
  toastRoster.textContent = roster;
  factionToast.classList.remove('hidden');
  setTimeout(() => factionToast.classList.add('hidden'), 3400);
}

function startGame() {
  clearDynamicEntities();
  currentStageCfg = getStageConfig(selectedStage);
  applyDoomSkinVisuals();
  applySettingsToEngine();

  kills = 0;
  level = 1;
  xp = 0;
  xpNext = 50;
  timeLeft = currentStageCfg.duration;
  elapsedFrames = 0;
  frame = 0;
  bossSpawned = false;
  bossEntity = null;
  shake = 0;
  hitStop = 0;
  playerInvuln = 0;
  reviveUsed = false;

  comboCount = 0;
  comboTimer = 0;
  comboMultiplier = 1;
  maxCombo = 0;
  maxComboMult = 1;
  updateComboHUD();

  // Apply Persistent Armory Upgrades
  const up = save.upgrades;
  stats.maxHp = 100 + (up.armor - 1) * 20;
  stats.hp = stats.maxHp;
  stats.speed = 0.22 + (up.armor - 1) * 0.012;
  stats.fireRate = Math.max(10, 24 - (up.reactor - 1) * 2);
  stats.multiShot = up.bolt >= 6 ? 3 : up.bolt >= 3 ? 2 : 1;
  stats.damage = 35 + (up.bolt - 1) * 8;
  stats.orbitals = 0;
  stats.shockwaveMaxCd = Math.max(95, 180 - (up.shockwave - 1) * 14);
  stats.shockwaveRadius = 10.5 + (up.shockwave - 1) * 0.9;
  stats.shockwaveCooldown = 0;
  stats.doomArcLevel = up.arc || 0;
  stats.doomArcTimer = 0;
  stats.allyPower = 1.0;
  while (orbitalGroup.children.length > 0) orbitalGroup.remove(orbitalGroup.children[0]);

  playerGroup.position.set(0, 0, 0);
  playerGroup.rotation.y = 0;
  resetJoystick();

  // Spawn Active Team Doom Squad
  save.activeSquad.forEach((id) => spawnTeamDoomAlly(id));

  document.getElementById('hud-stage-label').textContent = `STAGE ${currentStageCfg.stage} • ${currentStageCfg.title}`;
  factionBadge.textContent = `VS: ${currentStageCfg.faction}`;
  document.getElementById('timer-val').textContent = formatDuration(timeLeft);
  document.getElementById('boss-hud').classList.add('hidden');

  hubTopbar.classList.add('hidden');
  hubScreen.classList.add('hidden');
  endScreen.classList.add('hidden');
  upgradeModal.classList.add('hidden');
  reviveModal.classList.add('hidden');
  pauseModal.classList.add('hidden');
  hud.classList.remove('hidden');
  mobileControls.classList.remove('hidden');

  gameRunning = true;
  paused = false;
  updateShockwaveUI();
  updateHUD();
  showStageToast(`STAGE ${currentStageCfg.stage}: ${currentStageCfg.title}`, `Opponents: ${currentStageCfg.roster}`);
}

function formatDuration(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function computeBattleRank(victory, survivedSec) {
  if (victory) {
    if (stats.hp >= stats.maxHp * 0.65 || maxCombo >= 12) return 'S';
    return 'A';
  }
  if (survivedSec >= currentStageCfg.duration * 0.75) return 'A';
  if (survivedSec >= 30 || kills >= 15) return 'B';
  return 'C';
}

// --- Rewarded Ad Revive Flow ---
function promptReviveOrEnd() {
  if (!gameRunning) return;
  if (!reviveUsed) {
    paused = true;
    resetJoystick();
    mobileControls.classList.add('hidden');
    document.getElementById('crystal-revive-btn').disabled = save.crystals < 25;
    reviveModal.classList.remove('hidden');
  } else {
    endGame(false);
  }
}

function executeRevive() {
  reviveUsed = true;
  reviveModal.classList.add('hidden');
  stats.hp = stats.maxHp;
  playerInvuln = 90;
  paused = false;
  mobileControls.classList.remove('hidden');
  updateHUD();
  triggerShockwave(true);
  playTone(540, 'triangle', 0.3, 0.12, 1080);
}

document.getElementById('watch-ad-revive-btn').onclick = () => {
  window.DoomsdayAdSDK.showRewardedAd('revive_doctor_doom', executeRevive);
};
document.getElementById('crystal-revive-btn').onclick = () => {
  if (save.crystals < 25) return;
  save.crystals -= 25;
  writeSave();
  executeRevive();
};
document.getElementById('decline-revive-btn').onclick = () => {
  reviveModal.classList.add('hidden');
  endGame(false);
};

let lastShareText = '';
function endGame(victory) {
  if (!gameRunning) return;
  gameRunning = false;
  paused = false;
  resetJoystick();
  hud.classList.add('hidden');
  mobileControls.classList.add('hidden');
  factionToast.classList.add('hidden');
  reviveModal.classList.add('hidden');
  nameplateLayer.innerHTML = '';

  const survivedSec = Math.floor(elapsedFrames / 60);
  const survivedFormatted = formatDuration(survivedSec);
  const rank = computeBattleRank(victory, survivedSec);

  // Grant Arcane Shards & Elite Pass XP
  const earnedShards = victory
    ? currentStageCfg.rewardShards + kills * 4
    : Math.max(25, Math.round(kills * 4 + survivedSec * 0.8));
  const earnedPassXp = victory ? currentStageCfg.passXp : Math.max(15, Math.round(kills * 1.5));

  save.shards += earnedShards;
  save.passXP += earnedPassXp;

  if (victory) {
    const stars = rank === 'S' ? 3 : 2;
    save.stageStars[currentStageCfg.stage] = Math.max(save.stageStars[currentStageCfg.stage] || 0, stars);
    if (currentStageCfg.stage >= save.unlockedStage) {
      save.unlockedStage = currentStageCfg.stage + 1;
    }
  }
  writeSave();
  refreshTopCurrencies();
  hubTopbar.classList.remove('hidden');
  endScreen.classList.remove('hidden');

  const badge = document.getElementById('end-badge');
  const title = document.getElementById('end-title');
  badge.className = victory ? 'badge' : 'badge danger';
  badge.textContent = victory ? `STAGE ${currentStageCfg.stage} CLEARED` : 'TIMELINE COLLAPSED';
  title.textContent = victory ? 'DOOM REIGNS SUPREME' : 'DEFEATED';
  title.style.color = victory ? '#4ade80' : '#f87171';

  const rankEl = document.getElementById('report-rank');
  rankEl.textContent = rank;
  rankEl.className = `rank-letter rank-${rank.toLowerCase()}`;

  document.getElementById('final-stage').textContent = currentStageCfg.stage;
  document.getElementById('final-lvl').textContent = level;
  document.getElementById('final-kills').textContent = kills;
  document.getElementById('final-combo').textContent = `${maxCombo} (${maxComboMult}x)`;
  document.getElementById('final-time').textContent = survivedFormatted;
  document.getElementById('final-loot').textContent = `+${earnedShards} ✦ • +${earnedPassXp} PASS XP`;

  document.getElementById('next-stage-btn').classList.toggle('hidden', !victory);

  const outcomeLine = victory ? `CLEARED STAGE ${currentStageCfg.stage}` : 'TIMELINE COLLAPSED';
  lastShareText =
    `⚡ AVENGERS: DOOMSDAY 3D ⚡\n` +
    `🏆 Rank: ${rank} | ${outcomeLine}\n` +
    `💀 Heroes KO'd: ${kills} | 🔥 Max Combo: ${maxCombo} (${maxComboMult}x) | ⏱️ ${survivedFormatted}\n` +
    `Can you beat Team Doom's score?`;
  copyScoreBtn.textContent = 'COPY SCORE TO SHARE';
  copyScoreBtn.classList.remove('copied');
}

function copyScoreToClipboard() {
  if (!lastShareText) return;
  const markCopied = () => {
    copyScoreBtn.textContent = 'COPIED! PASTE IN COMMENTS ✓';
    copyScoreBtn.classList.add('copied');
    setTimeout(() => {
      copyScoreBtn.textContent = 'COPY SCORE TO SHARE';
      copyScoreBtn.classList.remove('copied');
    }, 2200);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lastShareText).then(markCopied).catch(() => { fallbackCopy(lastShareText); markCopied(); });
  } else {
    fallbackCopy(lastShareText);
    markCopied();
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.focus(); ta.select();
  try { document.execCommand('copy'); } catch (err) { /* ignore */ }
  document.body.removeChild(ta);
}
copyScoreBtn.onclick = copyScoreToClipboard;

// --- Allies AI ---
function updateAllies() {
  allies.forEach((a) => {
    let nearest = null;
    let bestDist = Infinity;
    enemies.forEach((e) => {
      const d = Math.hypot(e.mesh.position.x - a.mesh.position.x, e.mesh.position.z - a.mesh.position.z);
      if (d < bestDist) { bestDist = d; nearest = e; }
    });

    const pwr = stats.allyPower * a.levelScale;

    if (a.type === 'hulk') {
      const targetPos = nearest && bestDist < 22 ? nearest.mesh.position : playerGroup.position;
      const offset = nearest && bestDist < 22 ? 0 : Math.cos(frame * 0.03 + a.orbitPhase) * 4;
      const dx = targetPos.x + offset - a.mesh.position.x;
      const dz = targetPos.z - a.mesh.position.z;
      const d = Math.hypot(dx, dz) || 0.001;
      if (d > 1.8) {
        a.mesh.position.x += (dx / d) * 0.145;
        a.mesh.position.z += (dz / d) * 0.145;
        a.mesh.rotation.y = Math.atan2(dx, dz);
      }
      a.cooldown--;
      if (a.cooldown <= 0 && nearest && bestDist < 7.5) {
        a.cooldown = 105;
        spawnShockwaveRing(a.mesh.position, 0x22c55e, 0xa855f7, 6.2);
        spawnBurst(a.mesh.position, 0x22c55e, 12);
        playTone(110, 'sawtooth', 0.25, 0.08, 45);
        for (let i = enemies.length - 1; i >= 0; i--) {
          const e = enemies[i];
          const ed = Math.hypot(e.mesh.position.x - a.mesh.position.x, e.mesh.position.z - a.mesh.position.z);
          if (ed < 6.4) {
            if (ed > 0.01) {
              e.mesh.position.x += ((e.mesh.position.x - a.mesh.position.x) / ed) * 3.5;
              e.mesh.position.z += ((e.mesh.position.z - a.mesh.position.z) / ed) * 3.5;
            }
            damageEnemy(e, 34 * pwr);
          }
        }
      }
    } else {
      const orbitA = frame * 0.025 + a.orbitPhase;
      const tx = playerGroup.position.x + Math.cos(orbitA) * 4.0;
      const tz = playerGroup.position.z + Math.sin(orbitA) * 4.0;
      a.mesh.position.x += (tx - a.mesh.position.x) * 0.08;
      a.mesh.position.z += (tz - a.mesh.position.z) * 0.08;
      a.mesh.position.y = Math.sin(frame * 0.08 + a.orbitPhase) * 0.22;

      a.cooldown--;
      if (a.cooldown <= 0 && nearest && bestDist < 24) {
        const ang = Math.atan2(nearest.mesh.position.x - a.mesh.position.x, nearest.mesh.position.z - a.mesh.position.z);
        a.mesh.rotation.y = ang;

        if (a.type === 'wanda') {
          a.cooldown = 44;
          const bMesh = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
          bMesh.position.set(a.mesh.position.x, 1.4, a.mesh.position.z);
          scene.add(bMesh);
          bullets.push({ mesh: bMesh, vx: Math.sin(ang) * 0.78, vz: Math.cos(ang) * 0.78, life: 60, dmg: 30 * pwr, burstColor: 0xf43f5e, homingTarget: nearest });
        } else if (a.type === 'loki') {
          a.cooldown = 32;
          [-0.14, 0.14].forEach((spread) => {
            const bMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.32), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
            bMesh.position.set(a.mesh.position.x, 1.4, a.mesh.position.z);
            scene.add(bMesh);
            bullets.push({ mesh: bMesh, vx: Math.sin(ang + spread) * 0.88, vz: Math.cos(ang + spread) * 0.88, life: 55, dmg: 22 * pwr, burstColor: 0xfacc15 });
          });
        } else if (a.type === 'magneto') {
          a.cooldown = 52;
          for (let s = -1; s <= 1; s++) {
            const bMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 12), new THREE.MeshBasicMaterial({ color: 0xc084fc }));
            bMesh.position.set(a.mesh.position.x, 1.4, a.mesh.position.z);
            scene.add(bMesh);
            bullets.push({ mesh: bMesh, vx: Math.sin(ang + s * 0.2) * 0.8, vz: Math.cos(ang + s * 0.2) * 0.8, life: 55, dmg: 26 * pwr, burstColor: 0xc084fc });
          }
        }
      }
    }
  });
}

function updateNameplates() {
  if (!save.settings.nameplates) return;
  allies.forEach((a) => positionTag(a.tagEl, a.mesh.position, a.heightOffset, true));
  const sorted = enemies
    .map((e) => ({ e, d: Math.hypot(e.mesh.position.x - playerGroup.position.x, e.mesh.position.z - playerGroup.position.z) }))
    .sort((a, b) => a.d - b.d);
  sorted.forEach((item, idx) => {
    positionTag(item.e.tagEl, item.e.mesh.position, item.e.heightOffset, item.e.isBoss || (idx < 7 && item.d < 22));
  });
}

function positionTag(el, worldPos, yOffset, visible) {
  if (!el) return;
  if (!visible) { el.style.display = 'none'; return; }
  const v = new THREE.Vector3(worldPos.x, worldPos.y + yOffset, worldPos.z);
  v.project(camera);
  if (v.z > 1) { el.style.display = 'none'; return; }
  const x = (v.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-(v.y * 0.5) + 0.5) * window.innerHeight;
  if (x < -40 || x > window.innerWidth + 40 || y < 0 || y > window.innerHeight + 20) {
    el.style.display = 'none'; return;
  }
  el.style.display = 'block';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
}

// --- Environment & Effects ---
function updateEnvironment(tick) {
  portalRings.forEach((p, idx) => {
    p.group.position.y = p.baseY + Math.sin(tick * 0.03 + p.phase) * 0.45;
    p.outerRing.rotation.z += 0.012 * (idx % 2 === 0 ? 1 : -1);
    p.innerRing.rotation.z -= 0.025 * (idx % 2 === 0 ? 1 : -1);
    p.innerRing.rotation.x = Math.sin(tick * 0.02 + p.phase) * 0.28;
    p.coreDisc.material.opacity = 0.18 + Math.sin(tick * 0.05 + p.phase) * 0.07;
  });

  if (emberField.visible) {
    const posArr = emberGeo.attributes.position.array;
    for (let i = 0; i < emberCount; i++) {
      const sp = emberSpeeds[i];
      posArr[i * 3] += Math.sin(tick * 0.02 + sp.drift) * 0.015;
      posArr[i * 3 + 1] += sp.vy;
      posArr[i * 3 + 2] += Math.cos(tick * 0.02 + sp.drift) * 0.015;
      if (posArr[i * 3 + 1] > 10.5) {
        posArr[i * 3 + 1] = 0.2;
        posArr[i * 3] = (Math.random() - 0.5) * 84;
        posArr[i * 3 + 2] = (Math.random() - 0.5) * 84;
      }
    }
    emberGeo.attributes.position.needsUpdate = true;
  }

  if (vortexAuraMesh.visible) vortexAuraMesh.rotation.z += 0.06;
  if (mythicHalo.visible) mythicHalo.rotation.z += 0.03;
}

function updateVisualEffects() {
  for (let i = shockwaveRings.length - 1; i >= 0; i--) {
    const r = shockwaveRings[i];
    r.life--;
    const progress = 1 - r.life / r.maxLife;
    const s = 1 + progress * (r.maxScale - 1);
    r.group.scale.set(s, s, s);
    const alpha = Math.max(0, 1 - progress);
    r.mats[0].opacity = alpha * 0.95;
    r.mats[1].opacity = alpha * 0.85;
    if (r.life <= 0) { scene.remove(r.group); shockwaveRings.splice(i, 1); }
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.mesh.position.add(p.vel);
    p.vel.y -= 0.015;
    p.life--;
    if (p.life <= 0) { scene.remove(p.mesh); particles.splice(i, 1); }
  }
  for (let i = trails.length - 1; i >= 0; i--) {
    const t = trails[i];
    t.life--;
    const ratio = t.life / t.maxLife;
    t.mesh.scale.setScalar(0.3 + ratio * 0.85);
    t.mat.opacity = ratio * 0.65;
    if (t.life <= 0) { scene.remove(t.mesh); trails.splice(i, 1); }
  }
}

// --- Main 60FPS Game Loop ---
let ambientTick = 0;
function animate() {
  requestAnimationFrame(animate);
  ambientTick++;
  updateEnvironment(ambientTick);

  // FPS Counter
  fpsFrames++;
  const now = performance.now();
  if (now - fpsLastTime >= 500) {
    if (save.settings.showFps) {
      fpsCounterEl.textContent = `${Math.round((fpsFrames * 1000) / (now - fpsLastTime))} FPS`;
    }
    fpsFrames = 0;
    fpsLastTime = now;
  }

  if (gameRunning && !paused) {
    updateVisualEffects();

    if (hitStop > 0) {
      hitStop--;
    } else {
      frame++;
      elapsedFrames++;
      if (playerInvuln > 0) playerInvuln--;

      if (stats.shockwaveCooldown > 0) {
        stats.shockwaveCooldown--;
        if (stats.shockwaveCooldown % 6 === 0 || stats.shockwaveCooldown === 0) updateShockwaveUI();
      }

      if (comboTimer > 0) {
        comboTimer--;
        if (comboTimer === 0) { comboCount = 0; comboMultiplier = 1; }
        updateComboHUD(false);
      }

      // Stage Timer & Boss Spawn
      if (frame % 60 === 0 && timeLeft > 0) {
        timeLeft--;
        document.getElementById('timer-val').textContent = formatDuration(timeLeft);
        if (timeLeft === 0 && !bossSpawned) {
          bossSpawned = true;
          showStageToast('SQUAD BOSS ARRIVED', `${currentStageCfg.bossName} has entered the arena!`);
          spawnEnemy(true);
        }
      }

      // Move Doctor Doom
      let mx = 0; let mz = 0;
      if (keys['w'] || keys['arrowup']) mz -= 1;
      if (keys['s'] || keys['arrowdown']) mz += 1;
      if (keys['a'] || keys['arrowleft']) mx -= 1;
      if (keys['d'] || keys['arrowright']) mx += 1;

      let moved = false;
      if (mx !== 0 || mz !== 0) {
        const len = Math.hypot(mx, mz);
        playerGroup.position.x += (mx / len) * stats.speed;
        playerGroup.position.z += (mz / len) * stats.speed;
        playerGroup.rotation.y = Math.atan2(mx, mz);
        moved = true;
      } else if (joyX !== 0 || joyZ !== 0) {
        playerGroup.position.x += joyX * stats.speed;
        playerGroup.position.z += joyZ * stats.speed;
        playerGroup.rotation.y = Math.atan2(joyX, joyZ);
        moved = true;
      }

      if (moved && save.equippedAnimEffects.includes('rift_steps') && frame % 4 === 0) {
        const tMat = new THREE.MeshBasicMaterial({ color: frame % 8 === 0 ? 0x38bdf8 : 0xa855f7, transparent: true, opacity: 0.7 });
        const tMesh = new THREE.Mesh(trailSphereGeo, tMat);
        tMesh.position.set(playerGroup.position.x, 0.35, playerGroup.position.z);
        scene.add(tMesh);
        trails.push({ mesh: tMesh, mat: tMat, life: 16, maxLife: 16 });
      }

      playerGroup.position.x = Math.max(-38, Math.min(38, playerGroup.position.x));
      playerGroup.position.z = Math.max(-38, Math.min(38, playerGroup.position.z));
      doomGlow.position.set(playerGroup.position.x, 3, playerGroup.position.z);

      updateAllies();

      // Fingers of Doom Arc Lightning
      if (stats.doomArcLevel > 0) {
        stats.doomArcTimer--;
        if (stats.doomArcTimer <= 0 && enemies.length > 0) {
          stats.doomArcTimer = Math.max(35, 75 - stats.doomArcLevel * 8);
          const targets = enemies
            .map((e) => ({ e, d: Math.hypot(e.mesh.position.x - playerGroup.position.x, e.mesh.position.z - playerGroup.position.z) }))
            .filter((t) => t.d < 15)
            .sort((a, b) => a.d - b.d)
            .slice(0, stats.doomArcLevel * 2);
          if (targets.length > 0) {
            playTone(460, 'sawtooth', 0.14, 0.06, 120);
            targets.forEach(({ e }) => {
              spawnBurst(e.mesh.position, SKINS[save.equippedSkin]?.bolt || 0x4ade80, 6);
              damageEnemy(e, 28 + stats.doomArcLevel * 10);
            });
          }
        }
      }

      // Orbital Blades
      orbitalGroup.position.copy(playerGroup.position);
      orbitalGroup.rotation.y += 0.085;
      orbitalGroup.children.forEach((blade) => {
        const wb = new THREE.Vector3();
        blade.getWorldPosition(wb);
        for (let j = enemies.length - 1; j >= 0; j--) {
          const e = enemies[j];
          if (Math.hypot(wb.x - e.mesh.position.x, wb.z - e.mesh.position.z) < 1.85) {
            damageEnemy(e, 2.8, frame % 10 === 0);
          }
        }
      });

      // Spawn Opponent Squads
      const spawnInterval = Math.max(26, Math.round(74 / Math.min(1.8, 0.8 + currentStageCfg.diff * 0.25)) - level * 3);
      if (frame % spawnInterval === 0) spawnEnemy(false);

      // Auto-Fire Mystic-Plasma Bolts
      if (frame % stats.fireRate === 0 && enemies.length > 0) {
        let nearest = enemies[0];
        let bestDist = Infinity;
        enemies.forEach((e) => {
          const d = Math.hypot(e.mesh.position.x - playerGroup.position.x, e.mesh.position.z - playerGroup.position.z);
          if (d < bestDist) { bestDist = d; nearest = e; }
        });

        const baseAngle = Math.atan2(nearest.mesh.position.x - playerGroup.position.x, nearest.mesh.position.z - playerGroup.position.z);
        playTone(540, 'triangle', 0.12, 0.05);
        const boltSpeed = save.equippedSkin === 'sorcerer' || save.equippedSkin === 'infamous' ? 1.0 : 0.92;
        const burstCol = SKINS[save.equippedSkin]?.bolt || 0x4ade80;

        for (let i = 0; i < stats.multiShot; i++) {
          const a = baseAngle + (i - (stats.multiShot - 1) / 2) * 0.18;
          const bGroup = new THREE.Group();
          bGroup.add(new THREE.Mesh(boltCoreGeo, boltCoreMat));
          bGroup.add(new THREE.Mesh(boltAuraGeo, boltAuraMat));
          bGroup.position.set(playerGroup.position.x, 1.4, playerGroup.position.z);
          scene.add(bGroup);
          bullets.push({ mesh: bGroup, vx: Math.sin(a) * boltSpeed, vz: Math.cos(a) * boltSpeed, life: 55, dmg: stats.damage, burstColor: burstCol });
        }
      }

      // Friendly Bullets (2D Horizontal Collision)
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        if (b.homingTarget && b.homingTarget.hp > 0) {
          const hx = b.homingTarget.mesh.position.x - b.mesh.position.x;
          const hz = b.homingTarget.mesh.position.z - b.mesh.position.z;
          const hd = Math.hypot(hx, hz) || 0.001;
          b.vx = b.vx * 0.85 + (hx / hd) * 0.78 * 0.15;
          b.vz = b.vz * 0.85 + (hz / hd) * 0.78 * 0.15;
        }
        b.mesh.position.x += b.vx;
        b.mesh.position.z += b.vz;
        b.life--;
        let hit = false;
        for (let j = enemies.length - 1; j >= 0; j--) {
          const e = enemies[j];
          const hitRadius = e.isBoss ? 2.7 : 1.45;
          if (Math.hypot(b.mesh.position.x - e.mesh.position.x, b.mesh.position.z - e.mesh.position.z) < hitRadius) {
            damageEnemy(e, b.dmg);
            spawnBurst(b.mesh.position, b.burstColor || 0x4ade80, 5);
            hit = true;
            break;
          }
        }
        if (hit || b.life <= 0) { scene.remove(b.mesh); bullets.splice(i, 1); }
      }

      // Opponent Projectiles
      for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const eb = enemyBullets[i];
        eb.mesh.position.x += eb.vx;
        eb.mesh.position.z += eb.vz;
        if (eb.isDisc) eb.mesh.rotation.y += 0.25;
        eb.life--;
        if (Math.hypot(eb.mesh.position.x - playerGroup.position.x, eb.mesh.position.z - playerGroup.position.z) < 1.15) {
          if (playerInvuln <= 0) {
            stats.hp -= eb.dmg;
            playerInvuln = 16;
            shake = Math.max(shake, 0.28);
            spawnBurst(playerGroup.position, 0xef4444, 5);
            updateHUD();
            if (stats.hp <= 0) { promptReviveOrEnd(); break; }
          }
          scene.remove(eb.mesh); enemyBullets.splice(i, 1);
          continue;
        }
        if (eb.life <= 0) { scene.remove(eb.mesh); enemyBullets.splice(i, 1); }
      }

      if (!gameRunning || paused) return;

      // Update Opponents
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (e.flashTimer > 0) {
          e.flashTimer--;
          if (e.flashTimer === 0) { e.bodyMat.emissive.setHex(0x000000); e.bodyMat.emissiveIntensity = 0; }
        }
        const dx = playerGroup.position.x - e.mesh.position.x;
        const dz = playerGroup.position.z - e.mesh.position.z;
        const distToPlayer = Math.hypot(dx, dz) || 0.001;

        if (e.def.dashes) {
          if (e.dashTimer > 0) {
            e.dashTimer--;
            e.mesh.position.x += e.dashDirX * e.speed * 2.45;
            e.mesh.position.z += e.dashDirZ * e.speed * 2.45;
          } else {
            e.mesh.position.x += (dx / distToPlayer) * e.speed;
            e.mesh.position.z += (dz / distToPlayer) * e.speed;
            e.dashCooldown--;
            if (e.dashCooldown <= 0 && distToPlayer > 3.5 && distToPlayer < 20) {
              e.dashTimer = 20;
              e.dashCooldown = 140 + Math.floor(Math.random() * 60);
              e.dashDirX = dx / distToPlayer; e.dashDirZ = dz / distToPlayer;
            }
          }
          if (frame % (e.dashTimer > 0 ? 1 : 3) === 0) {
            const tMat = new THREE.MeshBasicMaterial({ color: e.def.trailColor || 0x38bdf8, transparent: true, opacity: 0.65 });
            const tMesh = new THREE.Mesh(trailSphereGeo, tMat);
            tMesh.position.set(e.mesh.position.x, 0.9, e.mesh.position.z);
            scene.add(tMesh);
            trails.push({ mesh: tMesh, mat: tMat, life: 15, maxLife: 15 });
          }
        } else if (e.def.teleports) {
          e.mesh.position.x += (dx / distToPlayer) * e.speed;
          e.mesh.position.z += (dz / distToPlayer) * e.speed;
          e.teleportCooldown--;
          if (e.teleportCooldown <= 0 && distToPlayer > 7 && distToPlayer < 24) {
            e.teleportCooldown = 160 + Math.floor(Math.random() * 80);
            spawnBurst(e.mesh.position, e.def.trailColor || 0xa855f7, 7);
            const jumpDist = Math.min(6.5, distToPlayer - 3.5);
            e.mesh.position.x += (dx / distToPlayer) * jumpDist;
            e.mesh.position.z += (dz / distToPlayer) * jumpDist;
            spawnBurst(e.mesh.position, e.def.trailColor || 0xa855f7, 7);
          }
        } else {
          e.mesh.position.x += (dx / distToPlayer) * e.speed;
          e.mesh.position.z += (dz / distToPlayer) * e.speed;
        }

        e.mesh.rotation.y += 0.04;
        if (e.shieldPivot) { e.shieldPivot.rotation.y += 0.09; e.shieldDisc.rotation.z += 0.14; }
        if (e.extraOrbit) e.extraOrbit.rotation.y += 0.12;

        if ((e.def.firesProj || e.def.throwsShield || e.isBoss) && distToPlayer < 22 && distToPlayer > 4) {
          e.projCooldown--;
          if (e.projCooldown <= 0) {
            if (e.isBoss) {
              e.projCooldown = 95;
              for (let k = 0; k < 6; k++) {
                const ba = (k / 6) * Math.PI * 2 + frame * 0.05;
                spawnEnemyProjectile(e.mesh.position, Math.sin(ba), Math.cos(ba), e.def.firesProj || 'voidOrb');
              }
            } else {
              e.projCooldown = 155 + Math.floor(Math.random() * 75);
              spawnEnemyProjectile(e.mesh.position, dx / distToPlayer, dz / distToPlayer, e.def.throwsShield ? 'shield' : e.def.firesProj);
            }
          }
        }

        if (e.lightningArcs.length > 0) {
          if (frame % 3 === 0) {
            e.lightningArcs.forEach((arc) => {
              arc.line.geometry.dispose();
              arc.line.geometry = buildLightningArcGeometry(arc.radius, arc.height);
            });
          }
          e.strikeCooldown--;
          if (e.strikeCooldown <= 0 && distToPlayer < 24) {
            e.strikeCooldown = e.isBoss ? 140 : 250;
            spawnThunderStrikeTelegraph(playerGroup.position.x, playerGroup.position.z, e.heroKey === 'void' ? 0xa855f7 : 0xfacc15);
          }
        }

        const touchDist = e.isBoss ? 2.5 : 1.4;
        if (distToPlayer < touchDist) {
          stats.hp -= (e.isBoss ? 1.15 : 0.55) * Math.min(1.8, 0.85 + currentStageCfg.diff * 0.15);
          shake = Math.max(shake, 0.25);
          updateHUD();
          if (stats.hp <= 0) { promptReviveOrEnd(); break; }
        }
      }

      if (!gameRunning || paused) return;

      // Telegraphed Lightning Strikes
      for (let i = lightningStrikes.length - 1; i >= 0; i--) {
        const s = lightningStrikes[i];
        s.timer--;
        if (!s.struck) {
          const progress = 1 - s.timer / s.maxTimer;
          const fillScale = Math.max(0.05, progress);
          s.innerDisc.scale.set(fillScale, fillScale, 1);
          s.innerMat.opacity = 0.22 + progress * 0.45;
          if (s.timer <= 0) {
            s.struck = true;
            s.timer = 14;
            playTone(260, 'sawtooth', 0.22, 0.09, 65);
            const boltMesh = new THREE.Mesh(
              new THREE.CylinderGeometry(0.22, 0.5, 16, 6),
              new THREE.MeshBasicMaterial({ color: s.colorHex === 0xa855f7 ? 0xe9d5ff : 0xfef08a, transparent: true, opacity: 0.95 })
            );
            boltMesh.position.set(s.x, 8, s.z);
            scene.add(boltMesh);
            s.boltMesh = boltMesh;
            spawnBurst(new THREE.Vector3(s.x, 0.2, s.z), s.colorHex, 14);
            if (Math.hypot(playerGroup.position.x - s.x, playerGroup.position.z - s.z) < 2.55 && playerInvuln <= 0) {
              stats.hp -= 12;
              playerInvuln = 16;
              shake = Math.max(shake, 0.45);
              updateHUD();
              if (stats.hp <= 0) promptReviveOrEnd();
            }
          }
        } else {
          const fade = Math.max(0, s.timer / 14);
          if (s.boltMesh) s.boltMesh.material.opacity = fade;
          s.outerMat.opacity = fade * 0.8;
          s.innerMat.opacity = fade * 0.5;
          if (s.timer <= 0) {
            scene.remove(s.outerRing); scene.remove(s.innerDisc);
            if (s.boltMesh) scene.remove(s.boltMesh);
            lightningStrikes.splice(i, 1);
          }
        }
      }

      if (!gameRunning || paused) return;

      // XP Gems
      for (let i = xpGems.length - 1; i >= 0; i--) {
        const g = xpGems[i];
        g.mesh.rotation.y += 0.07;
        g.mesh.position.y = 0.7 + Math.sin(frame * 0.08 + g.phase) * 0.14;
        const gx = playerGroup.position.x - g.mesh.position.x;
        const gz = playerGroup.position.z - g.mesh.position.z;
        const dist = Math.hypot(gx, gz);
        if (dist < 7.5 && dist > 0.001) {
          g.mesh.position.x += (gx / dist) * 0.36;
          g.mesh.position.z += (gz / dist) * 0.36;
        }
        if (dist < 1.35) {
          const gainedXp = Math.round(g.val * comboMultiplier);
          xp += gainedXp;
          if (comboMultiplier > 1) spawnFloatingDamage(g.mesh.position, `+${gainedXp} XP (${comboMultiplier}x)`, 'xp-pop');
          playTone(780, 'sine', 0.1, 0.05, 980);
          scene.remove(g.mesh);
          xpGems.splice(i, 1);
          if (xp >= xpNext) {
            xp -= xpNext;
            level++;
            xpNext = Math.floor(xpNext * 1.35);
            showLevelUp();
          }
          updateHUD();
        }
      }
    }

    const shakeX = shake > 0.01 ? (Math.random() - 0.5) * shake : 0;
    const shakeZ = shake > 0.01 ? (Math.random() - 0.5) * shake : 0;
    if (shake > 0) shake *= 0.84;

    const camY = save.settings.camZoom === 'wide' ? 26 : 22;
    const camZOffset = save.settings.camZoom === 'wide' ? 21 : 18;
    camera.position.set(playerGroup.position.x + shakeX, camY, playerGroup.position.z + camZOffset + shakeZ);
    camera.lookAt(playerGroup.position.x, 0, playerGroup.position.z);
    updateNameplates();
  } else if (!gameRunning) {
    // Cinematic Hub Orbit Camera around Doctor Doom
    playerGroup.rotation.y += 0.012;
    camera.position.set(Math.sin(ambientTick * 0.006) * 8, 5.2, Math.cos(ambientTick * 0.006) * 8);
    camera.lookAt(0, 1.5, 0);
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Initialize Hub & Visuals
applyDoomSkinVisuals();
applySettingsToEngine();
renderHub();
animate();
