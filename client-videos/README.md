# Client Walkthrough Videos Folder

All client walkthrough MP4 recordings and the video capture generator script are kept strictly in this offline folder (not linked or shown as buttons on the live website).

To generate scrolling 60fps MP4 videos of every page locally (with Chrome + ffmpeg installed while the server is running on port 3000):

```bash
node client-videos/generate_videos.mjs
```

Generated MP4 videos are saved into `client-videos/output/`.
