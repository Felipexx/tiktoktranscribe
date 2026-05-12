import axios from "axios";

interface TikTokVideoInfo {
  videoUrl: string;
  title: string;
  author: string;
  duration: number;
  downloadUrl: string;
}

/**
 * Extrai o ID do vídeo do TikTok a partir de diferentes formatos de URL
 */
export function extractTikTokVideoId(url: string): string | null {
  const patterns = [
    /(?:https?:\/\/)?(?:www\.)?tiktok\.com\/@[\w.-]+\/video\/(\d+)/,
    /(?:https?:\/\/)?(?:vm|vt)\.tiktok\.com\/(\w+)/,
    /(?:https?:\/\/)?(?:www\.)?tiktok\.com\/v\/(\d+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
}

/**
 * Valida se a URL é um link válido do TikTok
 */
export function isValidTikTokUrl(url: string): boolean {
  return /(?:https?:\/\/)?(?:www\.)?(?:tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com)/.test(
    url
  );
}

/**
 * Faz download de vídeo do TikTok usando API pública
 * Tenta múltiplos serviços em caso de falha
 */
export async function downloadTikTokVideo(
  videoUrl: string
): Promise<TikTokVideoInfo> {
  if (!isValidTikTokUrl(videoUrl)) {
    throw new Error("URL do TikTok inválida");
  }

  // Tenta primeiro com a API TikTok Downloader (tikwm.com)
  try {
    console.log("[TikTok Downloader] Tentando baixar com tikwm.com...");
    const result = await downloadWithTikwm(videoUrl);
    console.log("[TikTok Downloader] Sucesso com tikwm.com");
    return result;
  } catch (error) {
    console.log("[TikTok Downloader] Falha com tikwm.com:", error);
  }

  // Tenta com a API Douyin (alternativa)
  try {
    console.log("[TikTok Downloader] Tentando baixar com douyin-api...");
    const result = await downloadWithDouyinApi(videoUrl);
    console.log("[TikTok Downloader] Sucesso com douyin-api");
    return result;
  } catch (error) {
    console.log("[TikTok Downloader] Falha com douyin-api:", error);
  }

  // Tenta com a API SnapTik
  try {
    console.log("[TikTok Downloader] Tentando baixar com SnapTik...");
    const result = await downloadWithSnapTik(videoUrl);
    console.log("[TikTok Downloader] Sucesso com SnapTik");
    return result;
  } catch (error) {
    console.log("[TikTok Downloader] Falha com SnapTik:", error);
  }

  throw new Error(
    "Não foi possível fazer download do vídeo. Tente novamente mais tarde."
  );
}

/**
 * Usa a API tikwm.com para fazer download
 */
async function downloadWithTikwm(videoUrl: string): Promise<TikTokVideoInfo> {
  try {
    const response = await axios.get("https://www.tikwm.com/api/", {
      params: {
        url: videoUrl,
        hd: "1",
      },
      timeout: 10000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    const data = response.data;

    if (!data.data || !data.data.play) {
      throw new Error("Resposta inválida da API");
    }

    return {
      videoUrl,
      title: data.data.title || "TikTok Video",
      author: data.data.author?.unique_id || "Unknown",
      duration: data.data.duration || 0,
      downloadUrl: data.data.play,
    };
  } catch (error) {
    throw new Error(`Erro ao fazer download com tikwm: ${error}`);
  }
}

/**
 * Usa a API douyin-api para fazer download
 */
async function downloadWithDouyinApi(
  videoUrl: string
): Promise<TikTokVideoInfo> {
  try {
    const response = await axios.post(
      "https://api.douyin-api.com/v1/video/download",
      {
        url: videoUrl,
      },
      {
        timeout: 10000,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      }
    );

    const data = response.data;

    if (!data.data || !data.data.download_url) {
      throw new Error("Resposta inválida da API");
    }

    return {
      videoUrl,
      title: data.data.title || "TikTok Video",
      author: data.data.author || "Unknown",
      duration: data.data.duration || 0,
      downloadUrl: data.data.download_url,
    };
  } catch (error) {
    throw new Error(`Erro ao fazer download com douyin-api: ${error}`);
  }
}

/**
 * Usa a API SnapTik para fazer download
 */
async function downloadWithSnapTik(
  videoUrl: string
): Promise<TikTokVideoInfo> {
  try {
    const response = await axios.get("https://snaptik.app/api/download", {
      params: {
        url: videoUrl,
      },
      timeout: 10000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    const data = response.data;

    if (!data.result || !data.result.download) {
      throw new Error("Resposta inválida da API");
    }

    return {
      videoUrl,
      title: data.result.title || "TikTok Video",
      author: data.result.author || "Unknown",
      duration: data.result.duration || 0,
      downloadUrl: data.result.download,
    };
  } catch (error) {
    throw new Error(`Erro ao fazer download com SnapTik: ${error}`);
  }
}
