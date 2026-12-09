# AVI, Carved-File, and Recovery-Blob Diagnostics

## 1. Standard Broken AVI Index (`RIFF` Header Intact)

If `ffprobe` recognizes the AVI streams but seeking fails or duration is wrong:

```bash
ffmpeg -err_detect ignore_err -i "<input.avi>" -c copy "<output_fixed.avi>"
```

## 2. Headerless / Carved AVI (`RIFF` Missing, `00dc`/`01wb` Intact)

Common in single-stream deleted-file recovery (e.g. `_OV00025.AVI`) where the first sector(s) are overwritten, leaving valid `00dc` (MJPEG/video) and `01wb` (PCM/audio) chunks inside the file.

### Step A: Locate First Chunk & Same-Device Reference
1. Run `probe_scan.mjs` to confirm `00dc` / `01wb` chunks exist and note the exact byte offset `$chunkStart` (e.g. `0x7800`).
2. Find a healthy `.avi` from the same camera/recorder and `ffprobe` it to confirm matching codec, resolution, fps, and audio format.
3. Locate `movi` in `<ref.avi>`; `$hdrLen = $moviOffset + 4` (the byte immediately after `movi`).

### Step B: Transplant Header, Patch Sizes, and Remux
1. Copy `0 .. ($hdrLen - 1)` from `<ref.avi>`.
2. Patch `RIFF` size at offset `4` (`uint32_le(totalBytes - 8)`) and `movi` LIST size at offset `$moviOffset - 4` (`uint32_le(totalBytes - $moviOffset)`).
3. Append `<corrupt.avi>` from `$chunkStart` to EOF into a temporary `.avi`.
4. Remux losslessly with `ffmpeg` to rebuild interleaving and the `idx1` index, then delete the temporary file:

```bash
ffmpeg -y -v warning -err_detect ignore_err -i "<temp_rebuilt.avi>" -c copy "<output_fixed.avi>"
```

## 3. Mislabeled / Cluster-Interleaved Data-Recovery Blobs

Data-recovery tools (e.g., 4DDiG, PhotoRec) sometimes output multi-gigabyte linear disk carves with an `.AVI` filename when the clusters actually belong to fragmented MP4 recordings.

**How to recognize (`probe_scan.mjs`):**
- `RIFF.count == 0`, `AVI .count == 0`, `01wb.count == 0`
- `ftyp.count > 1`, `moov.count > 1`, `mdat.count > 1`
- `mp4_contiguity.contiguous_mp4s == 0` (the `ftyp + mdat` length does **not** land on `moov` because 64 KB clusters from dual-channel or concurrent files are interleaved)

**Action:**
- **Do NOT** fabricate an AVI header or run `untrunc` on the raw blob as a single file.
- Inspect an embedded `moov` box to report the true codecs/resolutions inside, and inform the user that extracting clips requires a cluster-level MP4 defragmenter (or custom `moov`/`stco` cluster de-interleaver).
