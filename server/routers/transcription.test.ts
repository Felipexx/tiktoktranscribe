import { describe, it, expect, vi, beforeEach } from "vitest";
import { isValidTikTokUrl, extractTikTokVideoId, normalizeTikTokUrl } from "../tiktok";
import { isValidLanguageCode, SUPPORTED_LANGUAGES } from "../transcription";

describe("TikTok URL Validation", () => {
  it("should validate correct TikTok URLs", () => {
    const validUrls = [
      "https://www.tiktok.com/@usuario/video/123456789",
      "https://vm.tiktok.com/123456789",
      "https://vt.tiktok.com/123456789",
      "www.tiktok.com/@usuario/video/123456789",
      "tiktok.com/@usuario/video/123456789",
    ];

    validUrls.forEach((url) => {
      expect(isValidTikTokUrl(url)).toBe(true);
    });
  });

  it("should reject invalid TikTok URLs", () => {
    const invalidUrls = [
      "https://www.youtube.com/watch?v=123",
      "https://www.instagram.com/p/123",
      "not a url",
      "",
    ];

    invalidUrls.forEach((url) => {
      expect(isValidTikTokUrl(url)).toBe(false);
    });
  });

  it("should extract video ID from TikTok URL", () => {
    const url = "https://www.tiktok.com/@usuario/video/123456789";
    const videoId = extractTikTokVideoId(url);
    expect(videoId).toBe("123456789");
  });

  it("should return null for invalid video ID extraction", () => {
    const url = "https://www.tiktok.com/@usuario";
    const videoId = extractTikTokVideoId(url);
    expect(videoId).toBeNull();
  });

  it("should normalize TikTok URLs", () => {
    const url = "www.tiktok.com/@usuario/video/123456789?param=value";
    const normalized = normalizeTikTokUrl(url);
    expect(normalized).toBe("https://www.tiktok.com/@usuario/video/123456789");
  });
});

describe("Language Support", () => {
  it("should validate supported language codes", () => {
    const supportedCodes = ["pt", "en", "es", "fr", "de"];
    supportedCodes.forEach((code) => {
      expect(isValidLanguageCode(code)).toBe(true);
    });
  });

  it("should reject unsupported language codes", () => {
    const unsupportedCodes = ["xx", "invalid", ""];
    unsupportedCodes.forEach((code) => {
      expect(isValidLanguageCode(code)).toBe(false);
    });
  });

  it("should have at least 20 supported languages", () => {
    const languageCount = Object.keys(SUPPORTED_LANGUAGES).length;
    expect(languageCount).toBeGreaterThanOrEqual(20);
  });

  it("should have Portuguese as default language", () => {
    expect(SUPPORTED_LANGUAGES["pt"]).toBe("Português");
  });

  it("should have English language", () => {
    expect(SUPPORTED_LANGUAGES["en"]).toBe("English");
  });
});
