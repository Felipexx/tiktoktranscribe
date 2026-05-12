import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Copy, Download, Upload, X, Sparkles } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";


interface TranscriptionResult {
  id: number;
  text: string;
  language: string;
  status: string;
}

export default function Home() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [selectedLanguage, setSelectedLanguage] = useState("pt");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionResult, setTranscriptionResult] = useState<TranscriptionResult | null>(null);
  const [pollingId, setPollingId] = useState<number | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [editingChunkIndex, setEditingChunkIndex] = useState<number | null>(null);
  const [editingChunkText, setEditingChunkText] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"download" | "transcription">("download");
  const [tiktokDownloadLink, setTiktokDownloadLink] = useState<string>("");
  const [isDownloadingVideo, setIsDownloadingVideo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const { data: supportedLanguages } = trpc.transcription.getSupportedLanguages.useQuery();
  const uploadMutation = trpc.transcription.uploadAndTranscribe.useMutation();
  const { data: pollingData } = trpc.transcription.getById.useQuery(
    { id: pollingId || 0 },
    { enabled: pollingId !== null, refetchInterval: 2000 }
  );

  useEffect(() => {
    if (pollingData?.status === "completed" && pollingData?.transcriptText) {
      setTranscriptionResult({
        id: pollingId || 0,
        text: pollingData.transcriptText,
        language: selectedLanguage,
        status: "completed",
      });
      setIsTranscribing(false);
      setPollingId(null);
      setUploadedFile(null);
      setUploadProgress(0);
      toast.success("Transcrição concluída com sucesso!");
    } else if (pollingData?.status === "failed") {
      toast.error("Erro na transcrição. Tente novamente.");
      setIsTranscribing(false);
      setPollingId(null);
    }
  }, [pollingData, pollingId, selectedLanguage]);

  const validateFile = (file: File): boolean => {
    const maxSize = 16 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("Arquivo muito grande. Máximo 16MB.");
      return false;
    }

    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'video/mp4', 'video/webm', 'audio/mp4'];
    if (!validTypes.includes(file.type) && !file.type.startsWith('audio/') && !file.type.startsWith('video/')) {
      toast.error("Tipo de arquivo não suportado.");
      return false;
    }

    return true;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (validateFile(file)) {
      setUploadedFile(file);
      setUploadProgress(0);
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (validateFile(file)) {
        setUploadedFile(file);
        setUploadProgress(0);
      }
    }
  };

  const handleUploadAndTranscribe = async () => {
    if (!uploadedFile || !isAuthenticated) {
      toast.error("Selecione um arquivo e faça login.");
      return;
    }

    setIsUploading(true);
    setIsTranscribing(true);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        const base64Data = base64.split(",")[1];

        try {
          const result = await uploadMutation.mutateAsync({
            fileData: base64Data,
            fileName: uploadedFile.name,
            fileType: uploadedFile.type,
            language: selectedLanguage,
          });

          if (result.id) {
            setPollingId(result.id);
            toast.success("Upload iniciado! Processando...");
          }
        } catch (error) {
          toast.error("Erro ao fazer upload. Tente novamente.");
          setIsTranscribing(false);
        }
      };
      reader.readAsDataURL(uploadedFile);
    } catch (error) {
      toast.error("Erro ao processar arquivo.");
      setIsTranscribing(false);
    } finally {
      setIsUploading(false);
    }
  };

  const handleCopyText = () => {
    if (transcriptionResult?.text) {
      navigator.clipboard.writeText(transcriptionResult.text);
      toast.success("Transcrição copiada!");
    }
  };

  const handleDownloadText = () => {
    if (transcriptionResult?.text) {
      const element = document.createElement("a");
      element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(transcriptionResult.text));
      element.setAttribute("download", "transcricao.txt");
      element.style.display = "none";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast.success("Transcrição baixada!");
    }
  };

  const PROMPT_TEMPLATE = `Create a realistic POV video shot where only the hands are visible on screen. The product is already placed naturally in the environment at the start of the video (for example on a bed, on a wall, or on a table) and must remain completely untouched and unmoved during the entire video. The hands must NOT touch, pick up, move, or modify the product in any way. No teleporting, no sudden appearance, no physical interaction.

The camera must have subtle dynamic movement throughout the shot: gentle handheld motion, slow micro push-ins, slight lateral shifts and small natural adjustments as if a person is naturally leaning or repositioning while presenting the product. The camera movement should feel organic and continuous, never static, but also smooth and controlled.

The hands only make natural presenting gestures around the product without contact. Single continuous shot.

Everything must stay sharp and fully in focus at all times — no blur, no depth of field, no background blur.

Clean and minimal background that remains exactly as it is.

A woman's voice clearly says: "FRASE_AQUI".

Cinematic lighting, high quality, natural movement, authentic social media style.`;


  const splitTextIntoChunks = (text: string, chunkSize: number = 200): string[] => {
    const chunks: string[] = [];
    let currentIndex = 0;

    while (currentIndex < text.length) {
      let endIndex = currentIndex + chunkSize;

      if (endIndex < text.length) {
        const lastSpaceIndex = text.lastIndexOf(' ', endIndex);
        if (lastSpaceIndex > currentIndex) {
          endIndex = lastSpaceIndex;
        }
      }

      chunks.push(text.substring(currentIndex, endIndex).trim());
      currentIndex = endIndex;
    }

    return chunks.filter(chunk => chunk.length > 0);
  };

  const handleCopyChunk = (chunk: string) => {
    navigator.clipboard.writeText(chunk);
    toast.success("Chunk copiado!");
  };

  const handleEditChunk = (index: number, chunk: string) => {
    setEditingChunkIndex(index);
    setEditingChunkText(chunk);
  };

  const handleSaveChunk = (index: number) => {
    if (transcriptionResult) {
      const chunks = splitTextIntoChunks(transcriptionResult.text);
      chunks[index] = editingChunkText;
      setTranscriptionResult({
        ...transcriptionResult,
        text: chunks.join(" "),
      });
      setEditingChunkIndex(null);
      setEditingChunkText("");
      toast.success("Chunk atualizado!");
    }
  };

  const handleCancelEdit = () => {
    setEditingChunkIndex(null);
    setEditingChunkText("");
  };

  const handleCopyEditedChunk = () => {
    navigator.clipboard.writeText(editingChunkText);
    toast.success("Chunk editado copiado!");
  };

  const downloadMutation = trpc.tiktokDownload.downloadVideo.useMutation();

  const handleDownloadTikTokVideo = async () => {
    if (!tiktokDownloadLink.trim()) {
      toast.error("Cole um link do TikTok válido");
      return;
    }

    setIsDownloadingVideo(true);
    try {
      const result = await downloadMutation.mutateAsync({
        url: tiktokDownloadLink,
      });

      if (result.success && result.data) {
        window.open(result.data.downloadUrl, "_blank");
        toast.success(`Vídeo de ${result.data.author} baixado com sucesso!`);
        setTiktokDownloadLink("");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erro ao fazer download do vídeo";
      toast.error(errorMessage);
    } finally {
      setIsDownloadingVideo(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen gradient-bg flex flex-col items-center justify-center px-4">
        <div className="text-center space-y-6 animate-fadeInUp">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-8 h-8 text-white" />
            <h1 className="text-4xl font-bold text-white">Heat Transcribe</h1>
          </div>
          <p className="text-xl text-white/80 max-w-md">Transcreva vídeos e áudios em segundos com precisão</p>
          <Button className="btn-primary mt-8" onClick={() => window.location.href = getLoginUrl()}>
            Faça Login para Começar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-blue-700">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-50 transition-all duration-300">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
              <img src="/Screenshot_47.png" alt="Heat" className="w-full h-full rounded-lg object-cover" />
            </div>
            <h1 className="text-2xl font-bold text-white">Heat Transcribe</h1>
          </div>
          {isAuthenticated && (
            <div className="flex items-center gap-4">
              <span className="text-white text-sm">{user?.name || user?.email}</span>
              <Link href="/trending">
                <Button className="btn-secondary">Trending</Button>
              </Link>
              <Link href="/history">
                <Button className="btn-secondary">Histórico</Button>
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Left Section - Input Form */}
          <div className="rounded-2xl shadow-2xl bg-white text-gray-900 transition-all duration-300 hover:shadow-3xl p-8 space-y-6" style={{ animation: 'fadeInUp 0.6s ease-out' }}>
            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200">
              <button
                onClick={() => setActiveTab("download")}
                className={`px-4 py-2 font-medium transition-colors ${
                  activeTab === "download"
                    ? "text-blue-600 border-b-2 border-blue-600 -mb-1"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Download Video
              </button>
              <button
                onClick={() => setActiveTab("transcription")}
                className={`px-4 py-2 font-medium transition-colors ${
                  activeTab === "transcription"
                    ? "text-blue-600 border-b-2 border-blue-600 -mb-1"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Transcrição do Vídeo
              </button>
            </div>

            {/* Download Tab */}
            {activeTab === "download" && (
              <>
            <div className="space-y-2">
              <h3 className="text-3xl font-bold text-gray-900">Download Video</h3>
              <p className="text-gray-600">Cole o link do vídeo do TikTok para fazer download</p>
            </div>

            <div className="space-y-5">
              {/* TikTok Link Input */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Link do TikTok</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tiktokDownloadLink}
                    onChange={(e) => setTiktokDownloadLink(e.target.value)}
                    placeholder="https://www.tiktok.com/@usuario/video/123456"
                    disabled={isDownloadingVideo}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    onKeyPress={(e) => e.key === 'Enter' && handleDownloadTikTokVideo()}
                  />
                  <Button
                    onClick={handleDownloadTikTokVideo}
                    disabled={isDownloadingVideo || !tiktokDownloadLink.trim()}
                    className="btn-primary"
                  >
                    {isDownloadingVideo ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Baixando
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-2" />
                        Baixar
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
              </>
            )}

            {/* Transcription Tab */}
            {activeTab === "transcription" && (
              <>
            <div className="space-y-2">
              <h3 className="text-3xl font-bold text-gray-900">Transcrição do Vídeo</h3>
              <p className="text-gray-600">Selecione um arquivo de áudio ou vídeo para transcrever</p>
            </div>

            <div className="space-y-5">
              {/* Language Select */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Idioma</label>
                <Select value={selectedLanguage} onValueChange={setSelectedLanguage} disabled={isTranscribing}>
                  <SelectTrigger className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors duration-300 bg-white/50 backdrop-blur-sm border-gray-300">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {supportedLanguages?.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Upload Area */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Arquivo de Áudio/Vídeo</label>
                <div className="relative">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*,video/*"
                    onChange={handleFileSelect}
                    disabled={isTranscribing}
                    className="hidden"
                  />
                  <div
                    ref={dropZoneRef}
                    onClick={() => fileInputRef.current?.click()}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
                      isDragging
                        ? 'border-blue-500 bg-blue-100 scale-105'
                        : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50/50'
                    }`}
                  >
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-700 font-medium">Clique para selecionar arquivo</p>
                    <p className="text-sm text-gray-500 mt-1">ou arraste aqui</p>
                    <p className="text-xs text-gray-400 mt-2">Máx. 16MB • MP3, WAV, MP4, WebM, OGG</p>
                  </div>
                </div>

                {uploadedFile && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Upload className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-gray-900">{uploadedFile.name}</p>
                        <p className="text-sm text-gray-600">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setUploadedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Upload Progress */}
              {isUploading && uploadProgress > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Enviando...</span>
                    <span className="text-sm text-gray-600">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Transcription Status */}
              {isTranscribing && (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 flex items-center gap-3">
                  <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                  <div>
                    <p className="font-medium text-gray-900">Processando transcrição...</p>
                    <p className="text-sm text-gray-600">Isso pode levar alguns segundos</p>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Button
                onClick={handleUploadAndTranscribe}
                disabled={!uploadedFile || isTranscribing}
                className="w-full px-6 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl"
              >
                {isTranscribing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload e Transcrever
                  </>
                )}
              </Button>
            </div>
              </>
            )}


          </div>

          {/* Right Section - Transcription Result */}
          {transcriptionResult && (
            <div className="rounded-2xl shadow-2xl bg-white text-gray-900 transition-all duration-300 hover:shadow-3xl p-8 space-y-6" style={{ animation: 'fadeInUp 0.6s ease-out' }}>
            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-gray-900">Transcrição Completa</h3>
              <p className="text-gray-600">Idioma: {supportedLanguages?.find((l) => l.code === selectedLanguage)?.name}</p>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {splitTextIntoChunks(transcriptionResult.text).map((chunk, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-blue-300 transition-colors">
                  {editingChunkIndex === index ? (
                    <div className="space-y-3">
                      <textarea
                        value={editingChunkText}
                        onChange={(e) => setEditingChunkText(e.target.value)}
                        className="w-full p-3 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium resize-none"
                        rows={3}
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSaveChunk(index)}
                          className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                        >
                          Salvar
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="flex-1 px-3 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition-colors text-sm font-medium"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={handleCopyEditedChunk}
                          className="flex-shrink-0 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Copiar chunk editado"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-gray-500">{editingChunkText.length} caracteres</p>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <p
                          onClick={() => handleEditChunk(index, chunk)}
                          className="text-gray-800 leading-relaxed flex-1 text-sm cursor-pointer hover:bg-blue-100 p-2 rounded transition-colors"
                          title="Clique para editar"
                        >
                          {chunk}
                        </p>
                        <button
                          onClick={() => handleCopyChunk(chunk)}
                          className="flex-shrink-0 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Copiar chunk"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => {
                            const promptWithChunk = PROMPT_TEMPLATE.replace("FRASE_AQUI", chunk);
                            navigator.clipboard.writeText(promptWithChunk);
                            toast.success("Prompt com chunk copiado!");
                          }}
                          className="flex-1 px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors text-xs font-medium"
                          title="Copiar chunk com prompt"
                        >
                          <Copy className="w-3 h-3 inline mr-1" />
                          Copiar com Prompt
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">{chunk.length} caracteres • Clique para editar</p>
                    </>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-3 flex-wrap">
              <Button onClick={handleCopyText} variant="outline" className="flex-1 min-w-[150px]">
                <Copy className="w-4 h-4 mr-2" />
                Copiar Tudo
              </Button>
              <Button onClick={handleDownloadText} className="btn-primary flex-1 min-w-[150px]">
                <Download className="w-4 h-4 mr-2" />
                Baixar
              </Button>
            </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
