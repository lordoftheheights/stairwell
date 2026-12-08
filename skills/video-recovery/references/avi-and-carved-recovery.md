# AVI & Carved-File Recovery

## 1. Standard Broken AVI Index (`RIFF` Header Intact)

If `ffprobe` recognizes the AVI streams but seeking fails or duration is wrong:

```powershell
ffmpeg -err_detect ignore_err -i "<input.avi>" -c copy "<output_fixed.avi>"
```

## 2. Headerless / Carved AVI (`RIFF` Missing, `00dc`/`01wb` Intact)

Common in deleted-file recovery (e.g. `_OV00025.AVI`) where the first sector(s) are overwritten, leaving valid `00dc` (MJPEG/video) and `01wb` (PCM/audio) chunks inside the file.

### Step A: Locate First Chunk & Same-Device Reference
1. Scan `<corrupt.avi>` for `00dc` (or `00db`) and note its exact byte offset `$chunkStart` (e.g. `0x7800`).
2. Find a healthy `.avi` from the same camera/recorder and `ffprobe` it to confirm matching codec/resolution/audio.
3. Locate `movi` in `<ref.avi>`; `$hdrLen = $moviOffset + 4` (the byte immediately after `movi`).

### Step B: Transplant Header, Patch Sizes, and Remux
1. Copy `0 .. ($hdrLen - 1)` from `<ref.avi>`.
2. Patch `RIFF` size at offset `4` (`uint32_le(totalBytes - 8)`) and `movi` LIST size at offset `$moviOffset - 4` (`uint32_le(totalBytes - $moviOffset)`).
3. Append `<corrupt.avi>` from `$chunkStart` to EOF into a temporary `.avi`.
4. Remux losslessly with `ffmpeg` to rebuild interleaving and the `idx1` index, then delete the temp file:

```powershell
ffmpeg -y -v warning -err_detect ignore_err -i "<temp_rebuilt.avi>" -c copy "<output_fixed.avi>"
```
