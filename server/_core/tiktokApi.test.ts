import { describe, it, expect, beforeEach } from "vitest";
import {
  fetchTrendingVideosFromAPI,
  syncTrendingVideosFromAPI,
  getCacheInfo,
  clearCache,
} from "./tiktokApi";

describe("TikTok API Service", () => {
  beforeEach(() => {
    clearCache();
  });

  describe("fetchTrendingVideosFromAPI", () => {
    it("deve retornar um array de vídeos", async () => {
      const videos = await fetchTrendingVideosFromAPI();

      expect(Array.isArray(videos)).toBe(true);
      expect(videos.length).toBeGreaterThan(0);
    });

    it("cada vídeo deve ter as propriedades obrigatórias", async () => {
      const videos = await fetchTrendingVideosFromAPI();

      expect(videos.length).toBeGreaterThan(0);
      const video = videos[0];

      expect(video).toHaveProperty("tiktokVideoId");
      expect(video).toHaveProperty("title");
      expect(video).toHaveProperty("videoUrl");
      expect(video).toHaveProperty("authorName");
      expect(video).toHaveProperty("authorHandle");
      expect(video).toHaveProperty("sales");
      expect(video).toHaveProperty("views");
      expect(video).toHaveProperty("likes");
      expect(video).toHaveProperty("comments");
      expect(video).toHaveProperty("shares");
    });

    it("vídeos devem ter valores numéricos válidos", async () => {
      const videos = await fetchTrendingVideosFromAPI();

      expect(videos.length).toBeGreaterThan(0);
      const video = videos[0];

      expect(typeof video.sales).toBe("number");
      expect(typeof video.views).toBe("number");
      expect(typeof video.likes).toBe("number");
      expect(typeof video.comments).toBe("number");
      expect(typeof video.shares).toBe("number");

      expect(video.sales).toBeGreaterThanOrEqual(0);
      expect(video.views).toBeGreaterThanOrEqual(0);
      expect(video.likes).toBeGreaterThanOrEqual(0);
    });

    it("deve fazer cache dos dados", async () => {
      // Primeira chamada
      const videos1 = await fetchTrendingVideosFromAPI();
      const cacheInfo1 = getCacheInfo();

      expect(cacheInfo1.isCached).toBe(true);
      expect(cacheInfo1.size).toBe(videos1.length);

      // Segunda chamada (deve usar cache)
      const videos2 = await fetchTrendingVideosFromAPI();
      const cacheInfo2 = getCacheInfo();

      expect(videos1).toEqual(videos2);
      expect(cacheInfo2.age).toBeLessThan(cacheInfo1.age! + 1000); // Mesmo cache
    });

    it("dados em cache devem ter informações de idade", async () => {
      await fetchTrendingVideosFromAPI();
      const cacheInfo = getCacheInfo();

      expect(cacheInfo.isCached).toBe(true);
      expect(cacheInfo.age).toBeGreaterThanOrEqual(0);
      expect(cacheInfo.age).toBeLessThan(5000); // Menos de 5 segundos
    });
  });

  describe("getCacheInfo", () => {
    it("deve retornar isCached false quando não há cache", () => {
      const info = getCacheInfo();

      expect(info.isCached).toBe(false);
      expect(info.age).toBeNull();
      expect(info.size).toBe(0);
    });

    it("deve retornar informações corretas após fetch", async () => {
      const videos = await fetchTrendingVideosFromAPI();
      const info = getCacheInfo();

      expect(info.isCached).toBe(true);
      expect(info.size).toBe(videos.length);
      expect(info.age).toBeGreaterThanOrEqual(0);
    });
  });

  describe("clearCache", () => {
    it("deve limpar o cache", async () => {
      // Fazer fetch para popular cache
      await fetchTrendingVideosFromAPI();
      let info = getCacheInfo();
      expect(info.isCached).toBe(true);

      // Limpar cache
      clearCache();
      info = getCacheInfo();
      expect(info.isCached).toBe(false);
    });
  });

  describe("syncTrendingVideosFromAPI", () => {
    it("deve sincronizar vídeos com sucesso", async () => {
      const mockUpsert = async (data: any) => ({ ...data, id: 1 });

      const result = await syncTrendingVideosFromAPI(mockUpsert);

      expect(result).toHaveProperty("success");
      expect(result.success).toBe(true);
      expect(result).toHaveProperty("count");
      expect(result.count).toBeGreaterThan(0);
      expect(Array.isArray(result.videos)).toBe(true);
    });

    it("vídeos sincronizados devem ter IDs", async () => {
      const mockUpsert = async (data: any) => ({ ...data, id: Math.random() });

      const result = await syncTrendingVideosFromAPI(mockUpsert);

      if (result.videos && result.videos.length > 0) {
        const video = result.videos[0];
        expect(video).toHaveProperty("id");
      }
    });
  });
});
