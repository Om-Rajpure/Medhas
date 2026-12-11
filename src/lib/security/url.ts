const ALLOWED_EXTERNAL_PROTOCOLS = new Set(["https:"]);

/**
 * Validates and normalizes an external URL so unsafe protocols such as
 * `javascript:`, `data:`, or `vbscript:` are never rendered into links or embeds.
 */
export function sanitizeExternalUrl(rawUrl: string | undefined | null): string | null {
  if (!rawUrl || typeof rawUrl !== "string") {
    return null;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates an internal navigation path to prevent open-redirect attacks
 * via protocol-relative URLs (`//evil.com`) or external URLs.
 */
export function sanitizeInternalPath(rawPath: string | undefined | null): string | null {
  if (!rawPath || typeof rawPath !== "string") {
    return null;
  }

  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return null;
  }

  return trimmed;
}

/**
 * Converts an HTTPS YouTube watch/short URL into a privacy-enhanced
 * youtube-nocookie.com embed URL, or returns null if invalid.
 */
export function toSafeYouTubeEmbedUrl(rawUrl: string | undefined | null): string | null {
  const safeUrl = sanitizeExternalUrl(rawUrl);
  if (!safeUrl) {
    return null;
  }

  try {
    const parsed = new URL(safeUrl);
    const host = parsed.hostname.toLowerCase();
    let videoId: string | null = null;

    if (host === "youtu.be") {
      videoId = parsed.pathname.replace(/^\/+/, "").split("/")[0] ?? null;
    } else if (
      host === "www.youtube.com" ||
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "www.youtube-nocookie.com"
    ) {
      if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v");
      } else if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.slice("/embed/".length).split("/")[0] ?? null;
      } else if (parsed.pathname.startsWith("/shorts/")) {
        videoId = parsed.pathname.slice("/shorts/".length).split("/")[0] ?? null;
      }
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return null;
    }

    return `https://www.youtube-nocookie.com/embed/${videoId}`;
  } catch {
    return null;
  }
}
