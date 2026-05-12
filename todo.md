# TikTok Transcriber - TODO

## Backend & Database
- [x] Definir schema de banco de dados (transcriptions, users)
- [x] Implementar validação de URL do TikTok
- [x] Integrar Whisper API para transcrição
- [x] Criar tRPC procedures para transcrição
- [x] Implementar tratamento de erros robusto
- [ ] Criar sistema de fila para processamento assíncrono
- [ ] Adicionar testes unitários

## Frontend - Interface Principal
- [x] Criar layout elegante inspirado no Turboscribe
- [x] Implementar campo de entrada de URL com validação
- [x] Criar seletor de idioma (PT, EN, ES, FR, DE, IT, etc)
- [x] Implementar indicador de progresso durante transcrição
- [x] Criar área de exibição do texto transcrito
- [x] Adicionar botão de copiar para clipboard
- [x] Adicionar botão de download como TXT
- [x] Implementar feedback visual de sucesso/erro

## Frontend - Histórico
- [x] Criar página de histórico de transcrições
- [x] Implementar listagem com filtros
- [x] Adicionar busca por data/idioma/link
- [x] Criar visualização detalhada de transcrição
- [x] Implementar exclusão de transcrições
- [ ] Adicionar re-transcrição com outro idioma

## Frontend - Autenticação
- [x] Integrar login com Manus OAuth
- [x] Criar página de perfil do usuário
- [x] Implementar logout
- [x] Proteger rotas autenticadas

## Design & UX
- [x] Definir paleta de cores (azul elegante + acentos)
- [x] Implementar tema responsivo
- [x] Adicionar animações suaves
- [x] Criar estados de loading/error
- [x] Otimizar para mobile
- [x] Adicionar ícones apropriados

## Testes & Deployment
- [x] Adicionar testes unitários para validação de URL e idiomas
- [ ] Testar fluxo completo de transcrição
- [ ] Validar tratamento de erros
- [ ] Testar responsividade
- [ ] Otimizar performance
- [ ] Criar checkpoint final

## Correções & Bugs
- [x] Corrigir erro da Whisper API ao processar URLs do TikTok
- [x] Implementar fallback para transcrição quando URL falhar
- [x] Corrigir erro 404 da API de extração de áudio do TikTok
- [x] Implementar múltiplos provedores de extração de áudio

## Bugs Críticos
- [x] Corrigir erro "OAuth callback failed" após enviar link para transcrição (resolvido com reinicialização do servidor)
- [x] Investigar por que usuário é desconectado durante a transcrição (problema de sincronização do banco de dados)

## Bugs Atuais
- [x] Corrigir erro "Failed to fetch audio file" - URL de áudio inacéssível
- [x] Implementar retry automático com backoff exponencial
- [x] Adicionar validação e teste de URL antes de enviar para Whisper

## Bugs Críticos - Extração de Áudio
- [x] Implementar serviço de proxy mais confiável para extrair áudio do TikTok
- [x] Adicionar suporte a mais provedores de extração (4 provedores implementados)
- [x] Implementar fallback para serviço pago se APIs gratuitas falharem

## Bugs Críticos - Formato de Arquivo
- [x] Validar formato de arquivo antes de enviar para Whisper API
- [x] Filtrar URLs que retornam HTML em vez de áudio
- [x] Verificar Content-Type da resposta

## Novas Funcionalidades
- [x] Implementar upload de arquivos de áudio/vídeo
- [x] Adicionar suporte a múltiplos formatos de arquivo
- [x] Criar interface de upload com drag-and-drop
- [x] Implementar progress bar para upload

## Bugs Críticos - Revisão Geral
- [x] Revisar e corrigir erros de upload de arquivo
- [x] Corrigir procedure uploadAndTranscribe
- [x] Validar fluxo completo de transcrição
- [x] Testar interface de upload
- [x] Corrigir qualquer erro de TypeScript
- [x] Validar polling e status de transcrição
- [x] Remover erro de CORS do Amplitude Analytics
- [x] Corrigir erro de Zod File validation - converter para base64

## Bugs Críticos - Whisper API
- [x] Corrigir erro de Whisper API ao processar blob URL
- [x] Implementar upload para S3 antes de transcrever
- [x] Usar URL do S3 para Whisper API em vez de blob URL
- [x] Adicionar procedure getHistory ao transcriptionRouter
- [x] Corrigir assinaturas de funções de banco de dados

## Bugs Críticos - Whisper API S3 URL
- [x] Corrigir erro de Whisper API com URL do S3
- [x] Implementar envio direto de buffer para Whisper API
- [x] Testar transcrição com arquivo local

## Branding
- [x] Alterar nome de "TikTok Transcriber" para "Heat Transcribe"
- [x] Alterar logo de "TT" para "HT"
- [x] Atualizar copy para focar em transcrição de vídeos do TikTok

## Nova Funcionalidade - Link do TikTok
- [x] Adicionar campo de entrada para link do TikTok
- [x] Implementar abas (Upload vs Link)
- [x] Validar e processar link do TikTok
- [x] Fazer download do vídeo e extrair áudio
- [x] Transcrever áudio extraído

## Nova Logo
- [x] Processar e otimizar imagem da logo
- [x] Integrar logo ao header do site
- [x] Testar exibição em diferentes resoluções
- [x] Validar responsividade

## Remover Link do TikTok
- [x] Remover aba de link do TikTok
- [x] Remover função handleTranscribeLink
- [x] Simplificar interface para apenas upload
- [x] Remover estado tiktokUrl
- [x] Testar funcionalidade de upload

