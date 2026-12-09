#!/usr/bin/env node
import fs from 'node:fs';
import crypto from 'node:crypto';

const args = process.argv.slice(2);
const wantHash = args.includes('--hash');
const filePath = args.find((a) => !a.startsWith('--'));

if (!filePath) {
  console.error('Usage: node probe_scan.mjs "<file>" [--hash]');
  process.exit(2);
}

const SIGNATURES = [
  ['ftyp', Buffer.from('ftyp', 'ascii')],
  ['moov', Buffer.from('moov', 'ascii')],
  ['mdat', Buffer.from('mdat', 'ascii')],
  ['moof', Buffer.from('moof', 'ascii')],
  ['RIFF', Buffer.from('RIFF', 'ascii')],
  ['AVI ', Buffer.from('AVI ', 'ascii')],
  ['movi', Buffer.from('movi', 'ascii')],
  ['00dc', Buffer.from('00dc', 'ascii')],
  ['01wb', Buffer.from('01wb', 'ascii')],
  ['JFIF', Buffer.from('JFIF', 'ascii')],
  ['EBML', Buffer.from([0x1a, 0x45, 0xdf, 0xa3])],
  ['MKV_CLUSTER', Buffer.from([0x1f, 0x43, 0xb6, 0x75])],
];

const CHUNK_SIZE = 16 * 1024 * 1024;
const OVERLAP = 16;
const MAX_HITS = 6;
const SAMPLE_MBS = [10, 50, 100, 150, 200, 300, 500, 1000, 2000, 3000];

const fd = fs.openSync(filePath, 'r');
try {
  const stat = fs.fstatSync(fd);
  const fileSize = stat.size;

  const headLen = Math.min(64, fileSize);
  const headBuf = Buffer.alloc(headLen);
  if (headLen > 0) fs.readSync(fd, headBuf, 0, headLen, 0);
  const hex64 = [...headBuf].map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');

  const counts = Object.fromEntries(SIGNATURES.map(([name]) => [name, 0]));
  const firstOffsets = Object.fromEntries(SIGNATURES.map(([name]) => [name, []]));
  const ftypBoxOffsets = [];
  const hash = wantHash ? crypto.createHash('sha256') : null;

  const buf = Buffer.allocUnsafe(CHUNK_SIZE + OVERLAP);
  let pos = 0;
  let carryLen = 0;

  while (pos < fileSize) {
    const toRead = Math.min(CHUNK_SIZE, fileSize - pos);
    const bytesRead = fs.readSync(fd, buf, carryLen, toRead, pos);
    if (bytesRead <= 0) break;

    if (hash) {
      hash.update(buf.subarray(carryLen, carryLen + bytesRead));
    }

    const totalLen = carryLen + bytesRead;
    const baseOffset = pos - carryLen;
    // Only count hits whose start offset falls within the newly read region (or initial bytes)
    // to avoid double-counting signatures across the 16-byte chunk overlap.
    const minValidStart = pos === 0 ? 0 : carryLen - OVERLAP + 1;
    const maxValidStart = pos + bytesRead >= fileSize ? totalLen - 1 : carryLen + bytesRead - OVERLAP;
    const window = buf.subarray(0, totalLen);

    for (const [name, needle] of SIGNATURES) {
      let idx = window.indexOf(needle, Math.max(0, minValidStart));
      while (idx !== -1 && idx <= maxValidStart) {
        const absOff = baseOffset + idx;
        counts[name]++;
        if (firstOffsets[name].length < MAX_HITS) {
          firstOffsets[name].push(`0x${absOff.toString(16)}`);
        }
        if (name === 'ftyp' && absOff >= 4) {
          ftypBoxOffsets.push(absOff - 4);
        }
        idx = window.indexOf(needle, idx + needle.length);
      }
    }

    pos += bytesRead;
    if (pos < fileSize) {
      const nextCarry = Math.min(OVERLAP, totalLen);
      buf.copy(buf, 0, totalLen - nextCarry, totalLen);
      carryLen = nextCarry;
    }
  }

  function readAt(offset, len) {
    const out = Buffer.alloc(len);
    const n = fs.readSync(fd, out, 0, len, offset);
    return out.subarray(0, n);
  }

  let contiguousMp4s = 0;
  for (const off of ftypBoxOffsets) {
    let cur = off;
    let sawMoov = false;
    let sawMdat = false;
    for (let i = 0; i < 6 && cur + 8 <= fileSize; i++) {
      const h = readAt(cur, 16);
      if (h.length < 8) break;
      let sz = h.readUInt32BE(0);
      const typ = h.subarray(4, 8).toString('ascii');
      if (sz === 1) {
        if (h.length < 16) break;
        sz = Number(h.readBigUInt64BE(8));
      } else if (sz === 0) {
        sz = fileSize - cur;
      }
      if (sz < 8 || cur + sz > fileSize) break;
      if (typ === 'moov') sawMoov = true;
      if (typ === 'mdat') sawMdat = true;
      if (sawMoov && sawMdat) {
        contiguousMp4s++;
        break;
      }
      if (!['ftyp', 'free', 'skip', 'wide', 'moov', 'mdat'].includes(typ)) break;
      cur += sz;
    }
  }

  const zeroSamples = [];
  for (const mb of SAMPLE_MBS) {
    const offset = mb * 1024 * 1024;
    if (offset + 16 <= fileSize) {
      const sample = readAt(offset, 16);
      const allZero = sample.every((b) => b === 0);
      const hex16 = [...sample].map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
      zeroSamples.push({ mb, all_zero: allZero, hex16 });
    }
  }

  const signatures = {};
  for (const [name] of SIGNATURES) {
    signatures[name] = {
      count: counts[name],
      first_offsets_hex: firstOffsets[name],
    };
  }

  const result = {
    file: filePath,
    size_bytes: fileSize,
    size_mb: Number((fileSize / (1024 * 1024)).toFixed(2)),
    ...(hash ? { sha256: hash.digest('hex').toUpperCase() } : {}),
    hex64,
    signatures,
    mp4_contiguity: {
      total_ftyps: ftypBoxOffsets.length,
      contiguous_mp4s: contiguousMp4s,
    },
    zero_samples: zeroSamples,
  };

  console.log(JSON.stringify(result, null, 2));
} finally {
  fs.closeSync(fd);
}
