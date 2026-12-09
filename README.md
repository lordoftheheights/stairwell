<p align="center">
  <img src="assets/stairwell-banner.jpg" alt="STAIRWELL — Field-Tested Agentic Systems" width="100%">
</p>

<div align="center">

# STAIRWELL

**Field-Tested Agentic Systems**  
*Build. Deploy. Iterate. Ascend.*

</div>

A curated engineering repository by [@lordoftheheights](https://github.com/lordoftheheights), dedicated to developing, documenting, and refining capable agentic systems.

**STAIRWELL** houses custom `SKILL.md` definitions, reusable workflows, operational procedures, system architectures, and field-tested implementations designed to make AI agents more capable, reliable, and autonomous.

---

## ◈ Philosophy

> Engineering over prompting. Reproducibility over hype. Capability through deliberate construction.

This repository isn't a collection of clever prompts or theoretical demonstrations. It's an evolving body of practical engineering work.

Every component exists to solve a problem, improve a process, extend an agent's capabilities, or make an existing system more reliable.

**Core principles:**
- **Practicality:** Built around real operational requirements.
- **Reproducibility:** Documented so implementations can be understood and repeated.
- **Modularity:** Designed for adaptation, integration, and reuse.
- **Verification:** Tested against actual use cases wherever possible.
- **Continuous refinement:** Systems evolve through implementation, observation, and iteration.

---

## ◈ Explore the Repository

| Collection | Directory | Description |
|---|---|---|
| **Agent Skills** | [`skills/`](skills/) | Custom `SKILL.md` files defining specialized capabilities, procedures, and behavioral frameworks. |
| **Workflows** | [`workflows/`](workflows/) | Reusable operational sequences, orchestration patterns, and multi-step agent processes. |
| **Systems** | [`systems/`](systems/) | Field-tested architectures, integrations, infrastructure configurations, and deployment patterns. |
| **Documentation** | [`documentation/`](documentation/) | Technical references, implementation guides, troubleshooting notes, and lessons learned. |
| **Templates** | [`templates/`](templates/) | Standardized starters for authoring new STAIRWELL skills and operational workflows. |

---

## ◈ Available Skills

| Skill | Version | Description | Install |
|---|---|---|---|
| [`video-recovery`](skills/video-recovery/SKILL.md) | `1.1.0` | Forensic diagnosis & lossless-first recovery of corrupted, truncated, headerless, or unplayable video files (`MP4`, `MOV`, `AVI`, `MKV`) using `ffprobe`, `ffmpeg`, `untrunc`, and [`probe_scan.mjs`](skills/video-recovery/scripts/probe_scan.mjs). | `npx skills add lordoftheheights/stairwell@video-recovery -g -y` |

---

## ◈ Engineering Standards

Each contribution should aim to include the information necessary to understand and reproduce its intended functionality.

Depending on the component, this may include:
- Purpose and intended use.
- Dependencies and prerequisites.
- Configuration and implementation instructions.
- Operational workflow and execution logic.
- Validation procedures and known limitations.
- Examples and practical use cases.

Not every experiment is production-ready. Maturity, testing status, and known limitations should be documented rather than concealed. See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines and [templates/](templates/) for starter files.

---

## ◈ Repository Status

STAIRWELL is an evolving collection. Components may range from experimental concepts to extensively tested implementations.

Contributions and adaptations are welcome, provided they preserve the underlying emphasis on practical utility, technical clarity, and reproducibility. Released under the [MIT License](LICENSE).

<div align="center">

**LORDOFTHEHEIGHTS**  
*Build · Deploy · Iterate · Ascend.*

</div>
