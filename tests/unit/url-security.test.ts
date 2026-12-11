import { describe, expect, it } from "vitest";
import {
  sanitizeExternalUrl,
  sanitizeInternalPath,
  toSafeYouTubeEmbedUrl,
} from "@/lib/security/url";

describe("URL security helpers", () => {
  it("accepts valid HTTPS URLs and rejects unsafe schemes", () => {
    expect(sanitizeExternalUrl("https://os7.in")).toBe("https://os7.in/");
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeExternalUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(sanitizeExternalUrl("vbscript:msgbox(1)")).toBeNull();
    expect(sanitizeExternalUrl("http://insecure.example.com")).toBeNull();
    expect(sanitizeExternalUrl("")).toBeNull();
  });

  it("prevents open redirects on internal paths", () => {
    expect(sanitizeInternalPath("/technologies/sql")).toBe("/technologies/sql");
    expect(sanitizeInternalPath("//evil.example")).toBeNull();
    expect(sanitizeInternalPath("/\\evil.example")).toBeNull();
    expect(sanitizeInternalPath("https://evil.example")).toBeNull();
  });

  it("normalizes valid YouTube links to youtube-nocookie embeds", () => {
    expect(toSafeYouTubeEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(toSafeYouTubeEmbedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(toSafeYouTubeEmbedUrl("https://evil.example/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(toSafeYouTubeEmbedUrl("javascript:alert(1)")).toBeNull();
  });
});
