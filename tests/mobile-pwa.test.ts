import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = path.resolve(import.meta.dirname, "..");

test("mobile viewport, safe-area CSS, hero fix, and PWA manifest are configured", () => {
  const layout = readFileSync(path.join(ROOT, "app", "layout.tsx"), "utf8");
  const css = readFileSync(path.join(ROOT, "app", "globals.css"), "utf8");
  const manifestRaw = readFileSync(
    path.join(ROOT, "public", "manifest.webmanifest"),
    "utf8",
  );

  assert.match(layout, /export const viewport:\s*Viewport/);
  assert.match(layout, /viewportFit:\s*"cover"/);
  assert.match(layout, /manifest:\s*"\/manifest\.webmanifest"/);
  assert.match(css, /overflow-x:\s*clip/);
  assert.match(css, /\.hero-vertical\s*\{\s*display:\s*none;/);
  assert.match(css, /font-size:\s*16px/);
  assert.match(css, /min-height:\s*44px/);

  const manifest = JSON.parse(manifestRaw) as {
    short_name: string;
    display: string;
    icons: Array<{ src: string }>;
  };
  assert.equal(manifest.short_name, "SEKISHO");
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.length >= 2);

  for (const icon of manifest.icons) {
    const bytes = readFileSync(path.join(ROOT, "public", icon.src.replace(/^\//, "")));
    assert.ok(bytes.byteLength > 0, `icon ${icon.src} must exist`);
  }
});
