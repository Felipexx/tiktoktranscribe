import { transcribeAudio } from "./_core/voiceTranscription";

/**
 * Mapeamento de códigos de idioma para nomes legíveis
 */
export const SUPPORTED_LANGUAGES: Record<string, string> = {
  pt: "Português",
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  it: "Italiano",
  ja: "日本語",
  zh: "中文",
  ru: "Русский",
  ar: "العربية",
  hi: "हिन्दी",
  ko: "한국어",
  nl: "Nederlands",
  pl: "Polski",
  tr: "Türkçe",
  vi: "Tiếng Việt",
  th: "ไทย",
  id: "Bahasa Indonesia",
  uk: "Українська",
  el: "Ελληνικά",
  sv: "Svenska",
  da: "Dansk",
  fi: "Suomi",
  no: "Norsk",
  cs: "Čeština",
  hu: "Magyar",
  ro: "Română",
  he: "עברית",
  fa: "فارسی",
};

const SUPPORTED_AUDIO_FORMATS = [
  "flac",
  "m4a",
  "mp3",
  "mp4",
  "mpeg",
  "mpga",
  "oga",
  "ogg",
  "wav",
  "webm",
];

const AUDIO_MIME_TYPES = [
  "audio/mpeg",
  "audio/mp4",
  "audio/wav",
  "audio/webm",
  "audio/ogg",
  "audio/flac",
  "audio/m4a",
  "audio/x-m4a",
  "video/mp4",
  "video/webm",
];

/**
 * Extrair ID do vídeo do TikTok
 */
function extractVideoId(tiktokUrl: string): string | null {
  const patterns = [
    /video\/(\d+)/,
    /v\/(\d+)/,
    /(?:vm|vt)\.tiktok\.com\/(\w+)/,
  ];

  for (const pattern of patterns) {
    const match = tiktokUrl.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
}

/**
 * Verificar se o Content-Type é de áudio
 */
function isAudioContentType(contentType: string): boolean {
  if (!contentType) return false;
  const type = contentType.toLowerCase().split(";")[0];
  return AUDIO_MIME_TYPES.some((mime) => type.includes(mime));
}

/**
 * Validar se a URL de áudio é acessível e é um arquivo de áudio válido
 */
async function validateAudioUrl(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: "HEAD",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!response.ok) return false;

    const contentType = response.headers.get("content-type") || "";
    const contentLength = response.headers.get("content-length");

    // Verificar se é áudio
    if (!isAudioContentType(contentType)) {
      console.log(
        `[Transcription] Content-Type inválido: ${contentType}`
      );
      return false;
    }

    // Verificar tamanho (mínimo 1KB, máximo 16MB)
    if (contentLength) {
      const sizeBytes = parseInt(contentLength, 10);
      if (sizeBytes < 1024 || sizeBytes > 16 * 1024 * 1024) {
        console.log(
          `[Transcription] Tamanho inválido: ${(sizeBytes / 1024 / 1024).toFixed(2)}MB`
        );
        return false;
      }
    }

    return true;
  } catch (error) {
    console.log(`[Transcription] Erro ao validar URL: ${error}`);
    return false;
  }
}

/**
 * Tentar extrair áudio usando múltiplos provedores com retry
 */
