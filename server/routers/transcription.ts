import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  createTranscription,
  getTranscriptionById,
  updateTranscriptionStatus,
  deleteTranscription,
} from "../db";
import { isValidTikTokUrl, extractTikTokVideoId, normalizeTikTokUrl } from "../tiktok";
import { isValidLanguageCode, SUPPORTED_LANGUAGES, transcribeFromTikTokUrl } from "../transcription";
import { transcribeAudio } from "../_core/voiceTranscription";
import { storagePut } from "../storage";
import { transcribeAudioBuffer } from "../transcription-direct";

export const transcriptionRouter = router({
  /**
   * Iniciar transcrição de um vídeo do TikTok
   */
  transcribe: protectedProcedure
    .input(
      z.object({
        tiktokUrl: z.string(),
        language: z.string().default("pt"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Validar URL do TikTok
        if (!isValidTikTokUrl(input.tiktokUrl)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "URL do TikTok inválida",
          });
        }

        // Validar idioma
        if (!isValidLanguageCode(input.language)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Idioma não suportado",
          });
        }

        // Extrair ID do vídeo
        const videoId = extractTikTokVideoId(input.tiktokUrl);
        if (!videoId) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Não foi possível extrair ID do vídeo do TikTok",
          });
        }

        // Normalizar URL
        const normalizedUrl = normalizeTikTokUrl(input.tiktokUrl);

        // Criar registro de transcrição pendente
        const result = await createTranscription({
          userId: ctx.user.id,
          tiktokUrl: normalizedUrl,
          tiktokVideoId: videoId,
          language: input.language,
          transcriptText: "",
          status: "pending",
        });

        const transcriptionId = result[0]?.insertId || 0;

        // Processar transcrição em background
        processTranscription(transcriptionId, normalizedUrl, input.language).catch((error) => {
          console.error("Background transcription error:", error);
        });

        return {
          id: transcriptionId,
          status: "pending",
          message: "Transcrição iniciada. Você será notificado quando estiver pronta.",
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao iniciar transcrição",
        });
      }
    }),

  /**
   * Obter transcrição por ID
   */
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      try {
        const result = await getTranscriptionById(input.id, ctx.user?.id || 0);
        if (!result) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Transcrição não encontrada",
          });
        }
        return result;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao buscar transcrição",
        });
      }
    }),

  /**
   * Deletar transcrição
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const transcription = await getTranscriptionById(input.id, ctx.user.id);
        if (!transcription) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Transcrição não encontrada",
          });
        }

        await deleteTranscription(input.id, ctx.user.id);
        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao deletar transcrição",
        });
      }
    }),

  /**
   * Fazer upload e transcrever arquivo de áudio/vídeo
   */
  uploadAndTranscribe: protectedProcedure
    .input(
      z.object({
        fileData: z.string(),
        fileName: z.string(),
        fileType: z.string(),
        language: z.string().default("pt"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Validar idioma
        if (!isValidLanguageCode(input.language)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Idioma não suportado",
          });
        }

        // Validar tipo de arquivo
        const supportedTypes = [
          "audio/mpeg",
          "audio/wav",
          "audio/mp4",
          "audio/webm",
          "audio/ogg",
          "video/mp4",
          "video/webm",
        ];

        if (!supportedTypes.includes(input.fileType)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Tipo de arquivo não suportado",
          });
        }

        // Validar tamanho (máximo 16MB)
        const maxSize = 16 * 1024 * 1024;
        const base64Size = Math.ceil((input.fileData.length * 3) / 4);
        if (base64Size > maxSize) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Arquivo muito grande. Máximo 16MB.",
          });
        }

        // Criar registro de transcrição pendente
        const result = await createTranscription({
          userId: ctx.user.id,
          tiktokUrl: "", // Não é URL do TikTok
          tiktokVideoId: "",
          language: input.language,
          transcriptText: "",
          status: "pending",
        });

        const transcriptionId = result[0]?.insertId || 0;

        // Processar upload e transcrição em background
        processFileTranscription(transcriptionId, input.fileData, input.fileType, input.language).catch((error) => {
          console.error("Background file transcription error:", error);
        });

        return {
          id: transcriptionId,
          status: "pending",
          message: "Upload iniciado. Transcrição será processada em breve.",
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao fazer upload do arquivo",
        });
      }
    }),

  /**
   * Obter historico de transcricoes do usuario
   */
  getHistory: protectedProcedure.query(async ({ ctx }) => {
    try {
      const { getTranscriptionsByUserId } = await import("../db");
      return await getTranscriptionsByUserId(ctx.user.id);
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Erro ao buscar historico",
      });
    }
  }),

  /**
   * Obter lista de idiomas suportados
   */
  getSupportedLanguages: publicProcedure.query(() => {
    return Object.entries(SUPPORTED_LANGUAGES).map(([code, name]) => ({
      code,
      name,
    }));
  }),
});

/**
 * Processar transcrição de URL do TikTok em background
 */
async function processTranscription(
  transcriptionId: number,
  tiktokUrl: string,
  language: string
): Promise<void> {
  try {
    // Atualizar status para processing
    await updateTranscriptionStatus(transcriptionId, "processing");

    // Transcrever URL do TikTok
    const result = await transcribeFromTikTokUrl(tiktokUrl, language);

    // Atualizar com sucesso
    await updateTranscriptionStatus(transcriptionId, "completed", {
      transcriptText: result.text,
    });
  } catch (error) {
    // Atualizar com erro
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error(`[Transcription] Erro ao transcrever: ${errorMessage}`);
    await updateTranscriptionStatus(transcriptionId, "failed", {
      errorMessage,
    });
  }
}

/**
 * Processar transcrição de arquivo em background
 */
async function processFileTranscription(
  transcriptionId: number,
  fileData: string,
  fileType: string,
  language: string
): Promise<void> {
  try {
    // Atualizar status para processing
    await updateTranscriptionStatus(transcriptionId, "processing");

    // Converter base64 para buffer
    const buffer = Buffer.from(fileData, "base64");

    // Transcrever arquivo diretamente usando buffer
    const result = await transcribeAudioBuffer(
      buffer,
      fileType,
      language,
      "Transcrever o áudio com precisão, mantendo pontuação e formatação."
    );

    // Type guard para resultado
    if ("error" in result) {
      throw new Error(`Whisper API error: ${result.error}`);
    }

    // Atualizar com sucesso
    await updateTranscriptionStatus(transcriptionId, "completed", {
      transcriptText: (result as any).text || "",
      duration: (result as any).duration,
    });
  } catch (error) {
    // Atualizar com erro
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error(`[Transcription] Erro ao transcrever: ${errorMessage}`);
    await updateTranscriptionStatus(transcriptionId, "failed", {
      errorMessage,
    });
  }
}
