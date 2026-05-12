import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "../routers";

describe("Trending Videos Router", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    // Criar um caller sem contexto (simula chamada pública)
    caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });
  });

  describe("getTrendingVideos", () => {
    it("deve retornar um array de vídeos trending", async () => {
      const result = await caller.trending.getTrendingVideos({ limit: 5 });

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result.length).toBeLessThanOrEqual(5);
    });

    it("cada vídeo deve ter as propriedades obrigatórias", async () => {
      const result = await caller.trending.getTrendingVideos({ limit: 1 });

      expect(result.length).toBeGreaterThan(0);
      const video = result[0];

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

    it("vídeos devem estar ordenados por vendas (descendente)", async () => {
      const result = await caller.trending.getTrendingVideos({ limit: 10 });

      for (let i = 1; i < result.length; i++) {
        expect(result[i - 1].sales).toBeGreaterThanOrEqual(result[i].sales);
      }
    });

    it("deve respeitar o limite especificado", async () => {
      const limit = 7;
      const result = await caller.trending.getTrendingVideos({ limit });

      expect(result.length).toBeLessThanOrEqual(limit);
    });

    it("deve retornar dados reais da API quando disponível", async () => {
      const result = await caller.trending.getTrendingVideos({ limit: 20 });

      expect(result.length).toBeGreaterThan(0);
      // Agora retorna dados reais da API com IDs como 'real_1', 'real_2', etc
      expect(result[0].tiktokVideoId).toBeDefined();
      expect(typeof result[0].tiktokVideoId).toBe("string");
    });
  });

  describe("syncTrendingVideos", () => {
    it("deve sincronizar vídeos trending com sucesso", async () => {
      const result = await caller.trending.syncTrendingVideos();

      expect(result).toHaveProperty("success");
      expect(result.success).toBe(true);
      expect(result).toHaveProperty("count");
      expect(result.count).toBeGreaterThan(0);
      expect(Array.isArray(result.videos)).toBe(true);
    });

    it("vídeos sincronizados devem ter IDs", async () => {
      const result = await caller.trending.syncTrendingVideos();

      if (result.videos && result.videos.length > 0) {
        const video = result.videos[0];
        expect(video).toHaveProperty("id");
      }
    });
  });

  describe("getTrendingVideoById", () => {
    it("deve retornar null para ID inválido", async () => {
      const result = await caller.trending.getTrendingVideoById({ id: 99999 });

      expect(result).toBeNull();
    });
  });
});
