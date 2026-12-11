// Configure additional trusted, authorized video embed origins here, if required.
// Use exact HTTPS origins, without a path or trailing slash.
export const approvedEmbedOrigins = ["https://hdplay4u.tv", "https://www.hdplay4u.tv"];
export const trustedSandbox = (url) => /^https:\/\/(www\.)?hdplay4u\.tv(\/|$)/i.test(url)
  ? "allow-scripts allow-same-origin allow-presentation allow-forms allow-pointer-lock allow-orientation-lock"
  : "allow-scripts allow-same-origin allow-presentation";
export function resolveVideoSource(value, mode = "auto", siteOrigin = "") {
  const raw = value.trim();
  if (!raw || raw.length > 8192) throw Error("Paste a valid video URL.");
  let u;
  try {
    u = new URL(raw);
  } catch {
    throw Error("Paste a complete HTTPS URL, not HTML embed code.");
  }
  if (
    u.protocol !== "https:" ||
    u.username ||
    u.password ||
    u.port ||
    !u.hostname.includes(".") ||
    /^\d|^\[|\.(local|internal|localhost)$/i.test(u.hostname)
  )
    throw Error("Use a public HTTPS video URL.");
  if (u.origin === siteOrigin)
    throw Error(
      "Use the original video file or provider URL, not this site’s page.",
    );
  const mega = /^(www\.)?mega\.(nz|io|co\.nz)$/i.test(u.hostname);
  if (mega) {
    if (!["auto", "mega", "embed"].includes(mode))
      throw Error("Select MEGA or Auto for a MEGA video.");
    const hash = u.hash.slice(1);
    // Folder links: /folder/ID#KEY, /folder/ID#KEY/file/NODE, legacy #F!ID!KEY
    let f = u.pathname.match(/^\/folder\/([A-Za-z0-9_-]{8})\/?$/);
    let fk = f && hash.match(/^([A-Za-z0-9_-]{22})(?:\/(?:folder|file)\/([A-Za-z0-9_-]{8}))?$/);
    if (!f) {
      const old = u.hash.match(/^#F!([A-Za-z0-9_-]{8})!([A-Za-z0-9_-]{22})(?:!([A-Za-z0-9_-]{8}))?$/);
      if (old) {
        f = [, old[1]];
        fk = [, old[2], old[3]];
      }
    }
    if (f) {
      if (!fk)
        throw Error("MEGA folder link needs its key (the part after #).");
      return {
        kind: "folder",
        handle: f[1],
        key: fk[1],
        focus: fk[2] || "",
        provider: "MEGA folder",
      };
    }
    let m = u.pathname.match(/^\/(file|embed)\/([A-Za-z0-9_-]{8})\/?$/);
    let key = hash;
    if (!m && /^#![A-Za-z0-9_-]{8}![A-Za-z0-9_-]{43}$/.test(u.hash)) {
      const [, id, k] = u.hash.slice(1).split("!");
      m = ["", "file", id];
      key = k;
    }
    if (!m || !/^[A-Za-z0-9_-]{43}$/.test(key))
      throw Error(
        "Use a public MEGA file link with its key, or a MEGA folder link.",
      );
    return {
      kind: "embed",
      url: `https://mega.nz/embed/${m[2]}#${key}`,
      provider: "MEGA",
    };
  }
  if (mode === "mega") throw Error("Enter a MEGA video link.");
  const direct = /\.(mp4|m4v|webm|ogv|ogg|mov|m3u8)$/i.test(u.pathname);
  if (mode === "direct" || (mode === "auto" && direct))
    return { kind: "direct", url: u.href, provider: "Direct video" };
  if (mode === "auto" || mode === "embed") {
    let yt = null;
    if (u.hostname === "youtu.be") yt = u.pathname.slice(1);
    if (
      [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "www.youtube-nocookie.com",
      ].includes(u.hostname)
    )
      yt = u.pathname.startsWith("/embed/")
        ? u.pathname.split("/")[2]
        : u.pathname === "/watch"
          ? u.searchParams.get("v")
          : null;
    if (yt && /^[A-Za-z0-9_-]{11}$/.test(yt))
      return {
        kind: "embed",
        url: `https://www.youtube-nocookie.com/embed/${yt}`,
        provider: "YouTube",
      };
    const vm = u.pathname.match(/^\/video\/(\d+)\/?$/);
    if (u.hostname === "player.vimeo.com" && vm)
      return { kind: "embed", url: u.href, provider: "Vimeo" };
    if (u.pathname !== "/" || approvedEmbedOrigins.includes(u.origin))
      return { kind: "embed", url: u.href, provider: "Approved embed" };
  }
  throw Error(
    "This link is not a supported direct video or approved embed. For a direct file without an extension, select Direct video.",
  );
}
