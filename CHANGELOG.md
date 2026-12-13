# Changelog

## Unreleased

- Clips and reviews can be previewed from their thumbnails in the lists, like on Frigate's own Review page. With a mouse, hover a thumbnail and move across it to scrub through the whole clip. On a touch screen, press and hold a thumbnail to play the preview on a loop; a finger that moves is a scroll, and the tap that ends a hold does not open the clip. It uses Frigate's small preview videos through the Home Assistant Frigate integration, fetched only when you hover or hold; where there is no preview the normal thumbnail stays. Set `media.hover_preview: false` (or untick **Preview clips in the lists** in the visual editor) to turn it off.
- A clip that does not load now says so instead of showing "Loading…" forever. Frigate's video server sometimes refuses to build a clip (for example it answers 503 for clips that start partway into a recording file), and the player used to keep retrying silently. After about 12 seconds without a picture the viewer shows "This clip didn't load" with **Try again** and **Play from recording** (plays that moment from the recording, which does not depend on the clip file). The message goes away by itself if the picture arrives. In the Together player, a clip that has shown no picture when the shared clock stops waiting for it says "Frigate couldn't load this clip", and the other clips carry on.
- Clips from different cameras are now grouped for **Watch together** when they overlap by even one second, or start within 5 seconds of each other, instead of needing 3 seconds in common. This joins the usual "someone walks from one camera to the next" clips that used to stay separate. A group never runs longer than two minutes, so a long stretch of activity becomes several cards instead of one huge group. Set `media.group_gap_seconds` (0 to 60, also in the visual editor) to change the gap; 0 groups only clips that overlap.
- The Clips list now draws the newest 60 clips first and adds more as you scroll, so a long list no longer lags on phones. The clip count above the list still shows the total, and a clip chosen from the timeline is always brought into the list. Adding more clips no longer interrupts the scroll momentum on iPhone.
- Scrolling the Clips, Recordings and Reviews lists is smoother on phones. Rows no longer blur behind every duration chip.
- Scrolling the timeline with a finger is smoother on phones. Drag updates are applied once per screen frame instead of on every touch event, and the event cards are positioned without forcing a layout per card.
- The "Drag START and END on the timeline" hint no longer blocks the download-range handles. On the horizontal timeline it sat right over them, so the first drag after opening the range picker did nothing for a few seconds.
- Redesigned the vertical timeline: a flat panel with a quiet time scale, a neutral recording rail with detections as colour-coded dots, compact event rows (thumbnail, label, time, duration) in place of the large overlapping preview cards, a hatched future region above LIVE, and a single playhead pill (red `LIVE | time` at the live edge, blue time in the scale gutter during playback). Legend chips show a colour dot and the detection count. `timeline.thumbnail_size` now scales the event rows. Includes light-theme styling. "No recording" gaps are drawn as a faint neutral hatch instead of red, since they are expected when Frigate keeps only alert/detection footage.
- Tracked objects without footage (no clip, e.g. objects that never became an alert or detection) are drawn hollow/faded on both timelines so it is clear what can be played.
- Redesigned the Clips/Recordings/Reviews browser to match the timeline: rows with a 16:9 thumbnail and duration chip, a colour dot and title, one meta line (time · zone · score), quiet icon actions, a "Playing" marker on the active item, Alert/Detection pills instead of severity bars, dimmed reviewed items, play buttons on recordings (with hour durations) and a readable count such as "8 clips". The filter panel is restyled for both themes (the date field no longer renders as a dark box on light themes; wrapped chips stay aligned), and the Playing marker sits on the thumbnail. Scroll snapping is removed from the media list so it no longer creeps when the pointer moves over it with a Magic Mouse or trackpad. Rows are grouped under sticky day headers (Today, Yesterday, Fri, Nov 14, …), and labels stay whole when a sub-label such as a face name is present. Light theme included.
- Redesigned the camera switcher: a pill group matching the media navigation with a solid active camera, clear online/offline status dots (offline cameras dimmed), a divider before Multiview and a rotate button matching the timeline tools; it scrolls sideways on narrow cards and Multiview collapses to its icon on phones. Light theme included.
- Merged the camera switcher and the media navigation into one toolbar under the player: Back · cameras · Multiview · rotate · tabs · actions on one row (two rows on phones). Cameras that don't fit collapse into a "+N" menu with the active camera always visible; phones get a single camera picker. Tabs are icon-only with the active tab labelled.
- Selecting a clip from the timeline, or scrolling/dragging the timeline onto one, scrolls the Clips/Reviews list to it and marks it Playing. If a clicked clip is outside the list's date range, the list switches to that clip's day (shown in Filter; clear it to return to the rolling list).
- The card now follows Home Assistant's `--ha-card-border-radius` and `--ha-card-box-shadow` theme variables (12px / none by default) instead of a fixed 18px radius and large shadow, which also fixes doubled outer corners when embedded in another card.
- Timeline ruler labels no longer overlap on long spans: the tick interval now adapts to the timeline's width (for example hourly labels at 12h on a desktop card instead of crowded half-hour labels).
- Fixed doubled player corners: removed the inner white hairline/vignette and clip the video to the rounded frame so it cannot poke out (Safari).
- The Back to Clips/Reviews/Live/Multiview button moved from the top-left of the video (where it covered cameras' burned-in date and time) into the control bar under the player as an icon-only button (its label, such as "Back to Clips", is the tooltip and accessible name).
- Horizontal timeline: hovering an event shows a preview card (thumbnail, label, time, zone, duration) above the timeline. Vertical timeline: the playhead line runs the full width behind the event rows.
- Added a horizontal timeline for wide cards (`timeline.orientation: auto`, the default): on cards 820px and wider the timeline spans the full width under the player, newest time on the right, with a time ruler, a Recording lane and one lane per detection class (Person, Vehicle, Animal, Other) showing each event as a bar as long as it lasted, a centred playhead and a hatched future region. Clips/Recordings/Reviews sit beside the player. Drag, wheel/trackpad pan, Ctrl+wheel and pinch zoom, the scrubber knob and download-range handles all work along the horizontal axis. `timeline.orientation: vertical` or `horizontal` forces one layout; the visual editor has an Orientation setting.
- Reviews: added a **Mark all** button to the Reviews header in the media browser. It marks every unreviewed review that the current filters show as reviewed (reviews hidden by a filter are left alone). Tap once to arm it (the button reads **Confirm · N**), tap again within four seconds to mark them; a toast reports how many were marked.
- Added `timeline.show_on_mobile` (default `true`). Set it to `false` to hide the timeline on phone-width cards (under 420 px) while keeping it on tablets and desktops. `timeline.enabled: false` still hides it everywhere. The visual editor has a matching **Show timeline on phones** checkbox, and its main checkbox now reads **Show timeline** because it hides the timeline on every screen, not just Live.
- With `aspect_ratio: auto`, clips, reviews and recordings now play in a player box of their own video's shape instead of the live camera's. A camera whose recorded video has a different shape from its live stream (or from the camera you were looking at) no longer plays with black bars; the player goes back to the live shape when playback ends. A fixed `aspect_ratio` is unchanged.
- Added `video_fit` (`contain` by default, `cover` or `fill`) to choose what a clip, review or recording does when its shape is not the player box's. `contain` keeps the whole picture with black bars, `cover` fills the box and crops the edges, `fill` fills the box and stretches the picture. It applies to the clip, review and recording player and to the Together player, not to live view, and has a matching selector in the visual editor.
- Clips from different cameras that overlap in time (at least 3 seconds) are now grouped into one card in the Clips list, with a thumbnail per camera and a **Watch together** button. The Together player plays them side by side on one shared clock with a single play/pause and scrubber, **Grid** and **Focus** layouts (Focus is the default on phones), and sound from one camera at a time. A clip that has not started or has ended is dimmed until the clock reaches it. Up to four clips play at once. The card's arrow lists the individual clips. Set `media.group_overlapping_clips: false` (or untick **Group overlapping clips** in the editor) to keep the plain list.

## 1.2.0

- `hidden_tabs` now accepts `live`, and the visual editor has a matching **Live** checkbox. With Live hidden, the card starts on `default_tab` (or the first visible tab), and "Back" buttons and reaching LIVE on the timeline return to the last visible media tab (for example **Back to Clips**) instead of a Live view with no navigation button. At least one tab always remains visible; hiding every tab keeps Live. With Live hidden, Reviews and Clips rest on their newest item instead of a live stream: on first load, page refresh, switching tabs and after **Back**, the newest review or retained clip is loaded paused in the player (without a Back button) and the timeline is centered on it. The timeline's **Jump to now** button becomes **Jump to latest** and returns to that newest item. Multiview keeps its live grid.

## 1.1.6

- Restored the dedicated fullscreen button on desktop single-camera Live. It fullscreens the existing `#eng-wrap` WebRTC wrapper without replacing the stream, remains available in Multiview, stays hidden for iOS live MediaStreams, and avoids duplicating the native fullscreen control on single-camera recorded playback.
- Added `default_view: multiview` as the public startup option for multi-camera cards and exposed it as **Multiview (all cameras)** in the visual editor. Existing `default_view: grid` configurations remain supported as a backward-compatible alias.
- Fixed Multiview-to-single-camera live handoff so clicking a camera tab no longer races an old-camera engine mount against the selected camera. The selected camera now becomes active first and receives one authoritative live-engine remount, preventing a connected-but-black single live player.

## 1.1.5

### Timeline and calendar reliability

- Reworked the timeline calendar control around a real `input[type="date"]` positioned directly over the visible calendar button. iOS/Safari/WKWebView keeps the direct native-input gesture path instead of forwarding a tap to an offscreen input.
- Added a desktop Chromium path that opens the native calendar with `showPicker()` from the trusted mouse click; Enter/Space keyboard activation is supported as well.
- Fixed cold-start calendar initialization so null/zero timeline placeholders are not interpreted as Unix epoch time. The picker now opens on Today instead of Dec 31, 1969 / Jan 1, 1970 before the timeline has finished starting.
- Refreshes the native date input from the current timeline focus before pointer, touch, focus, and delegated calendar activation so the picker always opens on the date currently under the playhead.
- Selecting a calendar date is now a complete navigation action: Sightline preserves the current timeline span/zoom, starts the selected day at local midnight, exits LIVE-follow mode, invalidates stale playback/data work, and immediately seeks/plays the continuous recording at the fixed playhead without requiring a second timeline click.
- Historical navigation displays the selected date beside the calendar icon and returns to the compact icon-only control on Today. The label follows scrubbing and recorded playback across day boundaries.
- Hardened desktop timeline panning so a drag can begin directly on a detection thumbnail/event marker after a 4px movement threshold while a stationary click still opens the event. The synthetic click after a real drag is suppressed.
- Preserved timeline legend filtering through the refactor so clicking a detection class filters the timeline and clicking the active class again returns to All.
- Replaced factor-based +/- timeline zoom with discrete scales: `1m`, `5m`, `10m`, `30m`, `45m`, `1h`, `3h`, `6h`, `12h`, and `24h`.
- Fixed recorded-playback synchronization on Windows/Chromium: the media decoder clock now translates the visible timeline window by the same fractional delta as playback, keeping the fixed playhead, `HH:MM:SS` pill, time scale, recording rail, detections, and thumbnails on the same wall-clock timestamp instead of allowing the label to advance independently.
- Fixed desktop Multiview timeline mouse dragging after opening a clip and returning to Live. Timeline pointer/mouse/touch/wheel listeners now share one abortable lifecycle, and returning from full-card playback explicitly refreshes that binding set so the track cannot be left with a `mousedown` handler but no active `mousemove`/`mouseup` transport.
- Fixed excess blank space when opening a clip from Multiview on wide/workstation dashboards. Full-card playback is now an explicit responsive visibility state: timeline/media/grid panes cannot be resurrected by a resize pass, the stale synchronized Multiview column height is removed while playback is active, and the compact one-pane layout is fully restored back to Multiview afterward.
- Unified Multiview clip playback so clips selected from the Clips browser, Reviews, or the timeline temporarily replace the entire player workspace instead of opening inside only the camera tile that produced the event. Back to Multiview restores the original grid.
- Fixed the wide-workstation Clips side-panel edge case where a visibly mounted Multiview grid could briefly disagree with `_viewMode`. Full-player playback now recognizes the rendered grid as a fallback, so side-panel clip selection still replaces the entire Multiview player and returns to the grid afterward.

### Live audio and two-way audio

- Fixed microphone discovery for privacy-restricted browsers that return an empty `enumerateDevices()` list before permission is granted. Talk remains eligible when `getUserMedia()` is supported, and the real permission request remains authoritative.
- Added an explicit live-audio speaker control for go2rtc WebRTC streams so inbound camera audio can be unmuted from a direct user gesture instead of depending on browser-native video controls.
- Preserved Sightline's existing Home Assistant Frigate integration same-origin go2rtc WebSocket proxy, two-way-audio session lifecycle, disconnect timeout, and camera-bound talk behavior.

### Source architecture and maintainability

- Refactored the card into focused domain modules while preserving the existing Lovelace configuration, Frigate API behavior, Home Assistant authentication/proxy behavior, DOM hooks, playback routes, and user-facing feature set.
- Split the previous catch-all implementations into dedicated `data/`, `live/`, `media/`, `playback/`, `talk/`, and `timeline/` modules with small composition entry points.
- Renamed the internal `multi-recording-*` implementation to the clearer `multiview/` domain and separated Multiview core state, controller logic, player synchronization, media-browser behavior, and timeline UI.
- Replaced constructor-wide inline state assignments with a documented `initializeCardState()` module so mutable lifecycle state is defined in one place.
- Moved playback workspace/grid presentation policy into `ui/playback-layout.js` instead of patching `_enter()`, `_showLive()`, and `_renderTimeline()` after class composition.
- Removed the side-effect `multi-recording-init.js` / version-specific patch-layer architecture and now compose method groups declaratively in `SightlineCard.js`, eliminating override chains that previously allowed one click handler to bypass another.
- Split the visual editor into dedicated configuration serialization, entity/registry discovery, and rendering modules instead of a single large methods file with post-class prototype patches.
- Extracted the large shell stylesheet from the DOM renderer into `styles/shell.js`, keeping rendering code focused on structure while preserving CSS cascade order and visual behavior.
- Added an explicit build manifest shared by the HACS build and architecture validation. Every runtime `src/**/*.js` module must be present in the manifest and duplicate entries are rejected.
- Added architecture regression checks that prohibit post-composition prototype patching, verify intentional method ownership/order, and ensure source modules cannot accidentally work in ESM tests while being omitted from the generated HACS bundle.

### Validation

- Expanded regression coverage for cold-start date initialization, direct-hit iOS date selection, trusted-click desktop picker activation, one-step calendar playback, selected-date labeling, timeline span preservation, Chromium media-clock synchronization, legend filtering, microphone pre-permission discovery, live-audio unmute, desktop event-card dragging/click suppression, Multiview behavior, responsive layouts, media browsing, discrete timeline scales, and source/build architecture.
- `npm run verify` remains the release gate: it rebuilds `dist/sightline-for-frigate.js`, validates the source/HACS bundle, and runs the complete regression suite.

## 1.1.4

- Replaced the timeline's custom calendar popover with the browser's native system date picker behavior.
- Made Clips, Recordings, and Reviews lists responsive scroll containers on phone, tablet, and workstation layouts instead of forcing a fixed four-row height.
- Fixed Clips/Recordings/Reviews as the configured default tab on wide dashboards so the Live pane is measured and kept mounted from the first paint.
- Made workstation and medium-width layouts derive their grid columns from the panes that are actually enabled.
- Disabling the timeline now removes the timeline column completely and lets Live and the media browser expand into the freed space instead of leaving a blank gap.
- Added regression coverage for native timeline date selection, responsive media scrolling, Clips-first startup, and timeline-disabled layouts.

## 1.1.3

- Fixed repeated timeline calendar navigation after scrubbing or recorded playback.
- Date selection now cancels stale wheel-settle/data timers and invalidates in-flight timeline loads before applying the new date.
- Active single-camera and synchronized Multiview recording clocks are stopped before a calendar jump so they cannot move the timeline back to the previous scrub position.
- Added regression coverage for selecting multiple dates after scrubbing while preserving the current zoom level.

## 1.1.2

- Fixed timeline calendar date selection so it preserves the current timeline zoom/span instead of expanding the viewport to the full selected day.
- Timeline date navigation now leaves LIVE-follow mode and begins the selected date at local midnight when no explicit time range is involved.
- Added regression coverage for media From/To time filtering, including selected-date ranges, date-only midnight bounds, and overnight time ranges.

## 1.1.1

- Fixed Multiview Clips so every configured camera is queried over the same Clips browser time range instead of only the active camera receiving the full range.
- Stabilized the Multiview camera filter so all configured cameras remain available even before each camera has returned a clip.
- Fixed desktop clip playback opened from Multiview so workstation layout rules cannot squeeze the player beside the timeline or media browser.
- Reduced the size of the Back to Live / Back to Multiview playback control.

## 1.1.0

- Added configurable startup tab (`live`, `clips`, `recordings`, or `reviews`).
- Added per-camera filtering for Clips, Recordings, and Reviews when using Multiview.
- Added a responsive desktop/workstation layout with persistent Live, Timeline, and Media panes.
- Added Multiview synchronized continuous-recording playback and timeline seeking.
- Added a configurable timeline thumbnail size and improved event thumbnail rendering.
- Added an explicit Back to Live / Back to Multiview control while recorded media is playing.

## 1.0.0

- Initial Sightline for Frigate release.
