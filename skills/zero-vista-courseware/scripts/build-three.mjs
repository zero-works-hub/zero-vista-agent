// Run in a project with local vite and three packages. No CDN, no global install.
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [base, entry, out] = process.argv.slice(2);
if (process.argv.length !== 5 || !out.endsWith(".html")) {
  throw Error("用法：node build-three.mjs <二维课件.html> <三维入口.js> <新文件.html>");
}
const require = createRequire(resolve("package.json"));
const { build } = await import(pathToFileURL(require.resolve("vite")));
const three = resolve(dirname(require.resolve("three")), "..");
const { version } = JSON.parse(await readFile(resolve(three, "package.json"), "utf8"));
const license = await readFile(resolve(three, "LICENSE"), "utf8");
const html = await readFile(base, "utf8");
if (!/<\/body>\s*<\/html>\s*$/i.test(html) || html.includes('id="vista-three"')) {
  throw Error("需要完整且尚未附加三维脚本的 HTML");
}

const bundle = await build({
  configFile: false, envDir: false, publicDir: false, logLevel: "warn",
  resolve: { dedupe: ["three"] },
  build: {
    write: false, target: "es2022", modulePreload: false,
    lib: { entry: resolve(entry), formats: ["iife"], name: "VistaScene" },
  },
});
const files = [bundle].flat().flatMap(result => result.output);
const [chunk] = files;
if (files.length !== 1 || chunk.type !== "chunk" || chunk.imports.length || chunk.dynamicImports.length) {
  throw Error("三维入口须能打成一个自包含脚本。请先内联资源并移除额外分包。");
}
const script = chunk.code.replace(/<\/script/gi, "<\\/script");
const notice = license.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const extension = '<template id="three-notice"><pre>Three.js ' + version + "\n" + notice +
  '</pre></template>\n<script id="vista-three">' + script + "</script>\n";
await writeFile(out, html.replace(/<\/body>\s*<\/html>\s*$/i, end => extension + end), { flag: "wx" });
console.log(out, "Three.js", version);
