import fs from "node:fs/promises";
import path from "node:path";

const manifest = JSON.parse(await fs.readFile("petfinder-photo-manifest.json", "utf8"));
let site = await fs.readFile("site.js", "utf8");
let changed = false;
let saved = 0, alreadySaved = 0, failed = 0;

for (const item of manifest) {
  const destination = item.path;
  await fs.mkdir(path.dirname(destination), { recursive: true });
  try {
    await fs.access(destination);
    alreadySaved++;
    if (site.includes(item.source)) {
      site = site.split(item.source).join(destination);
      changed = true;
    }
    continue;
  } catch {}

  try {
    const response = await fetch(item.source, {
      headers: {
        "User-Agent": "NoPawsLeftBehindKittyRescuePhotoBackup/1.0",
        "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
      },
      signal: AbortSignal.timeout(30000)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const type = response.headers.get("content-type") || "";
    if (!type.toLowerCase().startsWith("image/")) throw new Error(`Unexpected content type: ${type}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 1024) throw new Error("Image response was unexpectedly small");
    await fs.writeFile(destination, bytes);
    if (site.includes(item.source)) {
      site = site.split(item.source).join(destination);
      changed = true;
    }
    saved++;
  } catch (error) {
    failed++;
    console.warn(`Could not back up ${item.source}: ${error.message}`);
  }
}

if (changed) await fs.writeFile("site.js", site);
console.log(JSON.stringify({ total: manifest.length, saved, alreadySaved, failed, siteReferencesUpdated: changed }, null, 2));
