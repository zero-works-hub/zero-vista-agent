// Run from a project with Playwright installed. STUDIO_BROWSER defaults to chrome.
// Import checkOffline(path, async (frame, mode) => {...}) to exercise lesson-specific behavior.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

async function checkView(browser, file, mode, exercise) {
  const embedded = mode === "iframe";
  const viewport = mode === "mobile" ? { width: 390, height: 844 } : { width: 1366, height: 768 };
  const context = await browser.newContext({ offline: true, serviceWorkers: "block", viewport });
  const errors = [];
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const host = "https://vista.invalid/preview/index.html";
    const url = embedded ? new URL("lesson.html", host).href : pathToFileURL(file).href;
    context.on("request", request => {
      if (request.isNavigationRequest() && (request.url() === url || (embedded && request.url() === host))) return;
      if (!/^(data|about|blob):/.test(request.url())) errors.push("外部资源 " + request.url().slice(0, 180));
    });
    page.on("websocket", () => errors.push("尝试建立 WebSocket 连接"));
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error") errors.push(message.text().slice(0, 200));
    });
    if (embedded) {
      // Serve both navigations in memory, without starting a server or going online.
      await page.route(host, route => route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: '<iframe title="课件" sandbox="allow-scripts" width="1100" height="660" src="./lesson.html"></iframe>',
      }));
      await page.route(url, route => route.fulfill({ path: file, contentType: "text/html; charset=utf-8" }));
      await page.goto(host);
    } else {
      await page.goto(url);
    }
    const frame = embedded ? page.frames()[1] : page.mainFrame();
    await frame.locator("body").waitFor({ state: "visible" });
    await frame.evaluate(() => document.fonts.ready.then(() => true));
    if (exercise) await exercise(frame, mode);
    // Catch initial asynchronous renders. Late loads need the corresponding interaction test.
    await page.waitForTimeout(350);
    const problems = await frame.evaluate(() => {
      const issues = [];
      if (!document.body.innerText.trim() && !document.querySelector("canvas, svg, img")) issues.push("无可见课件内容");
      if (document.documentElement.scrollWidth > innerWidth + 1) issues.push("页面横向溢出");
      if (Array.from(document.images).some(image => image.complete && !image.naturalWidth)) issues.push("图片加载失败");
      return issues;
    });
    assert.deepEqual([...new Set(errors.concat(problems))], [], mode + " 加载异常");
    console.log("通过 " + mode + " " + await frame.evaluate(() => innerWidth + "×" + innerHeight));
  } finally {
    await context.close();
  }
}

export async function checkOffline(file, exercise, { disableWebGL = false } = {}) {
  const require = createRequire(resolve("package.json"));
  const { chromium } = require("playwright");
  const browser = await chromium.launch({
    channel: process.env.STUDIO_BROWSER || "chrome",
    args: disableWebGL ? ["--disable-webgl"] : [],
  });
  try {
    for (const mode of ["file", "mobile", "iframe"]) await checkView(browser, file, mode, exercise);
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length !== 3) throw Error("用法：node check-offline.mjs <课件.html>");
  await checkOffline(resolve(process.argv[2]));
}
