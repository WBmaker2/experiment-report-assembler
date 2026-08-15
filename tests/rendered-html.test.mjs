import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the finished Korean learning app", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html[^>]*lang="ko"/i);
  assert.match(html, /<title>실험 리포트 조립소<\/title>/i);
  assert.match(html, /본 것과 생각한 뜻을/);
  assert.match(html, /실험 기록에서 눈으로 확인한 사실을 찾아요/);
  assert.match(html, /관찰 사실/);
  assert.match(html, /업데이트 내역/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Starter Project/i);
});

test("removes the temporary preview and avoids persistence APIs", async () => {
  const appSource = await readFile(
    new URL("../app/ExperimentReportApp.tsx", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(appSource, /localStorage|sessionStorage|indexedDB/i);
  assert.doesNotMatch(appSource, /fetch\(|XMLHttpRequest|WebSocket/);
  await assert.rejects(access(new URL("../app/_sites-preview/", import.meta.url)));
});
