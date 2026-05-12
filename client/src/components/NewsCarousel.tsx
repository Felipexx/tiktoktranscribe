import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface NewsItem {
  id: string;
  title: string;
  description: string;
  source: string;
  url: string;
  publishedAt: string;
  imageUrl?: string;
}

export default function NewsCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoScroll, setAutoScroll] = useState(true);
  const [displayedNews, setDisplayedNews] = useState<NewsItem[]>([]);

  // Buscar notícias
  const { data: newsData, isLoading } = trpc.news.getLatestNews.useQuery(undefined, {
    refetchInterval: 60000, // Atualizar a cada 60 segundos
  });

  // Atualizar notícias quando dados chegam
  useEffect(() => {
    if (newsData) {
      setDisplayedNews(newsData);
    }
  }, [newsData]);

  // Auto-scroll
  useEffect(() => {
    if (!autoScroll || displayedNews.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % displayedNews.length);
    }, 5000); // Mudar a cada 5 segundos

    return () => clearInterval(interval);
  }, [autoScroll, displayedNews.length]);

  const handlePrev = () => {
    setAutoScroll(false);
    setCurrentIndex((prev) => (prev - 1 + displayedNews.length) % displayedNews.length);
  };

  const handleNext = () => {
    setAutoScroll(false);
    setCurrentIndex((prev) => (prev + 1) % displayedNews.length);
  };

  const handleDotClick = (index: number) => {
    setAutoScroll(false);
    setCurrentIndex(index);
  };

  if (isLoading || displayedNews.length === 0) {
    return (
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20 animate-pulse"
          >
            <div className="h-4 bg-white/20 rounded mb-2"></div>
            <div className="h-3 bg-white/20 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  const visibleNews = displayedNews.slice(currentIndex, currentIndex + 2);
  const remainingNews = 2 - visibleNews.length;
  if (remainingNews > 0) {
    visibleNews.push(...displayedNews.slice(0, remainingNews));
  }

  return (
    <div className="space-y-4">
      {/* Carrossel de Notícias */}
      <div className="grid grid-cols-2 gap-4">
        {visibleNews.map((news) => (
          <a
            key={news.id}
            href={news.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20 hover:bg-white/20 transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-start gap-2">
              <div className="flex-1">
                <div className="text-sm font-bold text-green-300 mb-2 line-clamp-2 group-hover:text-green-200">
                  {news.title}
                </div>
                <div className="text-xs text-white/80 line-clamp-2 group-hover:text-white/90">
                  {news.description}
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-white/60 group-hover:text-white/80 flex-shrink-0 mt-1" />
            </div>
            <div className="text-xs text-white/60 mt-3 flex justify-between items-center">
              <span>{news.source}</span>
              <span className="text-white/40">
                {new Date(news.publishedAt).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </a>
        ))}
      </div>

      {/* Controles de Navegação */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrev}
          className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg p-2 transition-colors"
          aria-label="Notícia anterior"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>

        {/* Indicadores de Página */}
        <div className="flex gap-2">
          {displayedNews.map((_, index) => (
            <button
              key={index}
              onClick={() => handleDotClick(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex
                  ? "bg-green-300 w-6"
                  : "bg-white/30 hover:bg-white/50"
              }`}
              aria-label={`Ir para notícia ${index + 1}`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg p-2 transition-colors"
          aria-label="Próxima notícia"
        >
          <ChevronRight className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Info de Auto-scroll */}
      <div className="text-center text-xs text-white/50">
        {autoScroll ? "Auto-scroll ativado" : "Clique para retomar auto-scroll"}
      </div>
    </div>
  );
}
