# FFmpeg Lossless Remux, Restoration, and Re-Encode Fallback

Use these when `ffprobe` can open the container (or after `untrunc` / header transplant).

## 1. Lossless Container & Index Fixes

- **MP4 plays but won't seek (`moov` at end):**
  ```bash
  ffmpeg -i "<input.mp4>" -c copy -movflags +faststart "<output_faststart.mp4>"
  ```
  *(For HEVC MP4s targeting Apple/QuickTime compatibility, add `-tag:v hvc1`.)*

- **Wrong duration / `nb_frames: N/A` / small default probe:**
  ```bash
  ffmpeg -analyzeduration 200M -probesize 200M -i "<input>" -c copy -map 0 "<output.mp4>"
  ```

- **Truncated mid-write (container still readable):**
  ```bash
  ffmpeg -err_detect ignore_err -i "<input>" -c copy "<output_recovered.mp4>"
  # Or more aggressive:
  ffmpeg -fflags +discardcorrupt+igndts -i "<input>" -c copy "<output_recovered.mp4>"
  ```

- **Missing or non-monotonic timestamps (MKV/MP4):**
  ```bash
  ffmpeg -fflags +genpts -i "<input>" -c copy "<output_genpts.mp4>"
  ```
  *(Boundary note: on VFR camera MKVs with duplicate timestamps, `+genpts -c copy` fixes container cues and `avg_frame_rate`, but duplicate DTS warnings can persist until transcoded with `-fps_mode cfr` in §3.)*

## 2. Bitstream Filters (Lossless)

- **MP4 H.264 -> MPEG-TS:** `-c copy -bsf:v h264_mp4toannexb`
- **MP4 HEVC -> MPEG-TS:** `-c copy -bsf:v hevc_mp4toannexb`
- **ADTS AAC -> MP4:** `-c copy -bsf:a aac_adtstoasc`

## 3. Re-Encode & Legacy Camera Restoration (Ask User First)

Only run lossy re-encoding when stream-copy cannot resolve decoder/CABAC errors, duplicate VFR DTS, or visual/audio degradation:

- **Clean CFR / CABAC error recovery:**
  ```bash
  ffmpeg -y -v warning -err_detect ignore_err -fflags +genpts \
    -i "<input>" -fps_mode cfr -r <target_fps> \
    -c:v libx264 -crf 18 -preset medium -c:a copy "<output_cfr.mkv>"
  ```

- **Low-bitrate IP camera restoration (heavy blocking, `yuvj420p` full→limited range, `SAR`, 8 kHz `pcm_mulaw` audio):**
  ```bash
  ffmpeg -y -v warning -fflags +genpts -i "<input>" \
    -vf "deblock=filter=strong:block=4,hqdn3d=4:3:6:4.5,unsharp=5:5:0.5:5:5:0.0,setsar=1,scale=in_range=full:out_range=limited,format=yuv420p" \
    -fps_mode cfr -r <target_fps> \
    -c:v libx264 -crf 18 -preset medium \
    -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
    -af "highpass=f=80,afftdn=nf=-25,loudnorm=I=-16:TP=-1.5:LRA=11" \
    -c:a aac -ar 48000 -b:a 128k \
    "<output_improved.mkv>"
  ```
  *(For higher-resolution sources like 1728×3072, soften to `deblock=filter=weak:block=4,hqdn3d=3:2:4.5:3,unsharp=5:5:0.4:5:5:0.0` and use `-preset fast` on CPU-only hosts. Omit `-af ... -c:a ...` if the input has no audio stream. Never bake custom `FLIP`/`SPIN` camera tags into pixels without user/visual confirmation.)*

## 4. Verification Commands

```bash
ffprobe -v error -print_format json -show_format -show_streams "<output>"
ffmpeg -v error -i "<output>" -f null -
```
