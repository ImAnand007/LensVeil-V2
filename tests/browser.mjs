import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const base = process.env.LENSVEIL_URL ?? "http://127.0.0.1:3100";
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base)) throw Error("Use a loopback test URL");
const args = ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"];
async function open(t, { mobile = false, webgl = true, slow = false } = {}) {
  const browser = await chromium.launch({
    channel: process.env.LENSVEIL_BROWSER || "chrome",
    headless: true, args: webgl ? args : [...args, "--disable-webgl"],
  });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: mobile ? { width: 375, height: 812 } : { width: 1440, height: 900 },
    hasTouch: mobile, isMobile: mobile, reducedMotion: "reduce",
  });
  page.setDefaultTimeout(slow ? 45000 : 10000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
  t.after(() => assert.deepEqual(errors, []));
  if (slow) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false, latency: 150, downloadThroughput: 375000, uploadThroughput: 125000,
    });
  }
  return page;
}
const button = (page, name) => page.getByRole("button", {name, exact: true});
const click = (page, name) => button(page, name).click();
const visible = (page, name) => button(page, name).waitFor({state:"visible"});

test("profile matches, filters, search, preview and guest link round trip", async t => {
  const page = await open(t);
  await page.goto(base, {waitUntil:"domcontentloaded"});
  await visible(page, "Unlocked (4)");
  await click(page, "Unlocked (4)");
  assert.equal(await page.locator("article").count(), 4);
  await click(page, "All (54)");
  const search = page.getByPlaceholder("Search title, camera, lens...");
  await search.fill("Solo - Person 37");
  assert.equal(await page.locator("article").count(), 1);
  await search.fill("");
  await click(page,"Preview Unmasked");
  await visible(page,"Unlocked (54)");
  await click(page,"Turn veil back on");
  await click(page,"Share");
  const link = await page.locator("input[readonly]").inputValue();
  assert.equal(new URL(link).searchParams.get("person"), "guest");
  await page.goto(link);
  await visible(page,"Unverified Guest");
  await visible(page,"Unlocked (0)");
  await click(page,"Groups (4)");
  await page.locator("article").first().click();
  assert.equal(await page.getByRole("button",{name:"Close group expansion"}).count(),0);
  assert.ok(await button(page,"Frame Veiled").isDisabled());
  assert.ok(await page.getByLabel("Preview dissolve").isDisabled());
  await click(page,"Close studio viewer");
  await click(page,"500");
  await visible(page,"Unlocked (0)");
  await visible(page,"All (504)");
});

test("mobile gallery works without WebGL on a throttled connection", async t => {
  const page = await open(t,{mobile:true, webgl:false, slow:true});
  const start = Date.now();
  await page.goto(base + "/?person=p2&people=50&veil=1",{waitUntil:"domcontentloaded"});
  await visible(page, "Unlocked (5)");
  t.diagnostic("Gallery interactive in " + (Date.now() - start) + " ms at 3 Mbps / 150 ms");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.ok(await button(page, "3D Spatial Wall").isDisabled());
  await click(page, "Groups (4)");
  await page.locator("article").first().click();
  await visible(page, "Close group expansion");
  await click(page, "Close group expansion");
  await click(page, "Solo (50)");
  await page.locator("article").nth(1).click();
  await visible(page, "Close studio viewer");
  await click(page, "Close studio viewer");
});

test("camera starts, produces a frame and stops on close using a synthetic stream", async t => {
  const page = await open(t);
  await page.goto(base);
  await button(page,"Compare photo").first().click();
  await click(page,"Start Webcam Scan");
  await page.waitForFunction(() => document.querySelector("video")?.videoWidth > 0);
  const track = await page.locator("video").evaluateHandle(v => v.srcObject.getVideoTracks()[0]);
  await click(page,"Capture & Match");
  await visible(page,"Start Webcam Scan");
  assert.equal(await track.evaluate(track => track.readyState), "ended");
  await click(page,"Start Webcam Scan");
  await page.waitForFunction(() => document.querySelector("video")?.videoWidth > 0);
  const next = await page.locator("video").evaluateHandle(v => v.srcObject.getVideoTracks()[0]);
  await click(page,"Close modal");
  await page.waitForFunction(track => track.readyState === "ended", next);
});

