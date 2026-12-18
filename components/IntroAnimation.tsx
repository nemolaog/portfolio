// Run during HTML parsing before the header, never from a delayed hydration effect.
const startIntro = `(() => {
  const dialog = document.getElementById("welcome");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (location.pathname !== "/" || location.hash || reduced.matches ||
      !dialog?.showModal || document.readyState !== "loading" || scrollY) return;
  try {
    if (sessionStorage.getItem("intro")) return;
    sessionStorage.setItem("intro", "1");
  } catch { return; }
  const close = () => dialog.close();
  const timer = setTimeout(close, 2500);
  window.addEventListener("pagehide", close);
  window.addEventListener("hashchange", close);
  reduced.addEventListener("change", close);
  dialog.addEventListener("close", () => {
    clearTimeout(timer);
    window.removeEventListener("pagehide", close);
    window.removeEventListener("hashchange", close);
    reduced.removeEventListener("change", close);
  }, {once:true});
  dialog.showModal();
})();`;

export function IntroAnimation() {
  return (
    <>
      <dialog
        id="welcome"
        className="intro"
        aria-label="Welcome"
        suppressHydrationWarning
      >
        <form method="dialog" className="splash">
          <div>
            Welcome to<strong>Mohan&apos;s Portfolio</strong>
          </div>
          <button type="submit">Skip intro →</button>
        </form>
      </dialog>
      <script dangerouslySetInnerHTML={{ __html: startIntro }} />
    </>
  );
}
