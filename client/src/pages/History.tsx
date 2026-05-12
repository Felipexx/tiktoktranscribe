import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Trash2, Eye } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";

interface Transcription {
  id: number;
  tiktokUrl: string;
  language: string;
  status: string;
  transcriptText: string;
  createdAt: Date;
}

export default function History() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [selectedTranscription, setSelectedTranscription] = useState<Transcription | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: transcriptions, isLoading, refetch } = trpc.transcription.getHistory.useQuery();
  const deleteMutation = trpc.transcription.delete.useMutation();

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja deletar esta transcrição?")) return;

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Transcrição deletada!");
      refetch();
    } catch (error) {
      toast.error("Erro ao deletar transcrição");
    }
  };

  const filteredTranscriptions = transcriptions?.filter((t) =>
    t.tiktokUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.transcriptText.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-2xl font-bold mb-4">Acesso Negado</h1>
          <p className="mb-6">Você precisa estar autenticado para acessar o histórico.</p>
          <Link href="/">
            <Button className="bg-white text-blue-600 hover:bg-gray-100">Voltar para Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center font-bold text-blue-600">
              TT
            </div>
            <h1 className="text-xl font-bold text-white">TikTok Transcriber</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-white text-sm">{user?.name || user?.email}</span>
            <Link href="/">
              <Button variant="outline" size="sm" className="bg-white/20 border-white/30 text-white hover:bg-white/30">
                Home
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left - List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-2xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Histórico de Transcrições</h2>

              {/* Search */}
              <div className="mb-6">
                <Input
                  type="text"
                  placeholder="Buscar por URL ou conteúdo..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg"
                />
              </div>

              {/* List */}
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                </div>
              ) : filteredTranscriptions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>Nenhuma transcrição encontrada</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredTranscriptions.map((t) => (
                    <div
                      key={t.id}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedTranscription?.id === t.id
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-blue-300"
                      }`}
                      onClick={() => setSelectedTranscription(t)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm text-gray-600 truncate">{t.tiktokUrl}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(t.createdAt).toLocaleDateString("pt-BR")}
                          </p>
                          <div className="flex gap-2 mt-2">
                            <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                              {t.language.toUpperCase()}
                            </span>
                            <span
                              className={`text-xs px-2 py-1 rounded ${
                                t.status === "completed"
                                  ? "bg-green-100 text-green-700"
                                  : t.status === "processing"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {t.status === "completed"
                                ? "✓ Concluído"
                                : t.status === "processing"
                                ? "⏳ Processando"
                                : "✗ Erro"}
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(t.id);
                          }}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right - Details */}
          <div>
            {selectedTranscription ? (
              <div className="bg-white rounded-2xl shadow-2xl p-8 sticky top-4">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Detalhes</h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase">URL</label>
                    <p className="text-sm text-gray-800 break-all mt-1">{selectedTranscription.tiktokUrl}</p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase">Idioma</label>
                    <p className="text-sm text-gray-800 mt-1">{selectedTranscription.language.toUpperCase()}</p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase">Status</label>
                    <p className="text-sm text-gray-800 mt-1">
                      {selectedTranscription.status === "completed"
                        ? "✓ Concluído"
                        : selectedTranscription.status === "processing"
                        ? "⏳ Processando"
                        : "✗ Erro"}
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase">Data</label>
                    <p className="text-sm text-gray-800 mt-1">
                      {new Date(selectedTranscription.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase">Transcrição</label>
                    <div className="bg-gray-50 rounded-lg p-3 mt-2 max-h-48 overflow-y-auto">
                      <p className="text-sm text-gray-800 whitespace-pre-wrap">
                        {selectedTranscription.transcriptText || "Sem conteúdo"}
                      </p>
                    </div>
                  </div>

                  <Button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedTranscription.transcriptText);
                      toast.success("Copiado!");
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Copiar Transcrição
                  </Button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-2xl p-8 text-center text-gray-500">
                <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Selecione uma transcrição para ver os detalhes</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
