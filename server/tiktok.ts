/**
 * Validar se a URL é um link válido do TikTok
 */
export function isValidTikTokUrl(url: string): boolean {
  const tiktokRegex = /(?:https?:\/\/)?(?:www\.)?(?:tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com)(?:\/[a-zA-Z0-9@._-]+)?(?:\/video\/)?(\d+)/;
  return tiktokRegex.test(url);
}

/**
 * Extrair ID do vídeo do TikTok a partir da URL
 */
export function extractTikTokVideoId(url: string): string | null {
  const match = url.match(/video\/(\d+)/);
  return match ? match[1] : null;
}

/**
 * Normalizar URL do TikTok
 */
export function normalizeTikTokUrl(url: string): string {
  // Remover parâmetros de query
  const cleanUrl = url.split("?")[0];
  // Garantir que começa com https
  if (!cleanUrl.startsWith("http")) {
    return `https://${cleanUrl}`;
  }
  return cleanUrl;
}