async function extractAudioUrlFromTikTok(tiktokUrl: string): Promise<string> {
  const videoId = extractVideoId(tiktokUrl);
  if (!videoId) {
    throw new Error("Não foi possível extrair o ID do vídeo do TikTok");
  }

  const providers = [
    // Provider 1: RapidAPI TikTok Downloader
    async () => {
      try {
        const response = await fetch(
          "https://tiktok-downloader-api.p.rapidapi.com/download",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-RapidAPI-Key": process.env.RAPIDAPI_KEY || "",
              "X-RapidAPI-Host": "tiktok-downloader-api.p.rapidapi.com",
            },
            body: JSON.stringify({ url: tiktokUrl }),
          }
        );

        if (!response.ok) throw new Error("API falhou");

        const data = (await response.json()) as any;

        const urls = [
          data?.result?.download_url,
          data?.result?.music?.url,
          data?.download_url,
          data?.music?.url,
          data?.data?.download_url,
          data?.data?.music?.url,
        ].filter(Boolean);

        for (const url of urls) {
          if (await validateAudioUrl(url)) {
            return url;
          }
        }

        throw new Error("Nenhuma URL válida retornada");
      } catch (error) {
        throw new Error(`Provider 1 (RapidAPI) falhou: ${error}`);
      }
    },

    // Provider 2: Usar URL do TikTok com headers customizados
    async () => {
      try {
        const response = await fetch(tiktokUrl, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
            "Accept-Language": "en-US,en;q=0.9",
            "Accept-Encoding": "gzip, deflate, br",
            "Accept":
              "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
            "Referer": "https://www.tiktok.com/",
            "Cookie": "tt_webid_v2=123456789",
          },
        });

        if (!response.ok) throw new Error("Acesso direto falhou");

        const html = await response.text();

        // Procurar por URLs de vídeo/áudio no HTML
        const patterns = [
          /"downloadAddr":"([^"]+)"/g,
          /"playAddr":"([^"]+)"/g,
          /"videoUrl":"([^"]+)"/g,
          /"musicUrl":"([^"]+)"/g,
          /src="([^"]*(?:tiktok|douyin)[^"]*\.(?:mp4|m4a|mp3)[^"]*)"/g,
        ];

        const urls: string[] = [];
        for (const pattern of patterns) {
          let match;
          while ((match = pattern.exec(html)) !== null) {
            const url = decodeURIComponent(match[1]!);
            if (url && url.length > 10) {
              urls.push(url);
            }
          }
        }

        // Validar URLs e retornar a primeira que funcionar
        for (const url of urls) {
          if (await validateAudioUrl(url)) {
            return url;
          }
        }

        throw new Error("Nenhuma URL de áudio válida encontrada no HTML");
      } catch (error) {
        throw new Error(`Provider 2 (HTML Parse) falhou: ${error}`);
      }
    },

    // Provider 3: Usar serviço de proxy com retry
    async () => {
      try {
        const proxyUrls = [
          `https://api.tiktok.com/v1/video?id=${videoId}`,
          `https://www.tiktok.com/api/v1/feed?video_id=${videoId}`,
          `https://api.douyin.wtf/api/hybrid?url=${encodeURIComponent(tiktokUrl)}`,
        ];

        for (const proxyUrl of proxyUrls) {
          try {
            const response = await fetch(proxyUrl, {
              headers: {
                "User-Agent":
                  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
              },
            });

            if (!response.ok) continue;

            const data = (await response.json()) as any;

            const urls = [
              data?.result?.download_url,
              data?.result?.music?.url,
              data?.data?.music?.playUrl,
              data?.data?.video?.downloadAddr,
              data?.data?.video?.playAddr,
              data?.itemList?.[0]?.video?.downloadAddr,
              data?.itemList?.[0]?.video?.playAddr,
              data?.itemList?.[0]?.music?.playUrl,
            ].filter(Boolean);

            for (const url of urls) {
              if (await validateAudioUrl(url)) {
                return url;
              }
            }
          } catch {
            continue;
          }
        }

        throw new Error("Nenhuma URL encontrada em provedores de proxy");
      } catch (error) {
        throw new Error(`Provider 3 (Proxy) falhou: ${error}`);
      }
    },

    // Provider 4: Fallback - Retornar URL do TikTok como último recurso
    async () => {
      try {
        // Tentar com diferentes formatos de URL
        const urlVariants = [
          tiktokUrl,
          tiktokUrl.replace(/\?.*$/, ""), // Remover query params
          `https://www.tiktok.com/video/${videoId}`,
        ];

        for (const url of urlVariants) {
          if (await validateAudioUrl(url)) {
            return url;
          }
        }

        throw new Error("URL do TikTok não é acessível");
      } catch (error) {
        throw new Error(`Provider 4 (Fallback) falhou: ${error}`);
      }
    },
  ];

  let lastError: Error | null = null;

  for (let i = 0; i < providers.length; i++) {
    try {
      console.log(
        `[Transcription] Tentando Provider ${i + 1} para extrair áudio...`
      );
      const audioUrl = await providers[i]!();
      console.log(
        `[Transcription] Provider ${i + 1} sucesso! URL: ${audioUrl.substring(0, 50)}...`
      );
      return audioUrl;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.warn(
        `[Transcription] Provider ${i + 1} falhou: ${lastError.message}`
      );
    }
  }

  throw new Error(
    `Todos os provedores falharam. Último erro: ${lastError?.message || "Desconhecido"}. Nota: As APIs de extração de TikTok estão frequentemente bloqueadas. Tente novamente em alguns minutos ou use um link diferente.`
  );
}

/**
 * Transcrever áudio de URL do TikTok usando Whisper API com retry
 */
export async function transcribeFromTikTokUrl(
  tiktokUrl: string,
  language: string = "pt"
): Promise<{
  text: string;
  language: string;
  duration?: number;
}> {
  const maxRetries = 3;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(
        `[Transcription] Tentativa ${attempt}/${maxRetries} - Iniciando extração de áudio do TikTok: ${tiktokUrl}`
      );

      // Passo 1: Extrair URL de áudio do TikTok
      const audioUrl = await extractAudioUrlFromTikTok(tiktokUrl);
      console.log(
        `[Transcription] URL de áudio extraída: ${audioUrl.substring(0, 50)}...`
      );

      // Passo 2: Validar URL antes de enviar
      const isValid = await validateAudioUrl(audioUrl);
      if (!isValid) {
        throw new Error(
          "URL de áudio extraída não é acessível ou não é um arquivo de áudio válido"
        );
      }

      // Passo 3: Chamar Whisper API com a URL de áudio
      console.log(
        `[Transcription] Enviando para Whisper API com idioma: ${language}`
      );
      const result = await transcribeAudio({
        audioUrl: audioUrl,
        language: language,
        prompt:
          "Transcrever o áudio com precisão, mantendo pontuação e formatação.",
      });

      // Type guard para resultado
      if ("error" in result) {
        console.error(`[Transcription] Erro do Whisper: ${result.error}`);
        throw new Error(`Whisper API error: ${result.error}. ${result.details || ""}`);
      }

      console.log(`[Transcription] Transcrição concluída com sucesso`);
      return {
        text: (result as any).text || "",
        language: (result as any).language || language,
        duration: (result as any).duration,
      };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(
        `[Transcription] Tentativa ${attempt} falhou: ${lastError.message}`
      );

      if (attempt < maxRetries) {
        // Aguardar antes de tentar novamente (backoff exponencial)
        const delayMs = Math.pow(2, attempt - 1) * 1000;
        console.log(
          `[Transcription] Aguardando ${delayMs}ms antes da próxima tentativa...`
        );
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw new Error(
    `Transcription failed after ${maxRetries} attempts: ${lastError?.message || "Desconhecido"}`
  );
}

/**
 * Validar código de idioma
 */
export function isValidLanguageCode(code: string): boolean {
  return code in SUPPORTED_LANGUAGES;
}

/**
 * Obter nome legível do idioma
 */
export function getLanguageName(code: string): string {
  return SUPPORTED_LANGUAGES[code] || code;
}