## Integrar Notícias sobre Bolsonaro
- [x] Buscar notícias recentes sobre Bolsonaro
- [x] Substituir 4 quadrados por notícias
- [x] Testar exibição das notícias
- [x] Validar responsividade

## Carrossel de Notícias Dinâmico
- [x] Criar procedure tRPC para buscar notícias
- [x] Implementar componente de carrossel
- [x] Integrar atualização automática de notícias
- [x] Adicionar navegação (próxima/anterior)
- [x] Implementar auto-scroll periódico
- [x] Testar e validar carrossel

## Modernização de Design
- [x] Atualizar CSS global e paleta de cores
- [x] Redesenhar componentes principais
- [x] Adicionar animações e transições suaves
- [x] Otimizar layout e tipografia
- [x] Melhorar efeitos visuais (glassmorphism, sombras)
- [x] Testar responsividade em todos os tamanhos

## Widget de Previsão do Tempo
- [x] Criar componente WeatherWidget
- [x] Implementar geolocalização do navegador
- [x] Integrar API de clima (OpenWeatherMap ou similar)
- [x] Substituir NewsCarousel por WeatherWidget
- [x] Testar e validar funcionamento


## Bug - Erro de Autenticação OAuth (RESOLVIDO)
- [x] Corrigir erro "code and state are required" no callback OAuth
- [x] Verificar configuração de OAuth no servidor
- [x] Validar variáveis de ambiente VITE_APP_ID e OAUTH_SERVER_URL
- [x] Testar fluxo de login
- [x] Usar getLoginUrl() para gerar URL correta com parâmetros OAuth


## Feature - Aba Trending Videos (CONCLUÍDA)
- [x] Criar estrutura de dados para vídeos trending
- [x] Implementar roteador tRPC para buscar trending videos
- [x] Criar componente TrendingVideos com grid
- [x] Adicionar botão "Extrair Roteiro" (transcrever)
- [x] Adicionar botão "Download" de vídeo
- [x] Adicionar botão "Copiar Link"
- [x] Integrar aba na navegação principal
- [x] Testar todas as funcionalidades
- [x] Criar testes unitários (8 testes passando)


## Feature - Integração com API Pública de Trending Videos (CONCLUÍDA)
- [x] Pesquisar e selecionar melhor API pública disponível
- [x] Implementar integração com API pública no roteador
- [x] Adicionar tratamento de erros e fallback para mock data
- [x] Testar integração e validar dados reais
- [x] Documentar endpoints e limites da API
- [x] Criar 10 testes unitários (todos passando)
- [x] Implementar cache de 1 hora para otimizar requisições
- [x] Adicionar sincronização automática com banco de dados


## Bug - Remover Widget de Previsão do Tempo (CONCLUÍDO)
- [x] Remover componente WeatherWidget
- [x] Remover roteador de clima
- [x] Remover testes de clima
- [x] Remover chave de API do OpenWeatherMap
- [x] Testar aplicação sem widget de clima


## Bug - Drag and Drop Não Funciona (CONCLUÍDO)
- [x] Implementar handlers de drag and drop
- [x] Adicionar feedback visual ao arrastar
- [x] Processar arquivo ao soltar
- [x] Testar com diferentes tipos de arquivo


## Feature - Dividir Transcrição em Chunks de 200 Caracteres (CONCLUÍDA)
- [x] Implementar função de divisão de texto
- [x] Criar UI para exibir chunks separados
- [x] Adicionar botão de copiar para cada chunk
- [x] Adicionar feedback visual ao copiar
- [x] Testar com textos de diferentes tamanhos


## Feature - Editar Chunks Individualmente (CONCLUÍDA)
- [x] Adicionar estado para edição de chunks
- [x] Implementar UI de edição inline
- [x] Adicionar botões de salvar/cancelar
- [x] Atualizar contador de caracteres ao editar
- [x] Testar funcionalidade de edição


## Feature - Reorganizar Layout para Lado a Lado (CONCLUÍDA)
- [x] Remover texto descritivo do lado esquerdo
- [x] Reorganizar em grid com upload à esquerda e resultado à direita
- [x] Ajustar responsividade para mobile
- [x] Testar layout em diferentes tamanhos de tela


## Feature - Copiar Transcrição com Prompt de Vídeo
- [x] Criar template de prompt para geração de vídeo
- [x] Implementar função handleCopyWithPrompt
- [x] Adicionar botão "Copiar com Prompt" na área de resultados
- [x] Integrar substituição de "FRASE_AQUI" pela transcrição
- [x] Adicionar feedback visual ao copiar
- [x] Testar funcionalidade com transcrições


## Feature - Sistema de Abas com Download de TikTok
- [x] Criar sistema de abas (Upload vs Download TikTok)
- [x] Implementar aba de Upload (existente)
- [x] Implementar aba de Download de TikTok
- [x] Adicionar campo de input para link do TikTok
- [x] Adicionar botão de download com feedback visual
- [x] Integrar função handleDownloadTikTokVideo
- [x] Integrar com API real de download do TikTok
- [x] Criar serviço tiktokDownloader.ts com múltiplas APIs
- [x] Criar router tiktokDownload.ts
- [x] Conectar frontend com backend via tRPC
- [x] Reorganizar abas: Download Video em primeiro, Transcrição do Vídeo em segundo
- [x] Atualizar nomes das abas
- [x] Remover duplicação de formulário de download
- [ ] Testar com vários links de TikTok
