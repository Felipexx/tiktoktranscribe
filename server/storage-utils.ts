import { storagePut, storageGet } from "./storage";
import * as fs from "fs";
import { nanoid } from "nanoid";

/**
 * Upload de arquivo de áudio para S3
 */
export async function uploadAudioToS3(
  audioPath: string,
  userId: number,
  videoId: string
): Promise<{ url: string; key: string }> {
  try {
    // Ler arquivo de áudio
    const audioBuffer = fs.readFileSync(audioPath);

    // Gerar chave única para o arquivo
    const fileKey = `transcriptions/${userId}/audio/${videoId}-${nanoid()}.mp3`;

    // Upload para S3
    const result = await storagePut(fileKey, audioBuffer, "audio/mpeg");

    return {
      url: result.url,
      key: result.key,
    };
  } catch (error) {
    throw new Error(`Failed to upload audio to S3: ${error}`);
  }
}

/**
 * Obter URL presigned para download do áudio
 */
export async function getAudioPresignedUrl(
  audioKey: string
): Promise<string> {
  try {
    const result = await storageGet(audioKey);
    return result.url;
  } catch (error) {
    throw new Error(`Failed to get presigned URL: ${error}`);
  }
}

/**
 * Deletar arquivo de áudio do S3 (opcional para limpeza)
 */
export async function deleteAudioFromS3(audioKey: string): Promise<void> {
  try {
    // Nota: A função de delete não está disponível no helper padrão
    // Você pode implementar isso usando AWS SDK diretamente se necessário
    console.log(`Audio file ${audioKey} marked for cleanup`);
  } catch (error) {
    console.error(`Failed to delete audio from S3: ${error}`);
  }
}
