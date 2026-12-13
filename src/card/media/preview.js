/**
 * Clip previews in the Clips and Reviews lists.
 *
 * Frigate keeps a tiny, low-frame-rate preview video for any time range (the same one its own Review page scrubs when you
 * hover a clip). Home Assistant's Frigate integration passes it on at /api/frigate/<instance>/preview/<camera>/start/<s>/end/<e>.
 *
 * - Mouse: hover a thumbnail and move across it to scrub through the whole clip.
 * - Touch: press and hold a thumbnail to play the preview on a loop; let go to stop. A press that turns into a scroll
 *   does nothing, and the tap that ends a hold does not open the clip.
 *
 * One preview is open at a time and its video is only created when it is wanted, so long lists stay light.
 * media.hover_preview: false turns all of this off.
 */

const PV_HOVER_DELAY_MS = 140; // a mouse passing over a row does not start a download
const PV_HOLD_MS = 450;        // press and hold on touch
const PV_MOVE_CANCEL_PX = 8;   // a finger that moves further than this is scrolling, not holding
const PV_MAX_RANGE_S = 6 * 3600;

export const mediaPreviewMethods = {
  _pvEnabled() {
    return this._config?.media?.hover_preview !== false;
  },

  /** Delegated listeners on the shadow root, bound once (like the click listener). */
  _pvBind() {
    if (this._pvBound) return;
    this._pvBound = true;
    const root = this.shadowRoot;
    root.addEventListener('pointerover', (e) => this._pvOver(e));
    root.addEventListener('pointermove', (e) => this._pvMove(e));
    root.addEventListener('pointerout', (e) => this._pvOut(e));
    root.addEventListener('pointerdown', (e) => this._pvDown(e));
    root.addEventListener('pointerup', (e) => this._pvUp(e));
    root.addEventListener('pointercancel', () => this._pvClose());
    root.addEventListener('click', (e) => this._pvClick(e), true);
    root.addEventListener('contextmenu', (e) => this._pvContext(e), true);
  },

  /** The thumbnail box of a clip row or a review row, when the event happened on one. */
  _pvThumbOf(target) {
    const el = target && target.closest ? target.closest('.ec .et, .rev .rev-th') : null;
    return el || null;
  },

  /** Which camera and time range a thumbnail stands for. */
  _pvInfo(thumb) {
    const now = Date.now() / 1000;
    let camera, start, end, id;
    const ec = thumb.closest('.ec');
    const rev = thumb.closest('.rev');
    if (ec && ec.dataset.ev) {
      id = String(ec.dataset.ev);
      const pool = [...(this._allDisplayEvents?.() || []), ...(this._ovCache?.events || [])];
      const ev = pool.find((x) => String(x.id) === id);
      if (!ev) return null;
      camera = ev.camera; start = Number(ev.start_time); end = Number(ev.end_time);
    } else if (rev && rev.dataset.reviewId) {
      id = 'r' + String(rev.dataset.reviewId);
      const r = (this._reviews || []).find((x) => String(x.id) === String(rev.dataset.reviewId));
      if (!r) return null;
      camera = r.camera; start = Number(r.start_time); end = Number(r.end_time);
    } else return null;
    if (!camera || !Number.isFinite(start)) return null;
    if (!Number.isFinite(end) || end <= start) end = Math.max(start + 1, Math.min(now, start + 30)); // still running
    if (end - start > PV_MAX_RANGE_S) return null;
    return { key: `${id}:${Math.floor(start)}:${Math.ceil(end)}`, camera, start, end };
  },

  /** A signed URL for the preview video, asked of the Frigate instance that owns the camera. */
  async _pvUrl(info) {
    const owner = (this._config?.cameras || []).map((c) => this._camCache?.[c.entity]).find((cc) => cc && String(cc.cam) === String(info.camera));
    const clientId = owner?.clientId || this._cc?.().clientId;
    if (!clientId) return null;
    const cam = owner?.cam || info.camera;
    const path = `/api/frigate/${encodeURIComponent(String(clientId))}/preview/${encodeURIComponent(String(cam))}/start/${Math.floor(info.start)}/end/${Math.ceil(info.end)}`;
    const signed = await this._signed(path);
    return this._absoluteHaMediaUrl(signed || path);
  },

  // ---------- mouse: hover and scrub ----------

  _pvOver(e) {
    if (!this._pvEnabled() || e.pointerType !== 'mouse') return;
    const thumb = this._pvThumbOf(e.target);
    if (!thumb || thumb === this._pvThumb) return;
    this._pvClose();
    this._pvThumb = thumb;
    this._pvFrac = this._pvFracAt(thumb, e.clientX);
    this._pvTimer = setTimeout(() => { this._pvTimer = null; this._pvOpen(thumb, 'hover'); }, PV_HOVER_DELAY_MS);
  },

  _pvFracAt(thumb, x) {
    const r = thumb.getBoundingClientRect();
    return r.width > 0 ? Math.min(1, Math.max(0, (x - r.left) / r.width)) : 0;
  },

  _pvMove(e) {
    if (e.pointerType === 'mouse') {
      if (!this._pvThumb || this._pvMode === 'hold') return;
      this._pvFrac = this._pvFracAt(this._pvThumb, e.clientX);
      this._pvSeek();
      return;
    }
    // a finger that moves is scrolling: no hold
    const d = this._pvDownAt;
    if (d && this._pvHoldTimer && Math.hypot(e.clientX - d.x, e.clientY - d.y) > PV_MOVE_CANCEL_PX) this._pvCancelHold();
  },

  _pvOut(e) {
    if (e.pointerType !== 'mouse') return;
    const thumb = this._pvThumbOf(e.target);
    if (!thumb || thumb !== this._pvThumb) return;
    if (e.relatedTarget && thumb.contains(e.relatedTarget)) return;
    this._pvClose();
  },

  /** Put the video where the mouse is, once per frame. */
  _pvSeek() {
    if (this._pvRaf) return;
    this._pvRaf = requestAnimationFrame(() => {
      this._pvRaf = 0;
      const v = this._pvVideo;
      if (!v || !(v.duration > 0)) return;
      try { v.currentTime = this._pvFrac * Math.max(0, v.duration - 0.05); } catch (_) { /* not seekable yet */ }
    });
  },

  // ---------- touch: press and hold ----------

  _pvDown(e) {
    if (!this._pvEnabled() || e.pointerType === 'mouse' || (e.button != null && e.button > 0)) return;
    const thumb = this._pvThumbOf(e.target);
    if (!thumb) return;
    this._pvCancelHold();
    this._pvDownAt = { x: e.clientX, y: e.clientY };
    this._pvHoldTimer = setTimeout(() => {
      this._pvHoldTimer = null;
      this._pvThumb = thumb;
      this._pvHeld = true;
      this._pvOpen(thumb, 'hold');
    }, PV_HOLD_MS);
  },

  _pvUp(e) {
    if (e.pointerType === 'mouse') return;
    if (this._pvHeld) this._pvSuppressUntil = Date.now() + 700; // the click that ends a hold must not open the clip
    this._pvCancelHold();
    this._pvClose();
  },

  _pvCancelHold() {
    clearTimeout(this._pvHoldTimer);
    this._pvHoldTimer = null;
    this._pvDownAt = null;
  },

  _pvClick(e) {
    if (Date.now() < (this._pvSuppressUntil || 0)) { e.preventDefault(); e.stopImmediatePropagation(); }
  },

  /** Android shows a "save image" menu on a long press of a picture; a hold here is a preview, not that. */
  _pvContext(e) {
    if (!this._pvThumbOf(e.target)) return;
    if (this._pvHoldTimer || this._pvHeld || Date.now() < (this._pvSuppressUntil || 0)) e.preventDefault();
  },

  // ---------- the preview itself ----------

  async _pvOpen(thumb, mode) {
    const info = this._pvInfo(thumb);
    this._pvBad = this._pvBad || new Set();
    if (!info || this._pvBad.has(info.key)) return;
    const seq = this._pvSeq = (this._pvSeq || 0) + 1;
    let url = null;
    try { url = await this._pvUrl(info); } catch (_) { url = null; }
    if (seq !== this._pvSeq || !url || !thumb.isConnected || this._pvThumb !== thumb) return;
    const wrap = document.createElement('div');
    wrap.className = 'pv';
    const v = document.createElement('video');
    v.className = 'pv-video';
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto'; v.loop = mode === 'hold';
    v.disablePictureInPicture = true;
    v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('muted', '');
    const bar = document.createElement('i');
    bar.className = 'pv-bar';
    wrap.append(v, bar);
    thumb.appendChild(wrap);
    this._pvVideo = v; this._pvWrap = wrap; this._pvMode = mode;
    const paintBar = () => { if (v.duration > 0) bar.style.width = `${Math.min(100, (v.currentTime / v.duration) * 100).toFixed(1)}%`; };
    v.addEventListener('loadeddata', () => { wrap.classList.add('on'); if (mode === 'hover') this._pvSeek(); paintBar(); }, { once: true });
    v.addEventListener('timeupdate', paintBar);
    v.addEventListener('seeked', paintBar);
    // no preview for this clip (older footage, or Frigate/the integration is too old): keep the normal thumbnail and do not ask again
    v.addEventListener('error', () => { this._pvBad.add(info.key); if (this._pvVideo === v) this._pvClose(); }, { once: true });
    v.src = url;
    if (mode === 'hold') { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
  },

  _pvClose() {
    clearTimeout(this._pvTimer);
    this._pvTimer = null;
    this._pvSeq = (this._pvSeq || 0) + 1;
    if (this._pvRaf) { cancelAnimationFrame(this._pvRaf); this._pvRaf = 0; }
    const wrap = this._pvWrap;
    if (wrap) {
      const v = this._pvVideo;
      try { v?.pause(); v?.removeAttribute('src'); v?.load(); } catch (_) { /* already gone */ }
      wrap.remove();
    }
    this._pvWrap = null; this._pvVideo = null; this._pvThumb = null; this._pvMode = null; this._pvHeld = false;
  },
};
