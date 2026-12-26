import test from "node:test";
import assert from "node:assert/strict";

const base = process.env.LENSVEIL_URL ?? "http://127.0.0.1:3100";
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base)) throw Error("Use a loopback test URL");

test("home page renders the gallery", async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Gallery Collection/);
});

test("sample tile endpoint returns solo and group SVGs", async () => {
  for (const id of ["solo-p1", "solo-p2000", "grp-4"]) {
    const response = await fetch(base + "/api/tile?id=" + id);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /^image\/svg\+xml/);
    assert.match(await response.text(), new RegExp(id.toUpperCase()));
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  }
});

test("unknown sample IDs and out-of-range profiles are rejected", async () => {
  for (const id of ["photo", "grp-5", "solo-p2001", "solo-p0"]) {
    assert.equal((await fetch(base + "/api/tile?id=" + id)).status, 400);
  }
});
