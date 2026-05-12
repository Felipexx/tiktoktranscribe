import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { getTrendingVideos, upsertTrendingVideo } from "../db";
import { fetchTrendingVideosFromAPI, syncTrendingVideosFromAPI, getCacheInfo } from "../_core/tiktokApi";

// Mock data generator para trending videos (fallback)
const generateMockTrendingVideos = () => {
  const products = [
    { name: "Fone Bluetooth", price: "R$ 89,90" },
    { name: "Carregador Rápido", price: "R$ 45,00" },
    { name: "Capa de Celular", price: "R$ 25,00" },
    { name: "Película de Vidro", price: "R$ 15,00" },
    { name: "Power Bank", price: "R$ 79,90" },
  ];

  const hashtags = ["#TikTokShop", "#Trending", "#Promoção", "#Viral", "#Compre"];
  const music = [
    { title: "Summer Vibes", artist: "DJ Cool" },
    { title: "Trending Now", artist: "Pop Stars" },
    { title: "Dance Floor", artist: "Electronic Beats" },
  ];

  return Array.from({ length: 15 }, (_, i) => {
    const product = products[i % products.length];
    const musicTrack = music[i % music.length];
    const videoId = `video_${i + 1}`;

    return {
      tiktokVideoId: videoId,
      title: `Produto em Alta #${i + 1} - ${product.name}`,
      description: `Confira este produto em alta no TikTok Shop! ${product.name} está em tendência com muitas vendas.`,
      videoUrl: `https://www.tiktok.com/@user${i}/video/${videoId}`,
      thumbnailUrl: `https://via.placeholder.com/300x400?text=Video+${i + 1}`,
      authorName: `Creator ${i + 1}`,
      authorHandle: `@creator${i}`,
      authorAvatar: `https://via.placeholder.com/50?text=Creator${i}`,
      sales: Math.floor(Math.random() * 5000) + 100,
      views: Math.floor(Math.random() * 500000) + 10000,
      likes: Math.floor(Math.random() * 100000) + 1000,
      comments: Math.floor(Math.random() * 10000) + 100,
      shares: Math.floor(Math.random() * 5000) + 50,
      duration: Math.floor(Math.random() * 45) + 15,
      musicTitle: musicTrack.title,
      musicArtist: musicTrack.artist,
      hashtags: JSON.stringify(hashtags.slice(0, 3)),
      productName: product.name,
      productPrice: product.price,
      productImage: `https://via.placeholder.com/100?text=${product.name}`,
      rank: i + 1,
    };
  });
};

export const trendingRouter = router({
  getTrendingVideos: publicProcedure
    .input(z.object({ limit: z.number().default(20) }).optional())
    .query(async ({ input }) => {
      try {
        const limit = input?.limit || 20;

        // Tentar buscar dados reais da API pública
        let videos = await fetchTrendingVideosFromAPI();

        // Se conseguir dados reais, salvar no banco
        if (videos.length > 0) {
          for (const video of videos.slice(0, 10)) {
            try {
              await upsertTrendingVideo(video);
            } catch (err) {
              console.warn("[Trending] Failed to save API video:", err);
            }
          }
          return videos.slice(0, limit);
        }

        // Fallback: buscar do banco de dados
        const dbVideos = await getTrendingVideos(limit);
        if (dbVideos.length > 0) {
          return dbVideos;
        }

        // Último fallback: retornar mock data
        const mockVideos = generateMockTrendingVideos();
        for (const video of mockVideos.slice(0, 5)) {
          try {
            await upsertTrendingVideo(video);
          } catch (err) {
            console.warn("[Trending] Failed to save mock video:", err);
          }
        }
        return mockVideos.slice(0, limit);
      } catch (error) {
        console.error("[Trending] Error fetching videos:", error);
        // Retorna mock data em caso de erro
        return generateMockTrendingVideos().slice(0, input?.limit || 20);
      }
    }),

  getTrendingVideoById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      try {
        const video = await getTrendingVideos(100).then(videos =>
          videos.find(v => v.id === input.id)
        );
        return video || null;
      } catch (error) {
        console.error("[Trending] Error fetching video:", error);
        return null;
      }
    }),

  // Procedure para sincronizar trending videos com API pública
  syncTrendingVideos: publicProcedure.mutation(async () => {
    try {
      // Tentar sincronizar com API pública
      return await syncTrendingVideosFromAPI(upsertTrendingVideo);
    } catch (error) {
      console.error("[Trending] Sync error:", error);
      throw error;
    }
  }),

  // Procedure para obter informações do cache
  getCacheInfo: publicProcedure.query(() => {
    return getCacheInfo();
  }),
});
