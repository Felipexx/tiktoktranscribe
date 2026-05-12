/**
 * Transcrever áudio diretamente usando buffer em vez de URL
 */
import { ENV } from "./_core/env";

export type TranscriptionError = {
  error: string;
  code: "FILE_TOO_LARGE" | "INVALID_FORMAT" | "TRANSCRIPTION_FAILED" | "SERVICE_ERROR";
  details?: string;
};

export type WhisperResponse = {
  task: "transcribe";
  language: string;
  duration: number;
  text: string;
  segments: Array<{
    id: number;
    seek: number;
    start: number;
    end: number;
    text: string;
    tokens: number[];
    temperature: number;
    avg_logprob: number;
    compression_ratio: number;
    no_speech_prob: number;
  }>;
};

/**
 * Transcrever buffer de áudio diretamente
 */
export async function transcribeAudioBuffer(
  buffer: Buffer,
  mimeType: string,
  language?: string,
  prompt?: string
): Promise<WhisperResponse | TranscriptionError> {
  try {
    // Validar configuração
    if (!ENV.forgeApiUrl) {
      return {
        error: "Voice transcription service is not configured",
        code: "SERVICE_ERROR",
        details: "BUILT_IN_FORGE_API_URL is not set"
      };
    }
    if (!ENV.forgeApiKey) {
      return {
        error: "Voice transcription service authentication is missing",
        code: "SERVICE_ERROR",
        details: "BUILT_IN_FORGE_API_KEY is not set"
      };
    }

    // Validar tamanho
    const sizeMB = buffer.length / (1024 * 1024);
    if (sizeMB > 16) {
      return {
        error: "Audio file exceeds maximum size limit",
        code: "FILE_TOO_LARGE",
        details: `File size is ${sizeMB.toFixed(2)}MB, maximum allowed is 16MB`
      };
    }

    // Criar FormData
    const formData = new FormData();
    
    // Converter buffer para Blob
    const filename = `audio.${getFileExtension(mimeType)}`;
    const audioBlob = new Blob([new Uint8Array(buffer)], { type: mimeType });
    formData.append("file", audioBlob, filename);
    
    formData.append("model", "whisper-1");
    formData.append("response_format", "verbose_json");
    
    // Adicionar prompt
    const finalPrompt = prompt || (
      language 
        ? `Transcribe the user's voice to text, the user's working language is ${getLanguageName(language)}`
        : "Transcribe the user's voice to text"
    );
    formData.append("prompt", finalPrompt);

    // Adicionar idioma se especificado
    if (language) {
      formData.append("language", language);
    }

    // Chamar API
    const baseUrl = ENV.forgeApiUrl.endsWith("/")
      ? ENV.forgeApiUrl
      : `${ENV.forgeApiUrl}/`;
    
    const fullUrl = new URL(
      "v1/audio/transcriptions",
      baseUrl
    ).toString();

    console.log(`[Transcription] Enviando para Whisper API: ${fullUrl}`);
    console.log(`[Transcription] Tamanho do arquivo: ${sizeMB.toFixed(2)}MB`);
    console.log(`[Transcription] MIME Type: ${mimeType}`);
    console.log(`[Transcription] Idioma: ${language || "auto-detect"}`);

    const response = await fetch(fullUrl, {
      method: "POST",
      headers: {
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "Accept-Encoding": "identity",
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error(`[Transcription] Erro da API: ${response.status} ${response.statusText}`);
      console.error(`[Transcription] Resposta: ${errorText}`);
      
      return {
        error: "Transcription service request failed",
        code: "TRANSCRIPTION_FAILED",
        details: `${response.status} ${response.statusText}${errorText ? `: ${errorText}` : ""}`
      };
    }

    // Parse resposta
    const whisperResponse = await response.json() as WhisperResponse;
    
    // Validar resposta
    if (!whisperResponse.text || typeof whisperResponse.text !== 'string') {
      return {
        error: "Invalid transcription response",
        code: "SERVICE_ERROR",
        details: "Transcription service returned an invalid response format"
      };
    }

    console.log(`[Transcription] Sucesso! Texto: ${whisperResponse.text.substring(0, 100)}...`);
    return whisperResponse;

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "An unexpected error occurred";
    console.error(`[Transcription] Erro ao transcrever: ${errorMsg}`);
    
    return {
      error: "Voice transcription failed",
      code: "SERVICE_ERROR",
      details: errorMsg
    };
  }
}

/**
 * Obter extensão de arquivo do MIME type
 */
function getFileExtension(mimeType: string): string {
  const mimeToExt: Record<string, string> = {
    'audio/webm': 'webm',
    'audio/mp3': 'mp3',
    'audio/mpeg': 'mp3',
    'audio/wav': 'wav',
    'audio/wave': 'wav',
    'audio/ogg': 'ogg',
    'audio/m4a': 'm4a',
    'audio/mp4': 'm4a',
    'video/mp4': 'mp4',
    'video/webm': 'webm',
  };
  
  return mimeToExt[mimeType] || 'audio';
}

/**
 * Obter nome completo do idioma do código ISO
 */
function getLanguageName(langCode: string): string {
  const langMap: Record<string, string> = {
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'it': 'Italian',
    'pt': 'Portuguese',
    'ru': 'Russian',
    'ja': 'Japanese',
    'ko': 'Korean',
    'zh': 'Chinese',
    'ar': 'Arabic',
    'hi': 'Hindi',
    'nl': 'Dutch',
    'pl': 'Polish',
    'tr': 'Turkish',
    'sv': 'Swedish',
    'da': 'Danish',
    'no': 'Norwegian',
    'fi': 'Finnish',
  };
  
  return langMap[langCode] || langCode;
}
