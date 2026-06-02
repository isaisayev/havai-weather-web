/**
 * FAL AI Background Generator
 * Generates condition-specific weather backgrounds (images + videos)
 *
 * Images: fal-ai/nano-banana-2 (fast, synchronous)
 * Videos: fal-ai/kling-video/v3/pro/image-to-video (slow, queue-based)
 *
 * Run: node scripts/generate-backgrounds.mjs
 *
 * Condition → file mapping used by WeatherBackground.tsx:
 *   sunny         → sunny-bg.mp4  / sunny-bg.jpg
 *   partly_cloudy → home-bg.mp4   / home-bg.jpg     (original)
 *   cloudy        → cloudy-bg.jpg
 *   rainy         → rain-bg.mp4   / forecast-bg.jpg (original)
 *   stormy        → storm-bg.mp4  / storm-bg.jpg
 *   snowy         → snowy-bg.jpg
 *   foggy         → foggy-bg.jpg
 */

import { writeFileSync, readFileSync, existsSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT_DIR = join(ROOT, "public", "backgrounds");

const envContent = readFileSync(join(ROOT, ".env.local"), "utf8");
const FAL_KEY = envContent.match(/FAL_KEY=(.+)/)?.[1]?.trim();
if (!FAL_KEY) { console.error("FAL_KEY not found in .env.local"); process.exit(1); }

mkdirSync(OUT_DIR, { recursive: true });

// ─── FAL helpers ─────────────────────────────────────────────────────────────

async function falSync(modelId, input) {
  const res = await fetch(`https://fal.run/${modelId}`, {
    method: "POST",
    headers: { "Authorization": `Key ${FAL_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) { const t = await res.text(); throw new Error(`FAL ${modelId} error ${res.status}: ${t}`); }
  return await res.json();
}

async function falQueue(modelId, input) {
  const sub = await fetch(`https://queue.fal.run/${modelId}`, {
    method: "POST",
    headers: { "Authorization": `Key ${FAL_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const subText = await sub.text();
  if (!sub.ok) throw new Error(`Queue submit error ${sub.status}: ${subText}`);
  const { request_id, status_url, response_url } = JSON.parse(subText);
  console.log(`  ↳ queued  request_id=${request_id}`);

  const pollUrl = status_url ?? `https://queue.fal.run/${modelId}/requests/${request_id}/status`;
  const resultUrl = response_url ?? `https://queue.fal.run/${modelId}/requests/${request_id}`;

  let attempts = 0;
  while (true) {
    await new Promise(r => setTimeout(r, 10000));
    attempts++;
    const st = await fetch(`${pollUrl}?logs=1`, { headers: { "Authorization": `Key ${FAL_KEY}` } });
    const text = await st.text();
    if (!text.trim()) { console.log(`  ↳ waiting... (${attempts})`); continue; }
    let body;
    try { body = JSON.parse(text); } catch { console.log(`  ↳ non-JSON (${attempts}): ${text.slice(0, 120)}`); continue; }
    const status = body.status ?? body.state ?? "unknown";
    console.log(`  ↳ ${status} (attempt ${attempts})`);
    if (status === "COMPLETED") break;
    if (status === "FAILED" || status === "ERROR") throw new Error(`FAL job failed: ${JSON.stringify(body)}`);
    if (attempts > 130) throw new Error("Timeout after ~22 minutes");
  }

  const res = await fetch(resultUrl, { headers: { "Authorization": `Key ${FAL_KEY}` } });
  const resultText = await res.text();
  if (!res.ok) throw new Error(`Result fetch error ${res.status}: ${resultText}`);
  return JSON.parse(resultText);
}

async function download(url, destPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed ${res.status}: ${url}`);
  const buf = await res.arrayBuffer();
  writeFileSync(destPath, Buffer.from(buf));
  const kb = Math.round(buf.byteLength / 1024);
  console.log(`  ↳ saved   ${destPath.replace(ROOT, ".")} (${kb} KB)`);
}

// ─── Step 1 — Images ─────────────────────────────────────────────────────────

const IMAGES = [
  // ── Original (partly_cloudy + rainy poster) ──
  {
    name: "home-bg",
    prompt: "Cinematic aerial view of dramatic sky at golden hour, vast cloudscape with rays of sunlight breaking through heavy clouds, deep blue and amber tones, photorealistic, ultra wide angle, no text, no people, horizontal composition",
  },
  {
    name: "forecast-bg",
    prompt: "Stormy sky with dynamic rain clouds, lightning in the distance, deep purple and dark blue atmosphere, cinematic wide shot, moody dramatic weather, photorealistic, no text, no people, horizontal composition",
  },
  {
    name: "dark-bg",
    prompt: "Clear night sky with scattered stars and thin ethereal clouds, deep navy blue gradient, peaceful atmosphere, cinematic wide shot, no text, no people, minimal and clean, horizontal",
  },

  // ── New condition-specific ──
  {
    name: "sunny-bg",
    prompt: "Breathtaking vivid blue sky on a perfect sunny day, bright golden sunlight, a few white fluffy clouds, cinematic aerial wide angle, photorealistic, warm tones, ultra high definition, no text, no people, horizontal",
  },
  {
    name: "cloudy-bg",
    prompt: "Overcast gray sky completely covered with thick cloud layers, dramatic cloud formations, silver and dark gray tones, diffused light, cinematic wide shot, photorealistic, no sun visible, moody atmospheric, no text, no people, horizontal",
  },
  {
    name: "storm-bg",
    prompt: "Dramatic thunderstorm at night with lightning bolts striking the horizon, dark purple and black storm clouds, electric atmosphere, cinematic epic wide angle, photorealistic, no text, no people, horizontal",
  },
  {
    name: "snowy-bg",
    prompt: "Serene winter sky with softly falling snowflakes, pale blue-gray sky, gentle light, snow-covered landscape visible at the bottom, peaceful atmosphere, cinematic wide shot, photorealistic, no text, no people, horizontal",
  },
  {
    name: "foggy-bg",
    prompt: "Dense mysterious fog rolling over a landscape, soft diffused light, muted gray-white and pale blue atmosphere, ethereal and calm, cinematic wide shot, photorealistic, no text, no people, horizontal",
  },
];

const URL_CACHE_PATH = join(OUT_DIR, ".url-cache.json");
let urlCache = {};
try {
  if (existsSync(URL_CACHE_PATH)) urlCache = JSON.parse(readFileSync(URL_CACHE_PATH, "utf8"));
} catch { /* fresh start */ }

function saveUrlCache() {
  writeFileSync(URL_CACHE_PATH, JSON.stringify(urlCache, null, 2));
}

console.log("\n━━━ STEP 1 — Generating images (nano-banana-2) ━━━\n");

const imageUrls = {};

for (const img of IMAGES) {
  const dest = join(OUT_DIR, `${img.name}.jpg`);
  if (existsSync(dest) && urlCache[img.name]) {
    console.log(`✓ ${img.name}.jpg already exists (cached URL available)`);
    imageUrls[img.name] = urlCache[img.name];
    continue;
  }
  console.log(`Generating ${img.name}.jpg ...`);
  try {
    const result = await falSync("fal-ai/nano-banana-2", {
      prompt: img.prompt,
      aspect_ratio: "16:9",
      resolution: "2K",
      output_format: "jpeg",
      num_images: 1,
    });
    const url = result.images?.[0]?.url;
    if (!url) throw new Error(`No image URL in response: ${JSON.stringify(result)}`);
    imageUrls[img.name] = url;
    urlCache[img.name] = url;
    await download(url, dest);
    saveUrlCache();
    console.log(`✓ ${img.name}.jpg done`);
  } catch (err) {
    console.error(`✗ ${img.name}.jpg failed:`, err.message);
  }
}

// ─── Step 2 — Videos ─────────────────────────────────────────────────────────

const VIDEOS = [
  // ── Original ──
  {
    name: "home-bg",
    sourceImage: "home-bg",
    prompt: "Slow motion timelapse of dramatic clouds drifting across a wide open sky, golden hour lighting, rays of sunlight piercing through clouds, seamless loop, no camera shake, ultra wide shot, no text, no people, calm cinematic mood",
  },
  {
    name: "rain-bg",
    sourceImage: "forecast-bg",
    prompt: "Cinematic slow motion rain falling against a dark moody sky, bokeh rain drops, deep blue stormy atmosphere, seamless loop, ultra wide shot, no text, no people, atmospheric and calm",
  },

  // ── New condition-specific ──
  {
    name: "sunny-bg",
    sourceImage: "sunny-bg",
    prompt: "Slow pan across a vivid blue sky on a perfect sunny day, white clouds drifting gently, warm golden sunlight, seamless loop, ultra wide shot, no text, no people, peaceful cinematic mood",
  },
  {
    name: "storm-bg",
    sourceImage: "storm-bg",
    prompt: "Dramatic thunderstorm with lightning flashing in dark stormy clouds, intense rain, electric atmosphere, seamless loop, ultra wide shot, no text, no people, cinematic and powerful",
  },
];

console.log("\n━━━ STEP 2 — Generating videos (kling-video v3 pro) ━━━\n");
console.log("⏳ Video generation takes 5–15 min each. Be patient.\n");

for (const vid of VIDEOS) {
  const dest = join(OUT_DIR, `${vid.name}.mp4`);
  if (existsSync(dest)) {
    console.log(`✓ ${vid.name}.mp4 already exists, skipping`);
    continue;
  }
  const sourceUrl = imageUrls[vid.sourceImage];
  if (!sourceUrl) {
    console.warn(`⚠ No remote URL for ${vid.sourceImage}.jpg — delete it and re-run to get a fresh URL.`);
    continue;
  }
  console.log(`Generating ${vid.name}.mp4 (source: ${vid.sourceImage}.jpg) ...`);
  try {
    const result = await falQueue("fal-ai/kling-video/v3/pro/image-to-video", {
      prompt: vid.prompt,
      start_image_url: sourceUrl,
      duration: 10,
      generate_audio: false,
    });
    const url = result.video?.url;
    if (!url) throw new Error(`No video URL in response: ${JSON.stringify(result)}`);
    await download(url, dest);
    console.log(`✓ ${vid.name}.mp4 done`);
  } catch (err) {
    console.error(`✗ ${vid.name}.mp4 failed:`, err.message);
  }
}

console.log("\n━━━ All done ━━━");
console.log("Files in public/backgrounds/:");
import("fs").then(({ readdirSync }) => {
  readdirSync(OUT_DIR).filter(f => !f.startsWith(".")).forEach(f => console.log("  ", f));
});
