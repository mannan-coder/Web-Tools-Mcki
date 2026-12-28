#!/usr/bin/env node
/**
 * 一次跑完全部纯断言脚本（`verify:*`）。
 *
 * 仓库**不使用 GitHub CI**：部署由 Cloudflare Workers Build 在 push 后自动完成，
 * 推送前的一切校验都在本地跑。这个脚本就是那份「全量回归」的入口 —— 以前它是 CI 里的
 * 一段 shell 循环，现在收进来，保证在 macOS / Linux / Windows 上行为一致、退出码可靠。
 *
 *   npm run verify:all
 *
 * 约定：本脚本自己不在 `verify:` 前缀里（否则会递归调用自己）。
 * Success is determined by the process exit code, not human-readable output.
 */

import { spawn } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const scripts = Object.keys(pkg.scripts ?? {})
  .filter((name) => name.startsWith('verify:') && name !== 'verify:all')
  .sort();

if (scripts.length === 0) {
  console.error('没有找到任何 verify:* 脚本');
  process.exit(1);
}

/** 跑一个 npm script，返回 { ok, tail }；输出实时透传，便于失败时定位。 */
const run = (name) =>
  new Promise((resolve) => {
    const child = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', name, '--silent'], { stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32' });
    let output = '';
    const collect = (chunk) => {
      output += chunk.toString();
    };
    child.stdout.on('data', collect);
    child.stderr.on('data', collect);
    child.on('error', (error) => resolve({ok:false, tail:error.message, code:null, output:error.message}));
    child.on('close', (code, signal) => {
      const lines = output.trimEnd().split('\n');
      const tail = lines[lines.length - 1] ?? '';
      resolve({ ok: code === 0 && !signal, tail, code, output });
    });
  });

const started = Date.now();
const failures = [];
const results = [];
for (const name of scripts) {
  const testStarted = Date.now();
  const result = await run(name);
  results.push({name, ok:result.ok, exitCode:result.code, durationMs:Date.now()-testStarted, summary:result.tail.slice(0,500)});
  // 每个脚本只回显最后一行：单个脚本的输出可能很长，全量扫描时反而看不清哪个红了
  console.log(`  ${result.ok ? 'ok  ' : 'FAIL'} ${name.padEnd(28)} ${result.tail.slice(0, 80)}`);
  if (!result.ok) {
    failures.push({ name, tail: result.tail, code: result.code });
    console.error(result.output);
  }
}

const seconds = ((Date.now() - started) / 1000).toFixed(1);
console.log(`\n共 ${scripts.length} 个断言脚本，用时 ${seconds}s`);

mkdirSync('release-report', {recursive:true});
writeFileSync('release-report/regression.json', JSON.stringify({timestamp:new Date().toISOString(), total:results.length, passed:results.filter(r=>r.ok).length, failed:failures.length, results}, null, 2));

if (failures.length > 0) {
  console.log('\n失败的脚本：');
  for (const failure of failures) console.log(`  - ${failure.name}（退出码 ${failure.code}）：${failure.tail}`);
  process.exit(1);
}
console.log('all checks passed（全部脚本）');
