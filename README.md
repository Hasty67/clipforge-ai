# ClipForge AI

Browser-first video clipping studio. The owner can use the local workflow without a subscription or paid API key.

## Run
Open `index.html` in a recent Chrome browser, or deploy this static repository to a static host. No backend or paid service is required for the local workflow.

## Version 0.3.0
- Upload a local video (UI limit: 500 MB)
- Load a direct MP4/WebM/MOV file URL where the host permits cross-origin playback and canvas access
- Select portrait 9:16, square 1:1, or landscape 16:9
- Experimental local Whisper transcription with word timestamps (requires a one-time model download and real-time audio capture)
- Generate timed on-screen speech captions during export
- Rank up to 10 candidate moments using transcript-based hook-word, question and speech-density heuristics
- Scan video frames locally for visual activity and suggest up to 10 candidate moments
- Select a suggestion to set the clip range, then preview and export it
- Set exact clip start/end times or adjust timeline handles
- Add an optional text caption overlay
- Export WebM locally using Canvas and MediaRecorder
- No owner subscription, paid API key, or server processing required for this workflow

## Important limitations
- Transcript-led highlight scores are **heuristics**, not a trained virality predictor. They use speech density, hook-like words and questions; they do not reliably understand humour, story context, emotion or audience intent.
- Browser Whisper transcription is experimental, captures the video's audio in real time, and may be slow or memory-intensive. English/multilingual accuracy depends on the selected Whisper model and audio quality.
- Word-synchronised captions are generated from model timestamps; transcription errors can produce caption errors.
- YouTube and Twitch page URLs are not direct video files and cannot be downloaded/processed by this build. Use media you own or are authorized to process, and upload a permitted local copy.
- Direct remote file URLs may fail if the source host blocks CORS or range requests.
- Browser memory, codec support, and video length affect export reliability. Start with shorter videos. Output is WebM.
- No speech transcription, word-synced captions, face tracking, cloud rendering, accounts, or multi-clip batch export yet.

## Next build priorities
1. Improve semantic highlight scoring using richer audio/video context.
2. Add caption styling presets, word highlighting and editable transcript correction.
3. Batch export selected clips.
4. Face-aware reframing and speaker tracking.
5. Improve long-video processing and performance.

Never expose provider API keys in frontend code. Free tiers have quotas and cannot support unlimited commercial processing.
