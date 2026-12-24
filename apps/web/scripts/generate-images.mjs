// One-off generator for the uniform 800x450 crop placeholder images.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images", "batches");
mkdirSync(outDir, { recursive: true });

const crops = [
  ["mango", "🥭", "#fef08a", "#f97316", "Himsagar mangoes"],
  ["rice", "🌾", "#fde68a", "#b45309", "Rice paddy harvest"],
  ["potato", "🥔", "#e7d3b5", "#92400e", "Fresh potatoes"],
  ["tomato", "🍅", "#fecaca", "#dc2626", "Ripe tomatoes"],
  ["litchi", "🍒", "#fbcfe8", "#e11d48", "Lychee fruit"],
  ["jackfruit", "🍈", "#d9f99d", "#4d7c0f", "Jackfruit"],
  ["onion", "🧅", "#e9d5ff", "#9333ea", "Red onions"],
  ["tea", "🍵", "#bbf7d0", "#15803d", "Tea leaves"],
  ["sugarcane", "🌿", "#ecfccb", "#3f6212", "Sugarcane"],
  ["wheat", "🌾", "#fed7aa", "#c2410c", "Wheat field"],
  ["default", "🧺", "#dcfce7", "#16a34a", "KrishiHaat harvest"],
];

for (const [slug, emoji, c1, c2, label] of crops) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c1}"/>
      <stop offset="1" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#bg)"/>
  <circle cx="690" cy="80" r="140" fill="#ffffff" opacity="0.22"/>
  <circle cx="100" cy="380" r="110" fill="#ffffff" opacity="0.18"/>
  <circle cx="400" cy="225" r="135" fill="#ffffff" opacity="0.35"/>
  <text x="400" y="285" font-size="150" text-anchor="middle">${emoji}</text>
</svg>
`;
  writeFileSync(join(outDir, `${slug}.svg`), svg, "utf8");
}
console.log(`wrote ${crops.length} svg images to ${outDir}`);
