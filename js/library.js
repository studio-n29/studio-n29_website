/* Playable Games library: pick a game in the list to show its panel. Without JS the first panel stays visible. */
document.addEventListener("DOMContentLoaded", () => {
  const items = [...document.querySelectorAll(".lib-item")];
  if (!items.length) return;
  const show = (slug, focus) => {
    const target = items.find((b) => b.dataset.game === slug) || items[0];
    items.forEach((b) => {
      const on = b === target;
      b.setAttribute("aria-pressed", String(on));
      const panel = document.getElementById(b.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
    if (focus) target.focus();
  };
  items.forEach((b, i) => {
    b.addEventListener("click", () => { show(b.dataset.game); history.replaceState(null, "", "#" + b.dataset.game); });
    b.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const next = items[(i + d + items.length) % items.length];
      show(next.dataset.game, true);
      history.replaceState(null, "", "#" + next.dataset.game);
    });
  });
  if (location.hash) show(location.hash.slice(1));
  window.addEventListener("hashchange", () => show(location.hash.slice(1)));
});
