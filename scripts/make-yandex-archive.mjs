#!/usr/bin/env node
/**
 * Архив для Яндекс Игр: обычная сборка (npm run build, без хука window.__g) → проверки площадки → zip рядом.
 *
 * Проверки (п.1.21–1.22 требований площадки):
 *   — index.html лежит в корне архива, а не во вложенной папке;
 *   — в именах файлов нет пробелов и кириллицы;
 *   — распакованный размер меньше 100 МБ (сам zip тоже проверяется на этот предел).
 *
 * Зависимостей не добавляем: zip собирается руками на node:zlib (deflateRaw) — внешний zip не нужен,
 * поэтому скрипт работает на любой машине, где есть Node 20+. Скрипт не бросает «красивых» логов:
 * каждая проверка — строка OK/ОШИБКА, код выхода 1 при провале.
 *
 * Запуск: node scripts/make-yandex-archive.mjs
 */

import { deflateRawSync } from 'node:zlib';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const ARCHIVE = path.join(ROOT, 'dolgovaya-yama-yandex.zip');
/** Предел площадки на архив: 100 МБ. */
const MAX_BYTES = 100 * 1024 * 1024;
/** Дата файлов в zip — фиксированная (1980-01-01): архив одинаковый при одинаковой сборке. */
const DOS_DATE = (1 << 5) | 1;
const DOS_TIME = 0;

const problems = [];

function ok(message) {
  console.log(`  OK   ${message}`);
}

function fail(message) {
  problems.push(message);
  console.log(`  ОШИБКА ${message}`);
}

function mb(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(2)} МБ`;
}

// ---------- 1. Сборка ----------

console.log('Сборка: npm run build');
const build = spawnSync('npm', ['run', 'build'], { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32' });
if (build.status !== 0) {
  console.error(`\nСборка упала: npm run build вышел с кодом ${build.status ?? 'сигнал ' + build.signal}`);
  process.exit(1);
}

// ---------- 2. Файлы dist ----------

/** Все файлы папки относительно неё, отсортированные по пути. */
async function collectFiles(dir, base = dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await collectFiles(full, base)));
    else if (entry.isFile()) files.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return files;
}

const files = await collectFiles(DIST);

console.log('\nПроверки архива:');

if (files.includes('index.html')) ok('index.html в корне архива');
else fail('index.html нет в корне dist — площадка не запустит игру');

const badNames = files.filter((name) => /\s/.test(name) || /[\u0400-\u04FF]/.test(name));
if (badNames.length === 0) ok('в именах нет пробелов и кириллицы');
else fail(`недопустимые имена: ${badNames.join(', ')}`);

const sizes = await Promise.all(files.map(async (name) => (await stat(path.join(DIST, name))).size));
const totalBytes = sizes.reduce((sum, size) => sum + size, 0);
if (totalBytes < MAX_BYTES) ok(`распакованный размер ${mb(totalBytes)} < 100 МБ (${files.length} файлов)`);
else fail(`распакованный размер ${mb(totalBytes)} ≥ 100 МБ`);

if (problems.length > 0) {
  console.error(`\nАрхив не собран: проверок не пройдено — ${problems.length}.`);
  process.exit(1);
}

// ---------- 3. ZIP ----------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

const parts = [];
const central = [];
let offset = 0;

for (const name of files) {
  const data = await readFile(path.join(DIST, name));
  const deflated = deflateRawSync(data, { level: 9 });
  const useDeflate = deflated.length < data.length; // PNG уже сжаты — их кладём как есть
  const payload = useDeflate ? deflated : data;
  const method = useDeflate ? 8 : 0;
  const crc = crc32(data);
  const nameBytes = Buffer.from(name, 'utf8');

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0); // подпись локального заголовка
  local.writeUInt16LE(20, 4); // версия, нужная для распаковки
  local.writeUInt16LE(0x0800, 6); // имена в UTF-8
  local.writeUInt16LE(method, 8);
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(payload.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBytes.length, 26);
  local.writeUInt16LE(0, 28); // extra

  parts.push(local, nameBytes, payload);

  const head = Buffer.alloc(46);
  head.writeUInt32LE(0x02014b50, 0); // подпись центрального заголовка
  head.writeUInt16LE(20, 4); // версия, которой собран архив
  head.writeUInt16LE(20, 6); // версия, нужная для распаковки
  head.writeUInt16LE(0x0800, 8);
  head.writeUInt16LE(method, 10);
  head.writeUInt16LE(DOS_TIME, 12);
  head.writeUInt16LE(DOS_DATE, 14);
  head.writeUInt32LE(crc, 16);
  head.writeUInt32LE(payload.length, 20);
  head.writeUInt32LE(data.length, 24);
  head.writeUInt16LE(nameBytes.length, 28);
  head.writeUInt16LE(0, 30); // extra
  head.writeUInt16LE(0, 32); // comment
  head.writeUInt16LE(0, 34); // номер диска
  head.writeUInt16LE(0, 36); // внутренние атрибуты
  head.writeUInt32LE(0, 38); // внешние атрибуты
  head.writeUInt32LE(offset, 42); // смещение локального заголовка
  central.push(head, nameBytes);

  offset += local.length + nameBytes.length + payload.length;
}

const centralBytes = Buffer.concat(central);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); // подпись конца центрального каталога
end.writeUInt16LE(0, 4); // номер этого диска
end.writeUInt16LE(0, 6); // диск с каталогом
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(centralBytes.length, 12);
end.writeUInt32LE(offset, 16);
end.writeUInt16LE(0, 20); // комментарий

const zip = Buffer.concat([...parts, centralBytes, end]);
await writeFile(ARCHIVE, zip);

const zipBytes = zip.length;
console.log('');
if (zipBytes < MAX_BYTES) ok(`zip ${mb(zipBytes)} < 100 МБ`);
else fail(`zip ${mb(zipBytes)} ≥ 100 МБ`);
if (problems.length > 0) {
  console.error('\nАрхив не годится для площадки.');
  process.exit(1);
}

console.log(`\nГотово: ${path.relative(process.cwd(), ARCHIVE) || ARCHIVE}`);
console.log(`  файлов: ${files.length}, распаковано ${mb(totalBytes)}, zip ${mb(zipBytes)}`);
