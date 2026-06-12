# 🎥 How to Run the Smart Traffic Monitoring System with Video

This guide explains how to prepare and run the traffic monitoring system using pre-recorded video files.

---

## 📂 1. Prepare Video Files

1. **Format:** Ensure your video is in `.mp4`, `.avi`, or `.mov` format.
2. **Quality:** A resolution of **1080p** (1920x1080) at **30 FPS** is recommended for accurate YOLOv8 detection.
3. **Placement:** Place your input video files inside the `data/input_videos/` directory:
   ```bash
   mkdir -p data/input_videos
   # Move your video files there
   ```

---

## ⚙️ 2. Configure the Source

Open `config/config.yaml` and update the `video.source` path to point to your video file:

```yaml
video:
  source: "data/input_videos/traffic_video_modified.mp4"
  fps: 30
```

---

## 🚀 3. Run the Application

You can execute the system in one of two modes:

### Option A: Standard Monitoring CLI
Runs the standard real-time vehicle detection and adaptive signal control loop:
```bash
python main.py --source "data/input_videos/traffic_video_modified.mp4"
```

### Option B: Advanced Mode (with PDF Reporting & Alerts)
Runs the system with automatic email alerts for heavy congestion and PDF/Excel report output generation upon exit:
```bash
python main_advanced.py --source "data/input_videos/traffic_video_modified.mp4"
```

---

## 🎮 4. In-App Key Controls

While the video feed is running, use these keyboard keys to interact with the system:
- **`q`**: Quit the application and display final statistics.
- **`s`**: Save a screenshot of the current annotated frame to `data/output/`.
- **`p`**: Pause/Resume the video playback (if supported by video frame-loop).
