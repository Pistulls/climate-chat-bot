// The one-shot page (Project/Plans/04.UI.md, "The page"). Markup and layout only: the
// logic lives in api.ts and text.ts, the look in style.css.
// Everything from the API is rendered as text, never as HTML.
//
// Opening sequence: the road scene plays behind a bot-check card. Once the check passes,
// the card fades away and the form fades in, no sooner than FORM_DELAY_MS after opening.
// The gate's token only lets the visitor in. Each request spends a token from the form's
// own widget, which stays hidden unless Cloudflare wants another tick.

import { createSignal, For, onSettled, Show } from "solid-js";

import AngryAvatar from "./AngryAvatar.tsx";
import { CAPS, type ChatResult, isLinkable, type Platform, postChat, type Style } from "./api.ts";
import { EXAMPLES, randomExample } from "./examples.ts";
import Scene from "./Scene.tsx";
import { charCount } from "./text.ts";
import TurbineLoader from "./TurbineLoader.tsx";
import Widget from "./Widget.tsx";

const PLATFORMS: [Platform, string][] = [
  ["x", "X"],
  ["youtube", "YouTube"],
  ["facebook", "Facebook"],
];
// Why the platform matters. The numbers are the service's reply limits
// (PLATFORM_LENGTH in src/climate_chat/service/prompts.py): keep them in step.
const PLATFORM_INFO =
  "Replies are sized for where you'll post them: up to 280 characters on X, and up to 500 on YouTube and Facebook.";
const STYLES: [Style, string][] = [
  ["match", "Match their tone"],
  ["neutral", "Neutral"],
];
// The chat card's heading, collapsed and open.
const TITLE = "Welcome to the climate sceptic chat bot";
const FORM_DELAY_MS = 4000;

const WAIT_STEP_MS = 5000;
const WAIT_LABELS = [
  "Generating response",
    "Just waiting for the LLM to respond",
    "Ok, taking a long time, the LLM seems to be very slow today"
];

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function Count(props: { count: number; cap: number }) {
  return (
    <span class={["count", { over: props.count > props.cap }]}>
      {props.count}/{props.cap}
    </span>
  );
}

function pagesLabel(pages: string): string {
  return pages.includes("-") ? `pp. ${pages}` : `p. ${pages}`;
}

