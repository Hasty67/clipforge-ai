# ClipForge AI

Standalone browser-first video clipping studio, independent from PULSE AI.

## Run
Open `index.html` in a recent Chrome browser, or deploy this static repository to Cloudflare Pages or GitHub Pages. No API key or paid service is required for this first build.

## Version 0.1.0
- Upload a local video (UI limit: 500 MB)
- Select portrait 9:16, square 1:1, or landscape 16:9
- Set exact clip start/end times or adjust timeline handles
- Preview the selected section
- Add an optional text caption overlay
- Export a WebM clip locally using Canvas and MediaRecorder
- Responsive creator dashboard

## Current limitations
This is the editing foundation, not yet an AI highlight generator. It does not currently transcribe speech, understand video context, auto-select compelling moments, or create word-synced animated subtitles. Browser memory and codec support affect export reliability; start with short segments. Output is WebM.

## Roadmap
1. Speech transcription and sentence-level timestamps.
2. Context-aware highlight candidates and transparent clip scoring.
3. Editable automatic clip suggestions.
4. Word-synced animated captions and speaker-aware styling.
5. Face-aware reframing and safe-area controls.
6. Accounts, projects, usage limits, and secure cloud processing.
7. Queued server rendering, storage lifecycle, abuse prevention, and payments.

Never expose provider API keys in frontend code. Free tiers have quotas and cannot support unlimited commercial processing.