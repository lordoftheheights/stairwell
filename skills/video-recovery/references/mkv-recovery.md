# MKV Recovery with FFmpeg & Optional mkvtoolnix

Use this when `ffprobe` reports errors on an `.mkv`, seeking fails, `avg_frame_rate` is `0/0`, duration is wrong, or decode checks surface bitstream/timestamp errors. MKV is EBML: files start with `1A 45 DF A3` followed by Segment, Tracks, and Cluster (`1F 43 B6 75`) elements.

## 1. Diagnose (Primary: FFmpeg / FFprobe)

```bash
ffprobe -v error -print_format json -show_format -show_streams "<input.mkv>"
ffmpeg -v error -i "<input.mkv>" -f null -
```

Optional (if `mkvtoolnix` is installed):
```bash
mkvinfo "<input.mkv>"
mkvalidator "<input.mkv>"
```

- **EBML header intact, index/seek broken or `avg_frame_rate: 0/0`:** Proceed to §2.
- **H.264/HEVC CABAC macroblock errors or persistent VFR non-monotonic DTS:** Proceed to §2 first, then §3 if decode errors remain.
- **No EBML header (`1A 45 DF A3` absent at offset 0):** File is headerless/carved. Proceed to §4.

## 2. Lossless Container, Cue & Timestamp Repair

Primary zero-extra-install remux (`ffmpeg`):
```bash
ffmpeg -y -v warning -err_detect ignore_err -fflags +genpts+discardcorrupt \
  -i "<input.mkv>" -c copy "<output_fixed.mkv>"
```

Optional (`mkvmerge`, when installed):
```bash
mkvmerge -o "<output_fixed.mkv>" "<input.mkv>"
```
*(If `mkvmerge` aborts on truncated or corrupt clusters, fall back to `ffmpeg -err_detect ignore_err -c copy`.)*

Run Step 3 verification (`ffprobe` + `ffmpeg -v error -i "<output_fixed.mkv>" -f null -`).

## 3. Bitstream (CABAC) Corruption & Persistent VFR DTS

Stream-copy (`-c copy`) repairs container cues and `avg_frame_rate`, **but cannot heal compressed H.264/HEVC bitstream corruption** (e.g. `cabac decode of qscale diff failed`, `error while decoding MB`) or duplicate DTS packets in some VFR camera streams.

If the post-remux decode check still reports CABAC errors or non-monotonic DTS warnings and the target player/editor rejects the file, ask the user before performing a lossy CFR re-encode:

```bash
ffmpeg -y -v warning -err_detect ignore_err -fflags +genpts \
  -i "<input.mkv>" -fps_mode cfr -r <target_fps> \
  -c:v libx264 -crf 18 -preset medium -c:a copy "<output_cfr.mkv>"
```

*(If the audio codec is `pcm_mulaw` / `pcm_alaw` and needs broader player compatibility, see `references/ffmpeg-fallback.md` §3.)*

## 4. Headerless / Carved MKV (Out of Scope for v1.1.0)

If offset 0 lacks `1A 45 DF A3` while `probe_scan.mjs` finds Cluster elements (`1F 43 B6 75`) deeper in the file, Segment/Tracks metadata is missing. Rebuilding EBML Tracks headers manually from raw clusters is unverified in this skill and risks mis-framing codecs—diagnose and report the scan findings without guessing.
