# ClipForge AI

Browser-first video clipping studio. The owner can use the local workflow without a subscription or paid API key.

## Run
Open `index.html` in a recent Chrome browser, or deploy this static repository to a static host. No backend or paid service is required for the local workflow.

## Version 0.2.0
- Upload a local video (UI limit: 500 MB)
- Load a direct MP4/WebM/MOV file URL where the host permits cross-origin playback and canvas access
- Select portrait 9:16, square 1:1, or landscape 16:9
- Scan video frames locally for visual activity and suggest up to 10 candidate moments
- Select a suggestion to set the clip range, then preview and export it
- Set exact clip start/end times or adjust timeline handles
- Add an optional text caption overlay
- Export WebM locally using Canvas and MediaRecorder
- No owner subscription, paid API key, or server processing required for this workflow

## Important limitations
- The automatic suggestions are **visual-activity heuristics**, not semantic AI. They do not understand speech, jokes, story context, or whether a moment is genuinely interesting.
- YouTube and Twitch page URLs are not direct video files and cannot be downloaded/processed by this build. Use media you own or are authorized to process, and upload a permitted local copy.
- Direct remote file URLs may fail if the source host blocks CORS or range requests.
- Browser memory, codec support, and video length affect export reliability. Start with shorter videos. Output is WebM.
- No speech transcription, word-synced captions, face tracking, cloud rendering, accounts, or multi-clip batch export yet.

## Next build priorities
1. More reliable scene/activity analysis and editable candidate ranking.
2. Speech transcription with word/sentence timestamps using an optional free/local engine.
3. Batch export of selected clips.
4. Animated captions and face-aware reframing.
5. Authorized source integrations and queued rendering.

Never expose provider API keys in frontend code. Free tiers have quotas and cannot support unlimited commercial processing.