export default function App() {
  // Starts with a random example, so a first visit can try it in one click.
  const [comment, setComment] = createSignal(randomExample());
  const [subject, setSubject] = createSignal("");
  const [thread, setThread] = createSignal("");
  const [platform, setPlatform] = createSignal<Platform>("youtube");
  const [style, setStyle] = createSignal<Style>("match");
  const [token, setToken] = createSignal<string | null>(null);
  const [widgetFailed, setWidgetFailed] = createSignal(false);
  const [busy, setBusy] = createSignal(false);
  const [result, setResult] = createSignal<ChatResult | null>(null);
  const [copied, setCopied] = createSignal(false);

  // The gate: passed once, then the form takes over.
  const [verified, setVerified] = createSignal(false);
  const [gateFailed, setGateFailed] = createSignal(false);
  const [showForm, setShowForm] = createSignal(false);
  const openedAt = performance.now();

  function passGate() {
    if (verified()) return;
    setVerified(true);
    const wait = prefersReducedMotion()
      ? 0
      : Math.max(0, FORM_DELAY_MS - (performance.now() - openedAt));
    setTimeout(() => setShowForm(true), wait);
  }

  let resetFormWidget: (() => void) | undefined;

  // The chat card arrives collapsed to its title, subtitle and Begin button, near the top
  // of the page, and expands downwards when Begin is clicked, using the page below it.
  const [open, setOpen] = createSignal(false);
  const [settled, setSettled] = createSignal(false); // expansion finished: stop clipping
  let commentBox: HTMLTextAreaElement | undefined;

  // The Platform info tooltip: shown while hovered, while focused from the keyboard, or
  // after a click or tap (for touch screens) until Escape or a press anywhere else.
  const [infoHovered, setInfoHovered] = createSignal(false);
  const [infoFocused, setInfoFocused] = createSignal(false);
  const [infoPinned, setInfoPinned] = createSignal(false);
  const platformInfoOpen = () => infoHovered() || infoFocused() || infoPinned();
  let platformInfoButton: HTMLButtonElement | undefined;

  function closePlatformInfo() {
    setInfoHovered(false);
    setInfoFocused(false);
    setInfoPinned(false);
  }

  onSettled(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (!platformInfoButton?.contains(e.target as Node)) setInfoPinned(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  });

  let examplesDialog: HTMLDialogElement | undefined;

  /** Fills the comment box with an example, replacing what was there. */
  function pickExample(text: string) {
    setComment(text);
    examplesDialog?.close();
    commentBox?.focus();
  }

  function openChat() {
    setOpen(true);
    if (prefersReducedMotion()) setSettled(true);
    // The button is gone, so move focus to where the visitor will type next.
    // Selected, so pasting or typing your own comment replaces the example.
    requestAnimationFrame(() => {
      commentBox?.focus({ preventScroll: true });
      commentBox?.select();
    });
  }

  const overCap = () =>
    charCount(comment()) > CAPS.comment ||
    charCount(subject()) > CAPS.subject ||
    charCount(thread()) > CAPS.thread;
  const ready = () => !busy() && token() !== null && charCount(comment()) > 0 && !overCap();
  const reply = () => {
    const r = result();
    return r?.ok ? r : null;
  };
  const failure = () => {
    const r = result();
    return r && !r.ok ? r : null;
  };
  // Three views share the card: the form while composing; then the comment as sent, in a
  // speech bubble, above the turbine while waiting and above the answer once it lands. The
  // form is hidden, not removed, so its Turnstile widget keeps fetching tokens for Retry.
  const composing = () => !busy() && result() === null;
  const [sentComment, setSentComment] = createSignal("");
  // The backdrop's second part plays from the first send and stays (Scene.tsx).
  const [sentOnce, setSentOnce] = createSignal(false);
  // The reply's panel can be put away to see the scene, and brought back from the top bar.
  // Hidden, not removed, for the same reason as the form above.
  const [panelClosed, setPanelClosed] = createSignal(false);
  // The model's credit is spent (the API's sold_out): back to the form, comment kept, with a
  // banner across it and every control disabled. Only a reload clears it, as nothing works
  // until the credit is topped up.
  const [soldOut, setSoldOut] = createSignal<string | null>(null);
  let reopenButton: HTMLButtonElement | undefined;
  let panelCloseButton: HTMLButtonElement | undefined;
  function closePanel() {
    setPanelClosed(true);
    requestAnimationFrame(() => reopenButton?.focus());
  }
  function reopenPanel() {
    setPanelClosed(false);
    requestAnimationFrame(() => panelCloseButton?.focus());
  }
  // The button's words while a reply is being written, moving on every WAIT_STEP_MS: the
  // cheap models can be slow, so the page owns up to it.
  const [waitStage, setWaitStage] = createSignal(0);
  const buttonLabel = () => {
    if (busy()) return WAIT_LABELS[waitStage()];
    if (token() === null) return "Waiting for the bot check…";
    return "Get reply";
  };

  async function send() {
    const t = token();
    if (t === null || busy()) return;
    setSentComment(comment());
    setSentOnce(true);
    setBusy(true);
    setResult(null);
    setCopied(false);
    setWaitStage(0);
    const timers = WAIT_LABELS.slice(1).map((_, i) =>
      setTimeout(() => setWaitStage(i + 1), WAIT_STEP_MS * (i + 1)),
    );
    try {
      const r = await postChat(
        { comment: comment(), subject: subject(), thread: thread(), platform: platform(), style: style() },
        t,
      );
      if (!r.ok && r.code === "sold_out") {
        setSoldOut(r.message);
        setResult(null);
      } else {
        setResult(r);
      }
    } finally {
      timers.forEach(clearTimeout);
      setWaitStage(0);
      setBusy(false);
      // Tokens are single-use: spend this one and start getting the next.
      setToken(null);
      resetFormWidget?.();
    }
  }

  function tryAnother() {
    setComment("");
    setSubject("");
    setThread("");
    setResult(null);
    setCopied(false);
    requestAnimationFrame(() => commentBox?.focus());
  }

  /** Back to the form after an error, with the comment as it was. */
  function editComment() {
    setResult(null);
    requestAnimationFrame(() => commentBox?.focus());
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text).then(() => setCopied(true));
  }

  return (
    <>
      <Scene renewed={sentOnce()} />
      <nav class="top-actions" aria-label="Page">
        <Show when={panelClosed()}>
          <button type="button" class="top-pill" ref={reopenButton} onClick={reopenPanel}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.8A8 8 0 1 1 21 12z" />
            </svg>
            <span>Show Chat</span>
          </button>
        </Show>
        <a class="top-pill" href="/sources">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
          <path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />
          <path d="M8 7.5h8M8 11h6" />
        </svg>
        <span>Sources</span>
      </a>
      </nav>
      <main class={["overlay", { "top-anchored": showForm() }]}>
        <Show when={!showForm()}>
          <section class={["card", "gate", { leaving: verified() }]} aria-hidden={verified() ? "true" : undefined}>
            <h1>Climate Chat</h1>
            <p class="intro">
              Get short, sourced replies to climate-sceptic comments. First, a quick check that
              you're a person.
            </p>
            <Widget
              appearance="always"
              onToken={(t) => t && passGate()}
              onLoadFailed={() => setGateFailed(true)}
            />
            <Show when={gateFailed()}>
              <p class="notice" role="alert">
                The bot check couldn't load. Please reload the page.
              </p>
            </Show>
          </section>
        </Show>

        <Show when={showForm()}>
          <div class="card enter" hidden={panelClosed()}>
            <Show when={reply()}>
              <button
                type="button"
                class="close card-close"
                aria-label="Hide this panel"
                ref={panelCloseButton}
                onClick={closePanel}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </Show>
            <h1>{TITLE}</h1>
            <p class="intro subtitle" hidden={!composing()}>
              Type or paste a social media opinion you think is incorrect and the chat bot will
              respond with a factual reply based on reliable sources
            </p>
            <Show when={!open()}>
              <button
                type="button"
                class="begin"
                aria-expanded="false"
                aria-controls="chat-body"
                onClick={openChat}
              >
                Begin
              </button>
            </Show>

            <div
              id="chat-body"
              class={["expander", { open: open(), settled: settled() }]}
              inert={!open()}
              onTransitionEnd={(e) => {
                if (e.target === e.currentTarget && open()) setSettled(true);
              }}
            >
              <div class="expander-inner">
                <form
                  hidden={!composing()}
                  class={{ "sold-out": soldOut() !== null }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    void send();
                  }}
                >
                  <Show when={soldOut()}>
                    {(message) => (
                      <div class="sold-out-banner" role="alert">
                        <strong>Sold Out</strong>
                        <span>{message()}</span>
                      </div>
                    )}
                  </Show>
                  {/* disabled reaches every field and button inside; inert also stops the
                      summary toggling and keeps focus out. */}
                  <fieldset class="form-lock" disabled={soldOut() !== null} inert={soldOut() !== null}>
                  <p class="examples-hint">
                    See some{" "}
                    <button
                      type="button"
                      class="link"
                      aria-haspopup="dialog"
                      onClick={() => examplesDialog?.showModal()}
                    >
                      examples
                    </button>
                  </p>

                  <label class="field">
                    <span class="field-head">
                      Comment <Count count={charCount(comment())} cap={CAPS.comment} />
                    </span>
                    <textarea
                      ref={commentBox}
                      rows={5}
                      required
                      value={comment()}
                      onInput={(e) => setComment(e.currentTarget.value)}
                    />
                  </label>

                  <details>
                    <summary>Add context (optional)</summary>
                    <label class="field">
                      <span class="field-head">
                        Posted under (a video title or topic)
                        <Count count={charCount(subject())} cap={CAPS.subject} />
                      </span>
                      <input value={subject()} onInput={(e) => setSubject(e.currentTarget.value)} />
                    </label>
                    <label class="field">
                      <span class="field-head">
                        Replying to (the message above it)
                        <Count count={charCount(thread())} cap={CAPS.thread} />
                      </span>
                      <textarea rows={3} value={thread()} onInput={(e) => setThread(e.currentTarget.value)} />
                    </label>
                  </details>

                  <div class="choices">
                    <fieldset>
                      <legend>Response Tone</legend>
                      <div class="segments">
                        <For each={STYLES}>
                          {([value, label]) => (
                            <label class="option">
                              <input
                                type="radio"
                                name="style"
                                checked={style() === value}
                                onChange={() => setStyle(value)}
                              />
                              {label}
                            </label>
                          )}
                        </For>
                      </div>
                    </fieldset>

                    <fieldset aria-labelledby="platform-label">
                      <legend>
                        <span id="platform-label">Platform</span>
                        <button
                          type="button"
                          class="info"
                          ref={platformInfoButton}
                          aria-label="Why choose a platform?"
                          aria-describedby="platform-info"
                          onClick={() => setInfoPinned(!infoPinned())}
                          onPointerEnter={() => setInfoHovered(true)}
                          onPointerLeave={() => setInfoHovered(false)}
                          onFocus={(e) => setInfoFocused(e.currentTarget.matches(":focus-visible"))}
                          onBlur={() => setInfoFocused(false)}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") closePlatformInfo();
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                            stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="9.5" />
                            <path d="M12 11v5.5" />
                            <path d="M12 7.6v.01" />
                          </svg>
                        </button>
                      </legend>
                      <div class="segments">
                        <For each={PLATFORMS}>
                          {([value, label]) => (
                            <label class="option">
                              <input
                                type="radio"
                                name="platform"
                                checked={platform() === value}
                                onChange={() => setPlatform(value)}
                              />
                              {label}
                            </label>
                          )}
                        </For>
                      </div>
                    </fieldset>

                    <p id="platform-info" role="tooltip" class="tooltip" hidden={!platformInfoOpen()}>
                      {PLATFORM_INFO}
                    </p>
                  </div>

                  <Widget
                    appearance="interaction-only"
                    onToken={(t) => {
                      setToken(t);
                      if (t) setWidgetFailed(false);
                    }}
                    onLoadFailed={() => setWidgetFailed(true)}
                    onReady={(reset) => (resetFormWidget = reset)}
                  />
                  <Show when={widgetFailed()}>
                    <p class="notice" role="alert">
                      The bot check couldn't load. Please reload the page.
                    </p>
                  </Show>

                  <button type="submit" disabled={!ready()} aria-busy={busy() ? "true" : undefined}>
                    {buttonLabel()}
                  </button>
                  </fieldset>
                </form>

                <Show when={!composing()}>
                  <figure class="comment-bubble">
                    <blockquote>“{sentComment()}”</blockquote>
                    <figcaption>
                      <Show when={busy()}>
                        <AngryAvatar />
                      </Show>
                    </figcaption>
                  </figure>
                </Show>

                <Show when={busy()}>
                  <TurbineLoader status={WAIT_LABELS[waitStage()]} />
                </Show>

                <Show when={failure()}>
                  {(f) => (
                    <section class="error" role="alert">
                      <p>{f().message}</p>
                      <div class="reply-actions">
                        <Show when={f().retry}>
                          <button type="button" disabled={!ready()} onClick={() => void send()}>
                            {token() === null ? "Waiting for the bot check…" : "Retry"}
                          </button>
                        </Show>
                        <button type="button" onClick={editComment}>
                          Edit comment
                        </button>
                      </div>
                    </section>
                  )}
                </Show>

                <Show when={reply()}>
                  {(r) => (
                    <section class="reply">
                      <h2 tabindex="-1" ref={(el) => requestAnimationFrame(() => el.focus())}>
                        Reply
                      </h2>
                      <p class="reply-text">{r().reply}</p>
                      <div class="reply-actions">
                        <button type="button" onClick={() => copy(r().reply)}>
                          {copied() ? "Copied" : "Copy"}
                        </button>
                        <button type="button" onClick={tryAnother}>
                          Try another
                        </button>
                      </div>
                      <Show when={r().fallacy}>
                        <p class="fallacy">Fallacy: {r().fallacy}</p>
                      </Show>
                      <Show when={r().citations.length > 0}>
                        <div class="sources">
                          <h3>Sources</h3>
                          <ol>
                            <For each={r().citations}>
                              {(c) => (
                                <li>
                                  <Show when={isLinkable(c.url)} fallback={c.title}>
                                    <a href={c.url} target="_blank" rel="noopener noreferrer">
                                      {c.title}
                                    </a>
                                  </Show>
                                  , {pagesLabel(c.pages)}
                                </li>
                              )}
                            </For>
                          </ol>
                        </div>
                      </Show>
                    </section>
                  )}
                </Show>
              </div>
            </div>
          </div>
        </Show>
      </main>

      {/* A native modal: focus stays inside, Escape closes it, and it sits in the top
          layer above the card. Clicking the backdrop (the dialog itself) closes it too. */}
      <dialog
        class="examples"
        aria-labelledby="examples-title"
        ref={examplesDialog}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div class="examples-panel">
          <div class="examples-head">
            <h2 id="examples-title">Example comments</h2>
            <button
              type="button"
              class="close"
              aria-label="Close"
              onClick={() => examplesDialog?.close()}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <p class="examples-note">Choose one to put it in the comment box.</p>
          <ul>
            <For each={EXAMPLES}>
              {(text) => (
                <li>
                  <button type="button" onClick={() => pickExample(text)}>
                    {text}
                  </button>
                </li>
              )}
            </For>
          </ul>
        </div>
      </dialog>
    </>
  );
}
