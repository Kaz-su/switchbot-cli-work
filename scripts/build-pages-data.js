import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const outDir = path.resolve('out');
fs.mkdirSync(outDir, { recursive: true });

const currentReadings = JSON.parse(
  execFileSync(process.execPath, ['scripts/poll-meters.js'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit']
  })
);

const latestPath = path.join(outDir, 'latest.json');
const historyPath = path.join(outDir, 'history.jsonl');

// 前回の history.jsonl を web/history-cache/history.jsonl から引き継ぐ想定
// workflow 側で取得してからここへ置く
const cacheHistoryPath = path.resolve('web/history-cache/history.jsonl');

let historyLines = [];
if (fs.existsSync(cacheHistoryPath)) {
  historyLines = fs.readFileSync(cacheHistoryPath, 'utf8')
    .split('\n')
    .filter(Boolean);
}

for (const row of currentReadings) {
  historyLines.push(JSON.stringify(row));
}

// 保持量を制限したい場合はここで末尾だけ残す
const maxLines = 20000;
if (historyLines.length > maxLines) {
  historyLines = historyLines.slice(-maxLines);
}

fs.writeFileSync(latestPath, JSON.stringify(currentReadings, null, 2), 'utf8');
fs.writeFileSync(historyPath, historyLines.join('\n') + '\n', 'utf8');

// index.html をコピー
fs.copyFileSync(path.resolve('web/index.html'), path.join(outDir, 'index.html'));

console.log(`Wrote ${latestPath}`);
console.log(`Wrote ${historyPath}`);
