import { publicProcedure, router } from "../_core/trpc";

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  source: string;
  url: string;
  publishedAt: string;
  imageUrl?: string;
}

// Mock news data - em produção, isso viria de uma API de notícias real
const mockNews: NewsItem[] = [
  {
    id: "1",
    title: "Bolsonaro passa mal na PF",
    description: "Ex-presidente sofre queda na cela onde está preso durante a madrugada",
    source: "G1",
    url: "https://g1.globo.com",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: "2",
    title: "Saúde de Bolsonaro",
    description: "Laudo da PF confirma ferimentos superficiais após acidente na cela",
    source: "BBC",
    url: "https://bbc.com",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: "3",
    title: "Moraes nega hospital",
    description: "Ministro nega transferência de Bolsonaro para hospital, exige laudo médico",
    source: "Poder360",
    url: "https://poder360.com.br",
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
  },
  {
    id: "4",
    title: "Defesa reage",
    description: "Aliados de Bolsonaro usam episódio para pressionar por prisão domiciliar",
    source: "Veja",
    url: "https://veja.abril.com.br",
    publishedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: "5",
    title: "Novo incidente",
    description: "Ex-presidente enfrenta mais uma crise de saúde enquanto cumpre pena",
    source: "Estadão",
    url: "https://estadao.com.br",
    publishedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: "6",
    title: "Pressão política",
    description: "Situação de Bolsonaro gera tensão entre Poderes da República",
    source: "UOL",
    url: "https://uol.com.br",
    publishedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
];

export const newsRouter = router({
  getLatestNews: publicProcedure.query(async () => {
    // Simular busca de notícias - em produção, isso viria de uma API real
    // como NewsAPI, RapidAPI News, ou scraping de portais de notícias
    
    // Embaralhar e retornar notícias
    const shuffled = [...mockNews].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 6); // Retornar 6 notícias mais recentes
  }),

  getNewsByPage: publicProcedure
    .input((val: unknown) => {
      if (typeof val === "object" && val !== null && "page" in val) {
        return { page: (val as { page: number }).page };
      }
      return { page: 0 };
    })
    .query(({ input }) => {
      const pageSize = 4;
      const startIndex = input.page * pageSize;
      const endIndex = startIndex + pageSize;
      
      return {
        news: mockNews.slice(startIndex, endIndex),
        totalPages: Math.ceil(mockNews.length / pageSize),
        currentPage: input.page,
        hasMore: endIndex < mockNews.length,
      };
    }),
});
