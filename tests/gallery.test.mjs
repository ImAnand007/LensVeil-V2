import test from "node:test";
import assert from "node:assert/strict";
import { createDataset } from "../src/data/sampleGallery.ts";
import { cosineSimilarity } from "../src/lib/faceDescriptor.ts";

test("the default viewer matches only their own solo and three groups", () => {
  const { people, portraits } = createDataset();
  const ids = portraits.filter(photo => photo.embeddings.some(
    v => cosineSimilarity(people[0].vec, v) >= 0.65
  )).map(photo => photo.id);
  assert.deepEqual(ids, ["solo-p1", "grp-1", "grp-2", "grp-3"]);
});

test("demo identities remain distinct through the 500-person preset", () => {
  const { people, portraits } = createDataset(500, 120);
  for (const index of [0, 1, 49, 119, 120, 499]) {
    for (const photo of portraits) {
      const match = photo.embeddings.some(v => cosineSimilarity(people[index].vec, v) >= 0.45);
      assert.equal(match, photo.faceIds.includes(people[index].id), people[index].id + " / " + photo.id);
    }
  }
});

test("a tiny gallery contains no single-person group", () => {
  const data = createDataset(2, 2);
  assert.equal(data.people.length, 2);
  assert.equal(data.portraits.length, 5);
  for (const item of data.portraits) assert.equal(item.isGroup, item.faceIds.length > 1);
});
