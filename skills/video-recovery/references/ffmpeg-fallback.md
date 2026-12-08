# FFmpeg Lossless Remux, Bitstream Filters, and Re-Encode Fallback

Use these when `ffprobe` can open the container (or after `untrunc` / header transplant).

## 1. Lossless Container & Index Fixes

- **MP4 plays but won't seek (`moov` at end):**
  ```powershell
  ffmpeg -i "<input.mp4>" -c copy -movflags +faststart "<output_faststart.mp4>"
  ```
- **Wrong duration / `nb_frames: N/A` / small default probe:**
  ```powershell
  ffmpeg -analyzeduration 200M -probesize 200M -i "<input>" -c copy -map 0 "<output.mp4>"
  ```
- **Truncated mid-write (container still readable):**
  ```powershell
  ffmpeg -err_detect ignore_err -i "<input>" -c copy "<output_recovered.mp4>"
  # Or more aggressive:
  ffmpeg -fflags +discardcorrupt+igndts -i "<input>" -c copy "<output_recovered.mp4>"
  ```
- **Missing or non-monotonic timestamps (MKV/MP4):**
  ```powershell
  ffmpeg -fflags +genpts -i "<input>" -c copy "<output_genpts.mp4>"
  ```

## 2. Bitstream Filters (Lossless)

- **MP4 H.264 -> MPEG-TS:** `-c copy -bsf:v h264_mp4toannexb`
- **MP4 HEVC -> MPEG-TS:** `-c copy -bsf:v hevc_mp4toannexb`
- **ADTS AAC -> MP4:** `-c copy -bsf:a aac_adtstoasc`

## 3. Last-Resort Re-Encode (Ask User First)

Only when stream-copy leaves decoder crashes or severe visual corruption:

```powershell
ffmpeg -err_detect ignore_err -i "<input>" -c:v libx264 -crf 20 -preset medium -c:a aac -b:a 192k "<output_reencoded.mp4>"
```

## 4. Verification Commands

```powershell
ffprobe -v error -print_format json -show_format -show_streams "<output>"
ffmpeg -v error -i "<output>" -f null -
```
