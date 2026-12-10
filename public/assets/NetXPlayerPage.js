import {
  c as wrap,
  n as jsxRuntime,
  r as react,
} from "./createLucideIcon-tMDatneP.js";
import { t as PlayIcon } from "./play-BTaVq8-i.js";
import { resolveVideoSource } from "./netx-player-sources.js";
import { loadFolder, formatSize, SECTION_LABELS } from "./netx-mega-folder.js";
import css from "./netx-player-style.js";
const R = wrap(react(), 1),
  J = jsxRuntime(),
  h = J.jsx,
  hs = J.jsxs;
const PAGE = 80;
const PATHS = {
  images: [
    h("rect", { x: 3, y: 3, width: 18, height: 18, rx: 2 }, "a"),
    h("circle", { cx: 9, cy: 9, r: 2 }, "b"),
    h("path", { d: "m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" }, "c"),
  ],
  audio: [
    h("path", { d: "M9 18V5l12-2v13" }, "a"),
    h("circle", { cx: 6, cy: 18, r: 3 }, "b"),
    h("circle", { cx: 18, cy: 16, r: 3 }, "c"),
  ],
  files: [
    h("path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z" }, "a"),
    h("path", { d: "M14 2v4a2 2 0 0 0 2 2h4" }, "b"),
  ],
};
function Ico({ kind }) {
  return h("span", {
    className: "nx-pl-ico",
    "aria-hidden": "true",
    children:
      kind === "videos"
        ? h(PlayIcon, { className: "nx-player-small-icon" })
        : h("svg", {
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: 2,
            strokeLinecap: "round",
            strokeLinejoin: "round",
            children: PATHS[kind],
          }),
  });
}
export default function NetXPlayerPage() {
  const [url, setUrl] = R.useState(""),
    [source, setSource] = R.useState(null),
    [folder, setFolder] = R.useState(null),
    [tab, setTab] = R.useState("videos"),
    [shown, setShown] = R.useState(PAGE),
    [busy, setBusy] = R.useState(false),
    [status, setStatus] = R.useState(""),
    [error, setError] = R.useState(false),
    [version, setVersion] = R.useState(0);
  const timer = R.useRef(null),
    abort = R.useRef(null),
    screen = R.useRef(null);
  const clearTimer = () => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };
  R.useEffect(() => {
    document.title = "Player — NetXStream";
    return () => {
      clearTimer();
      abort.current?.abort();
    };
  }, []);
  function show(s, scroll) {
    clearTimer();
    setError(false);
    setSource(s);
    setVersion((x) => x + 1);
    setStatus(
      s.kind === "direct"
        ? "Loading video…"
        : "Player opened. If it stays blank, the provider may block embedding. Use Open in new tab.",
    );
    if (s.kind === "direct")
      timer.current = setTimeout(() => {
        setStatus(
          "Video is taking longer than expected. Check the URL or try another supported source.",
        );
      }, 15000);
    if (scroll)
      requestAnimationFrame(() =>
        screen.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
  }
  function playItem(item, scroll) {
    show(
      { kind: "embed", url: item.embed, provider: "MEGA", title: item.name, open: item.open, id: item.id },
      scroll,
    );
  }
  async function submit(e) {
    e.preventDefault();
    abort.current?.abort();
    let s;
    try {
      s = resolveVideoSource(url, "auto", location.origin);
    } catch (err) {
      setError(true);
      setStatus(err.message);
      return;
    }
    if (s.kind !== "folder") {
      setFolder(null);
      show(s, true);
      return;
    }
    const ctl = (abort.current = new AbortController());
    setBusy(true);
    setError(false);
    setStatus("Reading MEGA folder…");
    try {
      const data = await loadFolder(s.handle, s.key, ctl.signal);
      if (ctl.signal.aborted) return;
      const order = ["videos", "images", "audio", "files"].filter(
        (k) => data.sections[k].length,
      );
      setFolder(data);
      setTab(order[0] || "videos");
      setShown(PAGE);
      setSource(null);
      setStatus("");
      const focus = s.focus
        ? Object.values(data.sections).flat().find((x) => x.id === s.focus)
        : null;
      if (focus && focus.kind === "videos") playItem(focus, true);
    } catch (err) {
      if (ctl.signal.aborted) return;
      setError(true);
      setStatus(err.message);
    } finally {
      if (!ctl.signal.aborted) setBusy(false);
    }
  }
  function reset() {
    clearTimer();
    setSource(null);
    setStatus("");
    setError(false);
  }
  function fail() {
    clearTimer();
    setError(true);
    setStatus(
      "Video could not be played. Check that the link is accessible and the format/codec is supported by your browser.",
    );
  }
  const tabs = folder
    ? ["videos", "images", "audio", "files"].filter((k) => folder.sections[k].length)
    : [];
  const items = folder ? folder.sections[tab] || [] : [];
  const rows = [];
  let lastPath = null;
  items.slice(0, shown).forEach((it) => {
    if (it.path !== lastPath) {
      lastPath = it.path;
      if (it.path) rows.push(h("div", { className: "nx-pl-group", children: it.path }, "g" + it.id));
    }
    const body = [
      h(Ico, { kind: it.kind }, "i"),
      h("span", { className: "nx-pl-name", children: it.name }, "n"),
      h("span", { className: "nx-pl-size", children: formatSize(it.size) }, "s"),
    ];
    rows.push(
      it.kind === "videos" || it.kind === "audio"
        ? h(
            "button",
            {
              type: "button",
              className: "nx-pl-item",
              "aria-current": source?.id === it.id,
              onClick: () => playItem(it, true),
              children: body,
            },
            it.id,
          )
        : h(
            "a",
            {
              className: "nx-pl-item",
              href: it.open,
              target: "_blank",
              rel: "noopener noreferrer",
              children: body,
            },
            it.id,
          ),
    );
  });
  return hs("section", {
    className: "fx-wrap nx-player-page",
    children: [
      h("style", { children: css }),
      hs("div", {
        className: "nx-player-heading",
        children: [
          h("span", {
            className: "nx-player-eyebrow",
            children: "NETXSTREAM • MEDIA PLAYER",
          }),
          h("h1", { className: "font-display font-extrabold", children: "Player" }),
          h("p", {
            children: "Paste a video, MEGA file or MEGA folder link and play it right here.",
          }),
        ],
      }),
      hs("div", {
        className: "nx-player-layout",
        children: [
          source
            ? hs("div", {
                ref: screen,
                className: "nx-pl-card nx-pl-enter",
                style: { scrollMarginTop: "calc(var(--nav-h, 72px) + 12px)" },
                children: [
                  h("div", {
                    className: "nx-player-screen",
                    children:
                      source.kind === "direct"
                        ? h(
                            "video",
                            {
                              controls: true,
                              playsInline: true,
                              autoPlay: true,
                              preload: "auto",
                              src: source.url,
                              onLoadedMetadata: () => {
                                clearTimer();
                                setError(false);
                                setStatus("Video ready.");
                              },
                              onPlaying: () => {
                                clearTimer();
                                setError(false);
                                setStatus("");
                              },
                              onError: fail,
                            },
                            version,
                          )
                        : h(
                            "iframe",
                            {
                              src: source.url,
                              title: source.provider + " video player",
                              sandbox:
                                "allow-scripts allow-same-origin allow-presentation",
                              allow:
                                "autoplay; fullscreen; picture-in-picture; encrypted-media",
                              allowFullScreen: true,
                              referrerPolicy: "strict-origin-when-cross-origin",
                            },
                            version,
                          ),
                  }),
                  hs("div", {
                    className: "nx-pl-screen-meta",
                    children: [
                      h("span", {
                        className: "nx-pl-title",
                        children: source.title || source.provider,
                      }),
                      hs("div", {
                        className: "nx-pl-actions",
                        children: [
                          source.kind === "embed"
                            ? h("a", {
                                href: source.open || source.url,
                                target: "_blank",
                                rel: "noopener noreferrer",
                                children: "Open in new tab",
                              })
                            : null,
                          h("button", { type: "button", onClick: reset, children: "Close" }),
                        ],
                      }),
                    ],
                  }),
                ],
              })
            : null,
          hs("form", {
            className: "nx-pl-card nx-pl-form",
            onSubmit: submit,
            children: [
              h("label", { htmlFor: "nx-video-url", children: "Video URL" }),
              hs("div", {
                className: "nx-pl-row",
                children: [
                  h("input", {
                    id: "nx-video-url",
                    className: "nx-pl-input",
                    type: "text",
                    inputMode: "url",
                    autoComplete: "off",
                    spellCheck: false,
                    placeholder: "https://…",
                    value: url,
                    onChange: (e) => setUrl(e.target.value),
                    required: true,
                  }),
                  hs("button", {
                    type: "submit",
                    className: "nx-player-play",
                    disabled: busy,
                    children: [
                      h(PlayIcon, { className: "nx-player-small-icon" }),
                      busy ? "Loading…" : "Play",
                    ],
                  }),
                ],
              }),
              status
                ? h("p", {
                    className: error
                      ? "nx-pl-status nx-pl-error"
                      : "nx-pl-status",
                    role: error ? "alert" : "status",
                    children: status,
                  })
                : null,
              h("p", {
                className: "nx-pl-hint",
                children:
                  "Works with direct video links, YouTube, Vimeo, MEGA files and MEGA folders. Links are not saved.",
              }),
            ],
          }),
          busy
            ? h("div", {
                className: "nx-pl-card nx-pl-panel",
                "aria-hidden": "true",
                children: [0, 1, 2].map((i) => h("div", { className: "nx-pl-skel" }, i)),
              })
            : null,
          folder && !busy
            ? hs("div", {
                className: "nx-pl-card nx-pl-enter",
                children: [
                  hs("div", {
                    className: "nx-pl-browser-head",
                    children: [
                      h("h2", { className: "font-display font-extrabold", children: folder.name }),
                      h("p", {
                        children: tabs
                          .map((k) => folder.sections[k].length + " " + SECTION_LABELS[k].toLowerCase())
                          .join(" · "),
                      }),
                    ],
                  }),
                  h("div", {
                    className: "nx-pl-tabs",
                    role: "tablist",
                    children: tabs.map((k) =>
                      hs(
                        "button",
                        {
                          type: "button",
                          role: "tab",
                          "aria-selected": tab === k,
                          onClick: () => {
                            setTab(k);
                            setShown(PAGE);
                          },
                          children: [SECTION_LABELS[k], h("span", { children: folder.sections[k].length })],
                        },
                        k,
                      ),
                    ),
                  }),
                  hs(
                    "div",
                    {
                      className: "nx-pl-panel",
                      role: "tabpanel",
                      children: [
                        ...rows,
                        items.length > shown
                          ? h("button", {
                              type: "button",
                              className: "nx-pl-more",
                              onClick: () => setShown((n) => n + PAGE),
                              children: "Show more (" + (items.length - shown) + ")",
                            })
                          : null,
                        items.length ? null : h("div", { className: "nx-pl-empty", children: "Nothing here." }),
                      ],
                    },
                    tab,
                  ),
                ],
              })
            : null,
        ],
      }),
    ],
  });
}
