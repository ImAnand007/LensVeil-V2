// Builds the server-free version into .next-static. It works from any folder on a plain web host.
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const run = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_LENSVEIL_STATIC: "1" },
});
if (run.status) process.exit(run.status);

// Next resolves web worker files from the site root. Resolve them from the page's own folder.
const dir = ".next-static/_next/static/chunks/";
const chunkList = /\.map\((\w+)=>(\w+\.h\("string"==typeof \1\?\1:\1\.path,\w+\))\)\.reverse\(\)/g;
const basePath = /(\.reverse\(\)),(\w+\.X),(\w+)\]/g;
const workerUrl = /new URL\((\w+\.h\(\w+,\w+\)),location\.origin\)/g;
let patched = 0;
for (const name of readdirSync(dir).filter((file) => file.endsWith(".js"))) {
  const code = readFileSync(dir + name, "utf8");
  const next = code
    .replace(chunkList, ".map($1=>new URL($2,document.baseURI).href).reverse()")
    .replace(basePath, "$1,$2,new URL($3,document.baseURI).href]")
    .replace(workerUrl, "new URL($1,document.baseURI)");
  if (next === code) continue;
  writeFileSync(dir + name, next);
  patched++;
}
if (!patched) throw new Error("The worker loader was not found. Check it after updating Next.js.");
console.log("Static build ready in .next-static");
