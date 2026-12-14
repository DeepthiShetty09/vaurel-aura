/**
 * VAUREL AURA ("WEAR YOUR AURA") — Studio Photo Generator (Single Image per Size)
 * Reads scripts/photo_specs_manifest.json and generates clean studio bottle photographs
 * via OpenAI Image API directly into public/images/products/{slug}-{size}.jpg.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'D:/VAUREL AURA';
const MANIFEST_PATH = path.join(ROOT, 'scripts/photo_specs_manifest.json');
const OUT_DIR = path.join(ROOT, 'public/images/products');

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = { slug: null, limit: 10, all: false, dryRun: !process.env.OPENAI_API_KEY };
  for (const a of args) {
    if (a === '--all') opts.all = true;
    if (a === '--dry-run') opts.dryRun = true;
    if (a.startsWith('--slug=')) opts.slug = a.split('=')[1];
    if (a.startsWith('--limit=')) opts.limit = Number(a.split('=')[1]) || 10;
  }
  return opts;
}

async function generateWithOpenAI(prompt, outPath) {
  const apiKey = process.env.OPENAI_API_KEY;
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-image-1',
      prompt,
      size: '1024x1536',
      quality: 'high',
      output_format: 'jpeg',
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI API error ${res.status}: ${text}`);
  }
  const data = await res.json();
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) throw new Error('No image payload returned.');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
}

async function main() {
  const opts = parseArgs();
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const targets = opts.slug
    ? manifest.products.filter((p) => p.slug === opts.slug)
    : opts.all
      ? manifest.products
      : manifest.products.slice(0, opts.limit);

  console.log(
    `VAUREL AURA Studio Photo Generator — ${targets.length} products (${
      opts.dryRun ? 'DRY RUN — set OPENAI_API_KEY to render' : 'LIVE API RENDER'
    })`
  );

  let count = 0;
  for (const prod of targets) {
    for (const [sz, szSpec] of Object.entries(prod.photoSpecs.sizes)) {
      const outPath = path.join(OUT_DIR, path.basename(szSpec.imageFile));
      if (opts.dryRun) {
        console.log(`[DRY] ${prod.slug} (${sz}) -> ${path.basename(outPath)}`);
      } else {
        console.log(`Rendering ${prod.slug} (${sz})...`);
        await generateWithOpenAI(szSpec.prompt, outPath);
      }
      count += 1;
    }
  }
  console.log(`Completed ${count} photo tasks.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
