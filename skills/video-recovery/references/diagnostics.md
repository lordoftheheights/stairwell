# Diagnostics: FFprobe, Hex Headers, and Signature Scanning

## 1. Standard FFprobe Check

```powershell
ffprobe -v error -print_format json -show_format -show_streams "<input>"
```

- **Valid output:** Inspect `codec_name`, `width`/`height`, `r_frame_rate` vs `avg_frame_rate`, `start_time`, `duration`, and `nb_frames`.
- **`moov atom not found`:** Container `moov` metadata was never written or is missing. Proceed to `mp4-mov-untrunc.md`.
- **`Invalid data found when processing input`:** Header is missing, overwritten, or non-standard. Proceed to Step 2 below.

## 2. First-128-Byte Hex Inspection (PowerShell)

```powershell
$fs = [System.IO.File]::OpenRead("<input>")
$buf = New-Object byte[] 128
$null = $fs.Read($buf, 0, 128)
$fs.Close()
($buf | ForEach-Object { $_.ToString("X2") }) -join " "
```

### Common Header Signatures
- **MP4/MOV:** `.. .. .. .. 66 74 79 70` (`ftyp` at offset 4).
- **AVI:** `52 49 46 46 .. .. .. .. 41 56 49 20` (`RIFF....AVI `).
- **Headerless H.264 AVCC:** Repeated 4-byte big-endian lengths followed by NAL headers (`0x65` IDR, `0x67` SPS, `0x68` PPS, `0x06` SEI, `0x41` slice), e.g. `00 00 00 04 68 ...`.
- **Overwritten first sector:** Non-container bytes at offset 0 (e.g. NTFS/FILETIME metadata) followed by valid NAL/audio frames at offset `0x40`–`0x100`.

## 3. Signature Scan (First 10–50 MB)

When offset 0 has no container header, scan for embedded chunk or atom markers:

```powershell
$fs = [System.IO.File]::OpenRead("<input>")
$buf = New-Object byte[] (10MB)
$n = $fs.Read($buf, 0, $buf.Length)
$fs.Close()
$text = [System.Text.Encoding]::ASCII.GetString($buf, 0, $n)
foreach ($sig in @("ftyp","moov","mdat","moof","RIFF","AVI ","movi","00dc","00db","01wb","JFIF")) {
    $idx = $text.IndexOf($sig)
    if ($idx -ge 0) { "$sig at offset $idx (0x$($idx.ToString('X')))" }
}
```

## 4. Zero-Padding / Sparse Allocation Check

If a file is multi-gigabyte but recovery tools match only a small percentage of bytes, sample offsets to find where real data ends:

```powershell
$fs = [System.IO.File]::OpenRead("<input>")
foreach ($mb in @(10, 100, 200, 500, 1000, 3000)) {
    if ($mb * 1MB -lt $fs.Length) {
        $null = $fs.Seek($mb * 1MB, 'Begin')
        $b = New-Object byte[] 16
        $null = $fs.Read($b, 0, 16)
        "${mb}MB: " + (($b | ForEach-Object { $_.ToString("X2") }) -join " ")
    }
}
$fs.Close()
```

If trailing regions are all `00`, use `-range <start>:<end>` in `untrunc` to bound the scan to the populated region.
