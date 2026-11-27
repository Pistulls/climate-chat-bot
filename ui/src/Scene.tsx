// The animated backdrop, in two parts from the design canvas: "Road, fields and coal being
// built" plays on load, and "Clean energy takes over" once the first comment is sent
// (`renewed`). The second part stays until the page is reloaded. Each is a fixed 1440x900
// stage of inline SVG and CSS keyframes, scaled here to cover the window and centred. The
// markup is our own static files, bundled at build time, never API data.
//
// Both load as their own chunks (~70 KB gzipped each), so the page and bot check don't wait
// for them: the first part's timeline starts when it lands, and the second is fetched
// straight after, ready for the switch. The second part opens on the first part's last
// frame, so a comment sent before the building is done waits for it to finish, then the
// second part fades in over it.

import { createEffect, createSignal, onSettled, Show } from "solid-js";

import "./scene/scene.css";

const WIDTH = 1440;
const HEIGHT = 900;
// When the first part's last one-off animation (the second coal tip) ends.
const BUILD_MS = 23_700;
const FADE_MS = 800; // matches .stage.fade-in in style.css

function coverScale(): number {
  return Math.max(window.innerWidth / WIDTH, window.innerHeight / HEIGHT);
}

export default function Scene(props: { renewed: boolean }) {
  const [scale, setScale] = createSignal(coverScale());
  const [buildHtml, setBuildHtml] = createSignal<string | null>(null);
  const [renewHtml, setRenewHtml] = createSignal<string | null>(null);
  const [renewing, setRenewing] = createSignal(false); // the second part is showing
  const [buildGone, setBuildGone] = createSignal(false); // faded out and removed
  let builtAt = 0;

  onSettled(() => {
    let disposed = false;
    import("./scene/build-scene.html?raw")
      .then((m) => {
        if (disposed) return;
        builtAt = performance.now();
        setBuildHtml(m.default);
        return import("./scene/renew-scene.html?raw");
      })
      .then((m) => {
        if (m && !disposed) setRenewHtml(m.default);
      });
    const onResize = () => setScale(coverScale());
    window.addEventListener("resize", onResize);
    return () => {
      disposed = true;
      window.removeEventListener("resize", onResize);
    };
  });

  // Switch once asked and loaded, but not before the building has finished.
  createEffect(
    () => props.renewed && renewHtml() !== null && !renewing(),
    (go) => {
      if (!go) return;
      const paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const wait = paused ? 0 : Math.max(0, builtAt + BUILD_MS - performance.now());
      const timer = setTimeout(() => {
        setRenewing(true);
        setTimeout(() => setBuildGone(true), FADE_MS);
      }, wait);
      return () => clearTimeout(timer);
    },
  );

  const transform = () => `translate(-50%, -50%) scale(${scale()})`;

  return (
    <div class="backdrop">
      <Show when={!buildGone() && buildHtml()}>
        {(markup) => (
          <div
            class="stage part-build"
            style={{ transform: transform() }}
            aria-hidden={renewing() ? "true" : undefined}
            innerHTML={markup()}
          />
        )}
      </Show>
      <Show when={renewing() && renewHtml()}>
        {(markup) => (
          <div class="stage fade-in" style={{ transform: transform() }} innerHTML={markup()} />
        )}
      </Show>
    </div>
  );
}
