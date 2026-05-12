import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import {
  downloadTikTokVideo,
  isValidTikTokUrl,
} from "../_core/tiktokDownloader";

export const tiktokDownloadRouter = router({
  downloadVideo: publicProcedure
    .input(z.object({ url: z.string().url() }))
    .mutation(async ({ input }) => {
      try {
        if (!isValidTikTokUrl(input.url)) {
          throw new Error("URL do TikTok inválida");
        }

        console.log(
          "[TikTok Download] Iniciando download de:",
          input.url
        );

        const videoInfo = await downloadTikTokVideo(input.url);

        console.log("[TikTok Download] Download concluído com sucesso");

        return {
          success: true,
          data: videoInfo,
        };
      } catch (error) {
        console.error("[TikTok Download] Erro:", error);
        throw new Error(
          error instanceof Error
            ? error.message
            : "Erro ao fazer download do vídeo"
        );
      }
    }),
});
