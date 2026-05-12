import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Download, Copy, Zap, Eye, Heart, MessageCircle, Share2 } from "lucide-react";
import { toast } from "sonner";

interface TrendingVideo {
  id?: number;
  tiktokVideoId: string;
  title: string;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  authorName: string;
  authorHandle: string;
  authorAvatar: string | null;
  sales: number;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  duration: number | null;
  musicTitle: string | null;
  musicArtist: string | null;
  productName: string | null;
  productPrice: string | null;
  productImage: string | null;
  rank: number | null;
}

export default function TrendingVideos() {
  const [selectedVideo, setSelectedVideo] = useState<TrendingVideo | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const { data: videos, isLoading } = trpc.trending.getTrendingVideos.useQuery({
    limit: 20,
  });

  const handleTranscribe = async (video: TrendingVideo) => {
    setIsTranscribing(true);
    try {
      // Aqui você integraria com a API de transcrição
      toast.success("Transcrição iniciada! Verifique em Histórico.");
      setIsTranscribing(false);
    } catch (error) {
      toast.error("Erro ao iniciar transcrição");
      setIsTranscribing(false);
    }
  };

  const handleDownload = async (video: TrendingVideo) => {
    try {
      // Simular download (em produção, seria feito via backend)
      toast.success(`Download iniciado: ${video.title}`);
    } catch (error) {
      toast.error("Erro ao baixar vídeo");
    }
  };

  const handleCopyLink = (video: TrendingVideo) => {
    navigator.clipboard.writeText(video.videoUrl);
    toast.success("Link copiado para a área de transferência!");
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-blue-700 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-blue-700 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Trending Videos</h1>
          <p className="text-white/80">Vídeos mais vendidos do TikTok Shop nos últimos 7 dias</p>
        </div>

        {/* Grid de Vídeos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {videos?.map((video) => (
            <Card
              key={video.tiktokVideoId}
              className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
              onClick={() => setSelectedVideo(video)}
            >
              {/* Thumbnail */}
              <div className="relative overflow-hidden bg-gray-900 aspect-video">
                <img
                  src={video.thumbnailUrl || ""}
                  alt={video.title || ""}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                {/* Rank Badge */}
                <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-full text-sm font-bold">
                  #{video.rank}
                </div>

                {/* Duration */}
                {video.duration && (
                  <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs font-semibold">
                    {Math.floor(video.duration / 60)}:{String(video.duration % 60).padStart(2, "0")}
                  </div>
                )}

                {/* Overlay com botões */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    size="sm"
                    className="bg-blue-500 hover:bg-blue-600"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTranscribe(video);
                    }}
                    disabled={isTranscribing}
                  >
                    {isTranscribing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Zap className="w-4 h-4" />
                    )}
                    Transcrever
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(video);
                    }}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyLink(video);
                    }}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Conteúdo */}
              <div className="p-3 bg-white">
                {/* Autor */}
                <div className="flex items-center gap-2 mb-2">
                  <img
                    src={video.authorAvatar || ""}
                    alt={video.authorName || ""}
                    className="w-8 h-8 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{video.authorName}</p>
                    <p className="text-xs text-gray-500">{video.authorHandle}</p>
                  </div>
                </div>

                {/* Título */}
                <h3 className="text-sm font-bold text-gray-900 line-clamp-2 mb-2">{video.title}</h3>

                {/* Produto */}
                <div className="flex items-center gap-2 mb-3 p-2 bg-blue-50 rounded">
                  <img
                    src={video.productImage || ""}
                    alt={video.productName || ""}
                    className="w-8 h-8 rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-900 truncate">{video.productName}</p>
                    <p className="text-xs text-blue-600 font-bold">{video.productPrice}</p>
                  </div>
                </div>

                {/* Estatísticas */}
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="flex flex-col items-center gap-1">
                    <Eye className="w-4 h-4 text-gray-500" />
                    <span className="font-semibold text-gray-900">{formatNumber(video.views)}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <Heart className="w-4 h-4 text-red-500" />
                    <span className="font-semibold text-gray-900">{formatNumber(video.likes)}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <MessageCircle className="w-4 h-4 text-gray-500" />
                    <span className="font-semibold text-gray-900">{formatNumber(video.comments)}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <Share2 className="w-4 h-4 text-gray-500" />
                    <span className="font-semibold text-gray-900">{formatNumber(video.shares)}</span>
                  </div>
                </div>

                {/* Vendas */}
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-600">
                    <span className="font-bold text-blue-600">{formatNumber(video.sales)}</span> vendas
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Modal de Detalhes */}
        {selectedVideo && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedVideo(null)}
          >
            <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-2xl font-bold text-gray-900">{selectedVideo.title}</h2>
                  <button
                    onClick={() => setSelectedVideo(null)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>

                {/* Imagem do produto */}
                <img
                  src={selectedVideo.thumbnailUrl || ""}
                  alt={selectedVideo.title || ""}
                  className="w-full rounded-lg mb-4"
                />

                {/* Detalhes do Produto */}
                <div className="bg-blue-50 p-4 rounded-lg mb-4">
                  <h3 className="font-bold text-gray-900 mb-2">{selectedVideo.productName}</h3>
                  <p className="text-2xl font-bold text-blue-600 mb-2">{selectedVideo.productPrice}</p>
                  <p className="text-sm text-gray-600">{selectedVideo.description}</p>
                </div>

                {/* Informações do Autor */}
                <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded">
                  <img
                    src={selectedVideo.authorAvatar || ""}
                    alt={selectedVideo.authorName || ""}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <p className="font-bold text-gray-900">{selectedVideo.authorName}</p>
                    <p className="text-sm text-gray-600">{selectedVideo.authorHandle}</p>
                  </div>
                </div>

                {/* Estatísticas Completas */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="p-3 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">Visualizações</p>
                    <p className="text-2xl font-bold text-gray-900">{formatNumber(selectedVideo.views)}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">Curtidas</p>
                    <p className="text-2xl font-bold text-gray-900">{formatNumber(selectedVideo.likes)}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">Comentários</p>
                    <p className="text-2xl font-bold text-gray-900">{formatNumber(selectedVideo.comments)}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">Compartilhamentos</p>
                    <p className="text-2xl font-bold text-gray-900">{formatNumber(selectedVideo.shares)}</p>
                  </div>
                </div>

                {/* Música */}
                {selectedVideo.musicTitle && (
                  <div className="mb-4 p-3 bg-purple-50 rounded">
                    <p className="text-sm text-gray-600">Música</p>
                    <p className="font-semibold text-gray-900">{selectedVideo.musicTitle || ""}</p>
                    <p className="text-sm text-gray-600">{selectedVideo.musicArtist || ""}</p>
                  </div>
                )}

                {/* Botões de Ação */}
                <div className="flex gap-3">
                  <Button
                    className="flex-1 bg-blue-500 hover:bg-blue-600"
                    onClick={() => {
                      handleTranscribe(selectedVideo);
                      setSelectedVideo(null);
                    }}
                    disabled={isTranscribing}
                  >
                    {isTranscribing ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <Zap className="w-4 h-4 mr-2" />
                    )}
                    Extrair Roteiro
                  </Button>
                  <Button
                    className="flex-1"
                    variant="outline"
                    onClick={() => handleDownload(selectedVideo)}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  <Button
                    className="flex-1"
                    variant="outline"
                    onClick={() => {
                      handleCopyLink(selectedVideo);
                      setSelectedVideo(null);
                    }}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copiar Link
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
