# MP4 / MOV Recovery with Untrunc

Use `untrunc` (`anthwlock/untrunc`) when `ffprobe` reports `moov atom not found` or when raw `mdat` H.264/AAC data is intact without a `moov` atom.

## 1. Atom & Reference Parity Check (Critical)

1. **Inspect atoms in the corrupt file:**
   ```powershell
   untrunc -f "<corrupt.mp4>"
   untrunc -lsm "<corrupt.mp4>"
   ```
   - Healthy unfinalized MP4: shows `ftyp`, optional `free`, and `mdat` (often with size `0` or full payload).
   - Headerless/overwritten MP4: `untrunc -f` prints invalid atom lengths or nothing.

2. **Verify stream parity with the candidate reference:**
   `untrunc` will fail at `0%` (`unable to find correct codec`) if the reference has a different stream layout (e.g. video-only reference vs. audio+video corrupt file).
   - Run `ffprobe` on candidate references in the same folder/device.
   - Check the start of `mdat` in the corrupt file (from `untrunc -f` offset, e.g. `40` + `8` = `48`) for clues like `Lavc...` (AAC encoder string) or `00 00 00 xx 67/68` (H.264 NAL).
   - Pick a reference with **matching stream count, codecs, resolution, and profile**.

## 2. Standard Recovery (Intact `ftyp` + `mdat`)

```powershell
untrunc -n -dst "<output_fixed.mp4>" "<healthy_ref.mp4>" "<corrupt.mp4>"
```

- `-n`: Non-interactive mode.
- `-dst <file>`: Explicit output path (never overwrites `<corrupt.mp4>`).

## 3. Escalation Flags

- **Skip corrupt/unknown gaps inside `mdat`:**
  Add `-s` (`step through unknown sequences`).
- **Headerless / no `ftyp`/`mdat` structure found:**
  Add `-sm` (`search mdat, even if no mp4-structure found`) together with `-s`:
  ```powershell
  untrunc -n -sm -s -dst "<output_fixed.mp4>" "<healthy_ref.mp4>" "<corrupt.mp4>"
  ```
- **Overwritten first bytes or zero-padded tail:**
  Add `-dyn` (dynamic stats) and `-range <start_byte>:<end_byte>` to start right at the first valid NAL/audio offset and stop before trailing zeros:
  ```powershell
  untrunc -n -sm -s -dyn -range 92:170000000 -dst "<output_fixed.mp4>" "<healthy_ref.mp4>" "<corrupt.mp4>"
  ```

## 4. Handling A/V Duration Mismatch

If `untrunc` warns:
`Tip: Audio and video seem to have different durations (X.XXX). If audio and video are not in sync, give '-sv' a try.`
- Re-run with `-sv` (`stretches video to match audio duration`) into a separate file and compare playback/sync.
