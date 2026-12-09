/* Game page: fullscreen button, loading state, WebGL check. Without JS the iframe still loads and plays. */
document.addEventListener("DOMContentLoaded", () => {
  const frame = document.querySelector("[data-play]");
  if (!frame) return;
  const iframe = frame.querySelector("iframe");
  const error = frame.querySelector(".play-error");
  const c = document.createElement("canvas");
  const webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
  if (!webgl) {
    frame.classList.remove("is-loading");
    if (iframe) iframe.remove();
    if (error) error.hidden = false;
    const s = frame.querySelector(".play-status"); if (s) s.hidden = true;
    return;
  }
  if (iframe) iframe.addEventListener("load", () => frame.classList.remove("is-loading"));
  const btn = document.querySelector("[data-fullscreen]");
  if (btn && frame.requestFullscreen) {
    btn.hidden = false;
    btn.addEventListener("click", () => frame.requestFullscreen().catch(() => {}));
  }
});
