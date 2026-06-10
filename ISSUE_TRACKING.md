# 📋 Project Issue Tracking & Lifecycle Management

This document describes the issue tracking lifecycle, categorization, and the historical issues resolved during the development of the **Smart Traffic Light Monitoring System**.

---

## 🔍 1. Issue Tracking Lifecycle

Every bug, feature request, or technical chore follows a strict pipeline:

```
[ New/Backlog ] ──> [ Triaged & Labeled ] ──> [ In Progress ] ──> [ In Review/PR ] ──> [ Closed/Resolved ]
```

### 🏷️ Labels & Categorization
We utilize the following labels to categorize project issues:
- `bug` (Red): Something isn't working as expected.
- `enhancement` (Blue): New feature request or performance optimization.
- `documentation` (Yellow): Updates to README, project reports, or API docs.
- `critical` (Dark Red): Blocks core execution or causes system crashes.
- `good first issue` (Green): Easy task suitable for new contributors.

---

## 🗃️ 2. Historical Dev Log: Resolved Issues

The following issues were tracked, triaged, and resolved during the course of the project development lifecycle:

### #101 [BUG] YOLOv8 Model Out-of-Memory (OOM) on Low-Resource Devices
- **Type:** Bug | **Severity:** Critical
- **Description:** Running YOLOv8n on CPU-only machines with less than 8GB RAM caused memory exhaustion and frame dropping (FPS < 5).
- **Resolution:**
  - Implemented resize factors in `config.yaml` to process frames at `0.5x` resolution.
  - Added a `--skip-frames` parameter in `main.py` to only pass every 2nd or 3rd frame to YOLO, drastically lowering CPU consumption.
  - Confirmed memory consumption decreased by 60% and FPS stabilized.

### #102 [ENHANCEMENT] Emergency Vehicle Override State Reset Delay
- **Type:** Enhancement | **Severity:** High
- **Description:** When an emergency vehicle is detected, the light shifts to green immediately. However, once the vehicle leaves the frame, the signal instantly swapped back, sometimes trapping the tailing emergency responders.
- **Resolution:**
  - Modified `SignalController.handle_emergency()` to include an `emergency_green_time` cooldown of 30 seconds.
  - Standardized safety margins for emergency passages.

### #103 [BUG] Encoding Crashing on Windows Terminals during Test Run
- **Type:** Bug | **Severity:** Medium
- **Description:** Running pytest or test files on default Windows CMD or PowerShell with non-UTF-8 character maps crashed when outputting checkmark icons (`✓`).
- **Resolution:**
  - Replaced Unicode checkmark symbols in all console output functions with plain ASCII `[OK]` and `[FAIL]` indicators.

### #104 [ENHANCEMENT] Dynamic Time Multipliers for High-Density Spikes
- **Type:** Enhancement | **Severity:** Medium
- **Description:** Static time limits were insufficient for heavy festival traffic surges.
- **Resolution:**
  - Implemented `time_multipliers` in the signal controller configurations (`low`: 1.0, `medium`: 1.5, `high`: 2.0).
  - Dynamically scales the green light duration up to a safety ceiling of 60 seconds.

---

## 📌 3. Open Backlog / Future Enhancements

These items are current items in the project backlog:
1. **[Backlog #201] Multi-Intersection Synchronization (Green Wave):** Coordinate adjacent signal controllers to synchronize signals for continuous vehicular flow.
2. **[Backlog #202] Vehicle Speed Estimation:** Implement object tracking displacement vectors to estimate average speeds per lane.
