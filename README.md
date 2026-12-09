![STAIRWELL — Field-Tested Agentic Systems](assets/stairwell-banner.jpg)

# STAIRWELL

**Build · Deploy · Iterate · Ascend**

A curated, platform-agnostic collection of custom agent skills, workflows, systems, and documentation by **lordoftheheights** — compatible with **Hermes**, **Antigravity**, **Claude Code**, **Codex**, **Cursor**, and the open `npx skills` ecosystem.

---

## Architecture (Four Pillars)

| Pillar | Directory | Purpose |
|---|---|---|
| **Agent Skills** | [`skills/`](skills/) | Modular, portable `SKILL.md` capabilities with progressive-disclosure references and cross-platform scripts |
| **Workflows** | [`workflows/`](workflows/) | Operational sequences and multi-step orchestration patterns |
| **Systems** | [`systems/`](systems/) | Architectures, integrations, and deployment topologies |
| **Documentation** | [`docs/`](docs/) | Guides, references, and field-tested best practices |

---

## Agent Skills Catalog

| Skill | Version | Description | Install |
|---|---|---|---|
| [`video-recovery`](skills/video-recovery/SKILL.md) | `1.1.0` | Forensic diagnosis & lossless-first recovery of corrupted, truncated, headerless, or unplayable video files (`MP4`, `MOV`, `AVI`, `MKV`) using `ffprobe`, `ffmpeg`, `untrunc`, and [`probe_scan.mjs`](skills/video-recovery/scripts/probe_scan.mjs) | `npx skills add lordoftheheights/stairwell@video-recovery -g -y` |

---

## Quick Install

Install individual skills globally across all detected agent harnesses:

```bash
npx skills add lordoftheheights/stairwell@video-recovery -g -y
```

Or browse/update installed skills with:

```bash
npx skills list
npx skills update
```

---

## License

Released under the [MIT License](LICENSE) by **lordoftheheights**.
