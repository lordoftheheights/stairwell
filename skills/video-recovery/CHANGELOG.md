# Changelog

## 1.1.0 - 2026-12-09
- Added `scripts/probe_scan.mjs` (zero-dependency Node.js binary scanner for hex headers, full-file signature counts, MP4 contiguity checks, and zero-padding sampling).
- Added `references/mkv-recovery.md` covering `ffmpeg`/`ffprobe` primary MKV repair, optional `mkvtoolnix` (`mkvinfo`/`mkvmerge`/`mkvalidator`), CABAC bitstream vs. container separation, and out-of-scope boundary for headerless MKVs.
- Updated `references/diagnostics.md` with cross-platform Bash/PowerShell commands, EBML/Cluster signatures, and `probe_scan.mjs` guidance.
- Updated `references/avi-and-carved-recovery.md` (§3) to detect mislabeled/cluster-interleaved data-recovery blobs (`contiguous_mp4s == 0`) instead of fabricating AVI headers.
- Updated `references/ffmpeg-fallback.md` with `-tag:v hvc1` for `faststart` HEVC MP4s, VFR DTS boundary guidance, and legacy IP-camera video/audio restoration recipes.
- Updated `SKILL.md` frontmatter (lowercase kebab-case tags, verified `related_skills`, removed Claude-specific `allowed-tools` for cross-harness portability) and added Prerequisites, SHA-256 batch deduplication, and `FLIP`/`SPIN` metadata safety rules.

## 1.0.0 - 2026-12-08
- Initial release distilled from real-world MP4 (`untrunc` stream-parity, `-sm -s -dyn -range`) and carved-AVI (`RIFF..movi` header transplant) recoveries.
