# Diagnostics: FFprobe, Hex Headers, and Binary Scanning

## 1. Standard FFprobe + Decode Check

```bash
ffprobe -v error -print_format json -show_format -show_streams "<input>"
ffmpeg -v error -i "<input>" -t 30 -f null -
```

- **Valid `ffprobe` + decode errors:** Container is readable; inspect whether errors are non-monotonic DTS or H.264/HEVC CABAC macroblock corruption (see `ffmpeg-fallback.md` / `mkv-recovery.md`).
- **`moov atom not found`:** MP4/MOV `moov` metadata is missing. Proceed to `mp4-mov-untrunc.md`.
- **`Invalid data found when processing input`:** Header is missing, overwritten, or mislabeled. Proceed to §2.

## 2. Primary Cross-Platform Binary Scan (`probe_scan.mjs`)

Use `scripts/probe_scan.mjs` (Node.js stdlib, streams 16 MiB chunks via native `Buffer.indexOf()` so multi-GB files finish in seconds):

```bash
node <skill-dir>/scripts/probe_scan.mjs "<input>" [--hash]
```

It reports:
- `hex64` — first 64 bytes
- `signatures` — full-file counts & first offsets for `ftyp`, `moov`, `mdat`, `moof`, `RIFF`, `AVI `, `movi`, `00dc`, `01wb`, `JFIF`, `EBML` (`1A 45 DF A3`), `MKV_CLUSTER` (`1F 43 B6 75`)
- `mp4_contiguity` — whether `ftyp + mdat` lands directly on `moov` (`contiguous_mp4s == 0` with `total_ftyps > 1` flags a cluster-interleaved carve)
- `zero_samples` — 16-byte samples at 10 MiB–3000 MiB to detect sparse/zero-padded tails (use `-range` in `untrunc`)
- `sha256` (with `--hash`) — deduplicate multi-file batches before encoding

## 3. Header Signature Reference

| Format / Pattern | Hex / ASCII Signature | Notes |
|---|---|---|
| **MP4 / MOV** | `.. .. .. .. 66 74 79 70` (`ftyp` at +4) | Standard ISO BMFF |
| **AVI** | `52 49 46 46 .. .. .. .. 41 56 49 20` (`RIFF....AVI `) | Standard RIFF AVI |
| **MKV / WebM (EBML)** | `1A 45 DF A3` (at offset 0) | EBML container header |
| **MKV Cluster** | `1F 43 B6 75` | Media block cluster inside Segment |
| **Raw H.264 AVCC NALs** | `00 00 00 xx` + `67` (SPS) / `68` (PPS) / `65` (IDR) / `06` (SEI) | Often appears right after overwritten first sector (`0x40`–`0x100`) |
| **Carved / Mislabeled** | Non-container bytes at 0 + `00dc`/`01wb` or `ftyp`/`moov` deeper | Route to `avi-and-carved-recovery.md` or `untrunc -sm -s` |

## 4. Fallbacks Without Node.js

Avoid converting multi-hundred-MB binary files to ASCII strings in PowerShell; use chunked byte scans or Bash tools:

### Bash
```bash
xxd -l 64 "<input>"
sha256sum "<input>"
grep -aob -m 5 -E "ftyp|moov|mdat|RIFF|00dc|01wb|JFIF" "<input>"
```

### PowerShell
```powershell
Get-FileHash -LiteralPath "<input>" -Algorithm SHA256
$fs = [System.IO.File]::OpenRead("<input>")
$buf = New-Object byte[] 64; $null = $fs.Read($buf, 0, 64); $fs.Close()
($buf | ForEach-Object { $_.ToString("X2") }) -join " "
```
