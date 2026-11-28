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
//
// Each part's animations run on our own clock at 24 steps a second rather than on every
// screen refresh. The scene is one large SVG, and Chrome redraws an SVG on the main thread
// whenever anything in it moves: left to itself the page managed ~26 frames a second and
// clicks waited behind long frames (the examples menu felt laggy). Stepped, the page draws
// at ~90 and the scene still moves at film speed.

import { createEffect, createSignal, onSettled, Show } from "solid-js";

import "./scene/scene.css";

const WIDTH = 1440;
const HEIGHT = 900;
// When the first part's last one-off animation (the second coal tip) ends.
const BUILD_MS = 23_700;
const FADE_MS = 800; // matches .stage.fade-in in style.css
const SCENE_FPS = 24;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Takes a stage's animations off the browser's clock and advances them ourselves, every
// 1/SCENE_FPS s. Returns a stop function. Reduced motion leaves them paused (scene.css).
function stepAnimations(stage: HTMLElement): () => void {
  const scene = stage.firstElementChild;
  if (!scene || reducedMotion()) return () => {};
  const animations = scene.getAnimations({ subtree: true });
  const from = animations.map((a) => {
    a.pause();
    return Number(a.currentTime ?? 0);
  });
  const start = performance.now();
  const timer = setInterval(() => {
    const elapsed = performance.now() - start;
    animations.forEach((a, i) => {
      a.currentTime = from[i] + elapsed;
    });
  }, 1000 / SCENE_FPS);
  return () => clearInterval(timer);
}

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
  let stopBuild = () => {};
  let stopRenew = () => {};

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
      stopBuild();
      stopRenew();
    };
  });

  // Switch once asked and loaded, but not before the building has finished.
  createEffect(
    () => props.renewed && renewHtml() !== null && !renewing(),
    (go) => {
      if (!go) return;
      const wait = reducedMotion() ? 0 : Math.max(0, builtAt + BUILD_MS - performance.now());
      const timer = setTimeout(() => {
        setRenewing(true);
        setTimeout(() => {
          stopBuild();
          setBuildGone(true);
        }, FADE_MS);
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
            ref={(el) => requestAnimationFrame(() => (stopBuild = stepAnimations(el)))}
            style={{ transform: transform() }}
            aria-hidden={renewing() ? "true" : undefined}
            innerHTML={markup()}
          />
        )}
      </Show>
      <Show when={renewing() && renewHtml()}>
        {(markup) => (
          <div
            class="stage fade-in"
            ref={(el) => requestAnimationFrame(() => (stopRenew = stepAnimations(el)))}
            style={{ transform: transform() }}
            innerHTML={markup()}
          />
        )}
      </Show>
    </div>
  );
}
