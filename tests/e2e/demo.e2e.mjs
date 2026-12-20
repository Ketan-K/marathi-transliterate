import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const rootDir = path.resolve(process.cwd());
const demoHtml = fs.readFileSync(path.join(rootDir, "docs/index.html"), "utf8");
const bundleJs = fs.readFileSync(
  path.join(rootDir, "dist/marathi-transliterate.min.js"),
  "utf8"
);

const server = http.createServer((req, res) => {
  if (req.url === "/dist/marathi-transliterate.min.js") {
    res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
    res.end(bundleJs);
    return;
  }
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(demoHtml);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/`;

let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  const errors = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });

  // Always serve the local freshly built bundle instead of stale npm @latest
  await page.route("**/marathi-transliterate.min.js", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/javascript; charset=utf-8",
      body: bundleJs
    })
  );

  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });

  const getFieldState = () =>
    page.evaluate(() => {
      const el = document.querySelector("#tr-input");
      const popup = document.querySelector(".devanagari-suggestion-popup");
      return {
        value: el.value,
        selectionStart: el.selectionStart,
        selectionEnd: el.selectionEnd,
        popupDisplay: popup ? getComputedStyle(popup).display : null,
        popupCount: popup ? popup.children.length : 0
      };
    });

  const setField = (value, pos) =>
    page.evaluate(
      ({ v, p }) => {
        const el = document.querySelector("#tr-input");
        el.focus();
        el.value = v;
        el.setSelectionRange(p, p);
      },
      { v: value, p: pos }
    );

  // 1. Instant mode renders Marathi output and syncs live code snippet
  assert.match(await page.locator("#tr-output").textContent(), /साखर/);
  assert.match(await page.locator("#live-code").textContent(), /transliterate/);

  await page.click("#fmt-cdn");
  assert.match(await page.locator("#live-code").textContent(), /MarathiTransliterate/);

  // 2. Live IME mode: full keyboard matrix
  await page.click("#mode-ime");
  await page.click("#tr-input");

  // 2a. "sakhar" + Space -> "साखर ", caret strictly at 5 (after trailing space)
  await page.keyboard.type("sakhar");
  let state = await getFieldState();
  assert.equal(state.value, "sakhar");
  assert.equal(state.popupDisplay, "flex");

  await page.keyboard.press("Space");
  // Wait a tick to ensure no async setTimeout/selectionchange clobbers the caret
  await page.waitForTimeout(100);
  state = await getFieldState();
  assert.equal(state.value, "साखर ");
  assert.equal(state.selectionStart, 5);
  assert.equal(state.selectionEnd, 5);
  assert.equal(state.popupDisplay, "none");
  assert.equal(state.popupCount, 0);

  // 2b. Sequential word "kanda" + Space -> "साखर कांदा ", caret at 11
  await page.keyboard.type("kanda");
  await page.keyboard.press("Space");
  await page.waitForTimeout(100);
  state = await getFieldState();
  assert.equal(state.value, "साखर कांदा ");
  assert.equal(state.selectionStart, 11);
  assert.equal(state.selectionEnd, 11);

  // 2c. Mid-text insert before "कांदा": "साखर aniकांदा" + Space -> "साखर आणि कांदा", caret at 9
  await setField("साखर कांदा", 5);
  await page.keyboard.type("ani");
  await page.keyboard.press("Space");
  await page.waitForTimeout(100);
  state = await getFieldState();
  assert.equal(state.value, "साखर आणि कांदा");
  assert.equal(state.selectionStart, 9);
  assert.equal(state.selectionEnd, 9);
  assert.equal(state.popupDisplay, "none");

  // 2d. Word followed by existing space: no double space, caret at 5, no popup reopen
  await setField("sakhar kanda", 6);
  await page.evaluate(() => {
    document.querySelector("#tr-input").dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.keyboard.press("Space");
  await page.waitForTimeout(150);
  state = await getFieldState();
  assert.equal(state.value, "साखर kanda");
  assert.equal(state.selectionStart, 5);
  assert.equal(state.selectionEnd, 5);
  assert.equal(state.popupDisplay, "none");
  assert.equal(state.popupCount, 0);

  // 2e. Enter converts without trailing space
  await setField("साखर ", 5);
  await page.keyboard.type("kanda");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  state = await getFieldState();
  assert.equal(state.value, "साखर कांदा");
  assert.equal(state.selectionStart, 10);

  // 2f. Tab converts with trailing space
  await setField("", 0);
  await page.keyboard.type("tel");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(100);
  state = await getFieldState();
  assert.equal(state.value, "तेल ");
  assert.equal(state.selectionStart, 4);

  // 2g. Backspace undo restores original word and caret
  await setField("", 0);
  await page.keyboard.type("sakhar");
  await page.keyboard.press("Space");
  await page.keyboard.press("Backspace");
  await page.waitForTimeout(100);
  state = await getFieldState();
  assert.equal(state.value, "sakhar");
  assert.equal(state.selectionStart, 6);

  // 2h. ArrowDown + Space picks 2nd candidate
  await setField("", 0);
  await page.keyboard.type("sakhar");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  await page.waitForTimeout(100);
  state = await getFieldState();
  assert.equal(state.value, "सखर ");
  assert.equal(state.selectionStart, 4);

  // 2i. Digit 2 picks 2nd candidate directly
  await setField("", 0);
  await page.keyboard.type("sakhar");
  await page.keyboard.press("2");
  await page.waitForTimeout(100);
  state = await getFieldState();
  assert.equal(state.value, "सखर ");
  assert.equal(state.selectionStart, 4);

  // 2j. Escape dismisses popup without replacing
  await setField("", 0);
  await page.keyboard.type("sakhar");
  await page.keyboard.press("Escape");
  state = await getFieldState();
  assert.equal(state.value, "sakhar");
  assert.equal(state.popupDisplay, "none");

  // 2k. Ctrl+M toggles Live IME off (Space behaves normally)
  await page.keyboard.press("Control+m");
  await page.keyboard.press("Space");
  state = await getFieldState();
  assert.equal(state.value, "sakhar ");

  // 3. Gender tab
  await page.click("#tab-gender");
  await page.fill("#gender-input", "शिक्षक");
  assert.equal(await page.locator("#g-formatted").textContent(), "तो शिक्षक");
  assert.equal(await page.locator("#g-opposite").textContent(), "शिक्षिका");

  // 4. Search tab
  await page.click("#tab-search");
  await page.fill("#search-input", "soya tel");
  assert.match(await page.locator("#search-results").textContent(), /सोयाबीन तेल/);

  // 5. Theme toggle updates meta color-scheme
  const initialScheme = await page
    .locator('meta[name="color-scheme"]')
    .getAttribute("content");
  await page.click("#theme-toggle");
  const toggledScheme = await page
    .locator('meta[name="color-scheme"]')
    .getAttribute("content");
  assert.notEqual(toggledScheme, initialScheme);

  assert.deepEqual(errors, []);
  console.log("✓ All Chromium E2E checks passed!");
} finally {
  if (browser) await browser.close();
  server.close();
}