test("the HTML entry explains how to reach the live gallery", async t => {
  const page = await open(t);
  await page.goto(pathToFileURL(resolve("lensveil-static.html")).href);
  assert.match(await page.locator("body").innerText(), /LensVeil/);
  assert.equal(await page.locator("a").first().getAttribute("href"),"http://127.0.0.1:3100/");
});

test("selecting the current profile again keeps results and a legacy invite opens as guest", async t => {
  const page = await open(t);
  await page.goto(base);
  await visible(page,"Unlocked (4)");
  await click(page,"Person 1 (You)");
  await page.getByRole("button", {name:/Person 1 \(You\)\s*p1/}).click();
  await visible(page,"Unlocked (4)");
  await page.goto(base + "/?veil=1&people=50");
  await visible(page,"Unverified Guest");
  await visible(page,"Unlocked (0)");
  await page.goto(base + "/?person=p900&people=50&veil=1");
  await visible(page,"Unverified Guest");
  await visible(page,"Unlocked (0)");
});

test("a local image remains in the tab and reload clears it", async t => {
  const page = await open(t);
  await page.goto(base);
  await visible(page,"Unlocked (4)");
  const png = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#607de9";
    ctx.fillRect(0, 0, 300, 150);
    return canvas.toDataURL().split(",")[1];
  });
  await click(page,"Upload & Enroll");
  await page.locator('input[type=file][multiple]').setInputFiles({
    name:"test-pattern.png", mimeType:"image/png", buffer:Buffer.from(png,"base64"),
  });
  await click(page,"Add to Biometric Gallery");
  await page.getByText(/Added 1 local photo/).waitFor();
  await click(page,"Close modal");
  await visible(page,"Unlocked (5)");
  const source = await page.getByAltText("test-pattern").getAttribute("src");
  assert.ok(source.startsWith("data:image/png"));
  await page.reload();
  await visible(page,"All (54)");
  assert.equal(await page.getByAltText("test-pattern").count(),0);
});

test("desktop shader, 3D wall, pagination and theme toggle", async t => {
  const page = await open(t);
  await page.goto(base);
  await visible(page,"Unlocked (4)");
  await page.locator("canvas").first().waitFor({state:"visible"});
  await page.getByTitle("Daylight").click();
  await page.locator("html.light").waitFor({state:"attached"});
  await page.getByRole("button",{name:/Load 24 More Frames/}).click();
  assert.equal(await page.locator("article").count(),48);
  await click(page,"3D Spatial Wall");
  await page.locator("canvas").nth(1).waitFor({state:"visible"});
  await click(page,"Contact Sheet");
  assert.equal(await page.locator("article").count(),48);
});

test("film grain changes the studio PNG export and reset restores it", async t => {
  const page = await open(t, {webgl:false});
  await page.goto(base);
  await visible(page,"Unlocked (4)");
  await page.locator("article").first().click();
  await click(page,"2D Studio Loupe");
  const frame = async () => {
    const pending = page.waitForEvent("download");
    await click(page,"Download Unveiled Frame");
    const download = await pending;
    assert.equal(download.suggestedFilename(), "solo-p1-lensveil.png");
    const chunks = [];
    for await (const part of await download.createReadStream()) chunks.push(part);
    return Buffer.concat(chunks);
  };
  const preview = page.locator("canvas[aria-label]");
  const pixels = () => preview.evaluate(c => Array.from(c.getContext("2d").getImageData(100,100,16,16).data).join(","));
  await page.waitForFunction(() => document.querySelector("canvas[aria-label]")?.width === 720);
  const baseline = await pixels();
  const first = await frame();
  assert.equal(first.toString("ascii",1,4),"PNG");
  await page.getByRole("slider",{name:/Film Grain/}).press("End");
  assert.ok(!(await frame()).equals(first), "Grain must affect exported pixels");
  assert.ok((await pixels()) !== baseline, "Grain must affect preview pixels");
  await click(page,"Reset retouch");
  assert.ok((await frame()).equals(first));
  // The preview redraws once its image has been decoded again.
  let restored = false;
  for (let i = 0; i < 40 && !restored; i++) {
    restored = (await pixels()) === baseline;
    if (!restored) await page.waitForTimeout(50);
  }
  assert.ok(restored, "Reset must restore the original preview");
});
