"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  Sparkles,
  BookOpen,
  PenTool,
  Save,
  Trash2,
  Copy,
  Check,
  ChevronDown,
  Settings,
  Feather,
  GraduationCap,
  Lightbulb,
  RefreshCw,
  Download,
  Clock,
  Hash,
  AlignLeft,
  Wand2,
  CheckCircle2,
  FileEdit,
  Heart,
  Menu,
  X,
} from "lucide-react";

// Types
interface SavedEssay {
  id: string;
  title: string;
  content: string;
  type: string;
  vestibular: string;
  lines: number;
  paragraphs: number;
  createdAt: string;
}

interface GenerationConfig {
  tema: string;
  tipo: string;
  vestibular: string;
  linhas: number;
  paragrafos: number;
}

// Vestibular options
const VESTIBULARES = [
  { id: "enem", name: "ENEM", description: "Exame Nacional do Ensino Médio" },
  { id: "fuvest", name: "FUVEST", description: "Fundação Universitária para o Vestibular" },
  { id: "unicamp", name: "UNICAMP", description: "Universidade Estadual de Campinas" },
  { id: "unesp", name: "UNESP", description: "Universidade Estadual Paulista" },
  { id: "uerj", name: "UERJ", description: "Universidade do Estado do Rio de Janeiro" },
  { id: "ufu", name: "UFU", description: "Universidade Federal de Uberlândia" },
  { id: "ufpr", name: "UFPR", description: "Universidade Federal do Paraná" },
  { id: "pss", name: "PSS/UEL", description: "Processo Seletivo Seriado" },
  { id: "ufmg", name: "UFMG", description: "Universidade Federal de Minas Gerais" },
  { id: "ufrgs", name: "UFRGS", description: "Universidade Federal do Rio Grande do Sul" },
];

// Text types
const TIPOS_TEXTO = [
  { id: "dissertativo", name: "Dissertativo-Argumentativo", icon: FileText },
  { id: "narrativo", name: "Narrativo", icon: BookOpen },
  { id: "descritivo", name: "Descritivo", icon: PenTool },
  { id: "carta", name: "Carta Argumentativa", icon: FileEdit },
  { id: "artigo", name: "Artigo de Opinião", icon: Lightbulb },
  { id: "cronica", name: "Crônica", icon: Feather },
  { id: "poema", name: "Poema", icon: Heart },
  { id: "versinho", name: "Versinho/Quadra", icon: Sparkles },
  { id: "resenha", name: "Resenha Crítica", icon: GraduationCap },
  { id: "editorial", name: "Editorial", icon: FileText },
];

// API Configuration
const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";

export default function BahAjuda() {
  const [activeTab, setActiveTab] = useState<"gerar" | "corrigir" | "humanizar" | "salvos">("gerar");
  const [config, setConfig] = useState<GenerationConfig>({
    tema: "",
    tipo: "dissertativo",
    vestibular: "enem",
    linhas: 30,
    paragrafos: 4,
  });
  const [generatedText, setGeneratedText] = useState("");
  const [textToCorrect, setTextToCorrect] = useState("");
  const [correctionResult, setCorrectionResult] = useState("");
  const [textToHumanize, setTextToHumanize] = useState("");
  const [humanizedText, setHumanizedText] = useState("");
  const [savedEssays, setSavedEssays] = useState<SavedEssay[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [apiKey, setApiKey] = useState(GEMINI_API_KEY);
  const [showApiKeyInput, setShowApiKeyInput] = useState(!GEMINI_API_KEY);

  // Load saved essays from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("bahajuda_essays");
    if (saved) {
      setSavedEssays(JSON.parse(saved));
    }
    const storedKey = localStorage.getItem("bahajuda_api_key");
    if (storedKey) {
      setApiKey(storedKey);
      setShowApiKeyInput(false);
    }
  }, []);

  // Save essays to localStorage
  useEffect(() => {
    localStorage.setItem("bahajuda_essays", JSON.stringify(savedEssays));
  }, [savedEssays]);

  const saveApiKey = () => {
    localStorage.setItem("bahajuda_api_key", apiKey);
    setShowApiKeyInput(false);
  };

  const generateWithGemini = async (prompt: string): Promise<string> => {
    if (!apiKey) {
      throw new Error("API Key não configurada");
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.9,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 8192,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Erro na API do Gemini");
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  };

  const handleGenerate = async () => {
    if (!config.tema.trim()) return;
    setIsLoading(true);
    setGeneratedText("");

    const tipoTexto = TIPOS_TEXTO.find((t) => t.id === config.tipo)?.name || "Dissertativo-Argumentativo";
    const vestibularInfo = VESTIBULARES.find((v) => v.id === config.vestibular);

    const prompt = `Você é um especialista em redação e textos para vestibulares brasileiros. Gere um texto HUMANIZADO e NATURAL, como se fosse escrito por um estudante real e talentoso.

CONFIGURAÇÕES:
- Tema: ${config.tema}
- Tipo de texto: ${tipoTexto}
- Vestibular: ${vestibularInfo?.name} (${vestibularInfo?.description})
- Número de linhas aproximado: ${config.linhas}
- Número de parágrafos: ${config.paragrafos}

INSTRUÇÕES IMPORTANTES:
1. O texto deve parecer escrito por um HUMANO, não por IA
2. Use vocabulário variado mas acessível
3. Inclua pequenas imperfeições naturais de escrita que um bom aluno teria
4. Siga rigorosamente o formato exigido pelo vestibular ${vestibularInfo?.name}
5. ${config.tipo === "poema" || config.tipo === "versinho" ? "Use rimas, métricas e figuras de linguagem apropriadas" : "Mantenha coesão e coerência textual"}
6. O texto deve ter aproximadamente ${config.linhas} linhas e ${config.paragrafos} ${config.tipo === "poema" || config.tipo === "versinho" ? "estrofes" : "parágrafos"}

Gere apenas o texto, sem explicações ou comentários adicionais.`;

    try {
      const result = await generateWithGemini(prompt);
      setGeneratedText(result);
    } catch (error) {
      setGeneratedText("Erro ao gerar o texto. Verifique sua API Key e tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCorrect = async () => {
    if (!textToCorrect.trim()) return;
    setIsLoading(true);
    setCorrectionResult("");

    const vestibularInfo = VESTIBULARES.find((v) => v.id === config.vestibular);

    const prompt = `Você é um corretor especialista de redações para o vestibular ${vestibularInfo?.name} (${vestibularInfo?.description}).

Analise e corrija a seguinte redação, seguindo RIGOROSAMENTE os critérios de avaliação do ${vestibularInfo?.name}:

REDAÇÃO A SER CORRIGIDA:
"""
${textToCorrect}
"""

Forneça uma análise DETALHADA incluindo:

1. **NOTA ESTIMADA** (seguindo a escala do ${vestibularInfo?.name})

2. **COMPETÊNCIAS AVALIADAS:**
   - Domínio da norma culta
   - Compreensão da proposta
   - Argumentação
   - Coesão textual
   - Proposta de intervenção (se aplicável)

3. **PONTOS FORTES:**
   Liste os aspectos positivos do texto

4. **PONTOS A MELHORAR:**
   Liste os problemas encontrados e como corrigi-los

5. **CORREÇÕES ESPECÍFICAS:**
   Aponte erros gramaticais, ortográficos e de concordância

6. **VERSÃO CORRIGIDA:**
   Reescreva o texto corrigindo todos os problemas, mas mantendo o estilo do autor

Seja detalhado e construtivo em sua avaliação.`;

    try {
      const result = await generateWithGemini(prompt);
      setCorrectionResult(result);
    } catch (error) {
      setCorrectionResult("Erro ao corrigir o texto. Verifique sua API Key e tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleHumanize = async () => {
    if (!textToHumanize.trim()) return;
    setIsLoading(true);
    setHumanizedText("");

    const prompt = `Você é um especialista em humanização de textos. Sua tarefa é reescrever o texto abaixo para que pareça 100% escrito por um HUMANO, removendo qualquer característica de texto gerado por IA.

TEXTO ORIGINAL:
"""
${textToHumanize}
"""

INSTRUÇÕES DE HUMANIZAÇÃO:
1. Varie o tamanho das frases (misture curtas e longas)
2. Use expressões coloquiais apropriadas ao contexto
3. Adicione pequenas imperfeições naturais de escrita
4. Evite vocabulário excessivamente formal ou repetitivo
5. Inclua conectivos variados e naturais
6. Mantenha o sentido e as ideias principais
7. Use voz ativa quando possível
8. Adicione nuances de opinião pessoal quando apropriado
9. Evite estruturas muito simétricas ou previsíveis
10. O texto deve passar em detectores de IA como humano

Reescreva o texto de forma completamente humanizada, mantendo o mesmo tema e ideias principais.`;

    try {
      const result = await generateWithGemini(prompt);
      setHumanizedText(result);
    } catch (error) {
      setHumanizedText("Erro ao humanizar o texto. Verifique sua API Key e tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const saveEssay = (content: string, title?: string) => {
    const newEssay: SavedEssay = {
      id: Date.now().toString(),
      title: title || config.tema || "Sem título",
      content,
      type: config.tipo,
      vestibular: config.vestibular,
      lines: config.linhas,
      paragraphs: config.paragrafos,
      createdAt: new Date().toISOString(),
    };
    setSavedEssays((prev) => [newEssay, ...prev]);
  };

  const deleteEssay = (id: string) => {
    setSavedEssays((prev) => prev.filter((essay) => essay.id !== id));
  };

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadText = (text: string, filename: string) => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: "gerar", label: "Gerar Redação", icon: Sparkles },
    { id: "corrigir", label: "Corrigir", icon: CheckCircle2 },
    { id: "humanizar", label: "Humanizar", icon: Wand2 },
    { id: "salvos", label: "Salvos", icon: Save },
  ] as const;

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <header className="border-b border-[var(--border)] bg-[var(--card)] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 hover:bg-[var(--secondary)] rounded-lg transition-colors"
              >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                  <Feather className="w-5 h-5 text-black" />
                </div>
                <span className="text-xl font-semibold text-[var(--foreground)]">BahAjuda</span>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-1 bg-[var(--secondary)] p-1 rounded-lg">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? "bg-[var(--foreground)] text-[var(--background)]"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]"
                  }`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowApiKeyInput(!showApiKeyInput)}
              className="p-2 hover:bg-[var(--secondary)] rounded-lg transition-colors"
              title="Configurações"
            >
              <Settings size={20} className="text-[var(--muted-foreground)]" />
            </button>
          </div>
        </div>

        {/* Mobile tabs */}
        <div className="lg:hidden border-t border-[var(--border)] overflow-x-auto">
          <div className="flex px-4 py-2 gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? "bg-[var(--foreground)] text-[var(--background)]"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] bg-[var(--secondary)]"
                }`}
              >
                <tab.icon size={14} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* API Key Modal */}
      {showApiKeyInput && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 max-w-md w-full animate-fade-in">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Settings size={20} />
              Configurar API Key
            </h3>
            <p className="text-[var(--muted-foreground)] text-sm mb-4">
              Insira sua chave da API do Google Gemini para usar o BahAjuda.
            </p>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Sua API Key do Gemini"
              className="w-full px-4 py-3 bg-[var(--secondary)] border border-[var(--border)] rounded-lg text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowApiKeyInput(false)}
                className="flex-1 px-4 py-2 bg-[var(--secondary)] hover:bg-[var(--muted)] rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={saveApiKey}
                className="flex-1 px-4 py-2 bg-[var(--foreground)] text-[var(--background)] rounded-lg hover:opacity-90 transition-opacity font-medium"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Generate Tab */}
        {activeTab === "gerar" && (
          <div className="grid lg:grid-cols-2 gap-8 animate-fade-in">
            {/* Configuration Panel */}
            <div className="space-y-6">
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
                <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                  <Sparkles size={20} />
                  Configurações da Redação
                </h2>

                {/* Theme Input */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-2">
                    Tema da Redação
                  </label>
                  <textarea
                    value={config.tema}
                    onChange={(e) => setConfig({ ...config, tema: e.target.value })}
                    placeholder="Ex: A importância da educação ambiental na sociedade contemporânea"
                    className="w-full px-4 py-3 bg-[var(--secondary)] border border-[var(--border)] rounded-lg text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] resize-none h-24"
                  />
                </div>

                {/* Text Type */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-2">
                    Tipo de Texto
                  </label>
                  <div className="relative">
                    <select
                      value={config.tipo}
                      onChange={(e) => setConfig({ ...config, tipo: e.target.value })}
                      className="w-full px-4 py-3 bg-[var(--secondary)] border border-[var(--border)] rounded-lg text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] appearance-none cursor-pointer"
                    >
                      {TIPOS_TEXTO.map((tipo) => (
                        <option key={tipo.id} value={tipo.id}>
                          {tipo.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={20}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] pointer-events-none"
                    />
                  </div>
                </div>

                {/* Vestibular */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-2">
                    Vestibular / Banca
                  </label>
                  <div className="relative">
                    <select
                      value={config.vestibular}
                      onChange={(e) => setConfig({ ...config, vestibular: e.target.value })}
                      className="w-full px-4 py-3 bg-[var(--secondary)] border border-[var(--border)] rounded-lg text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] appearance-none cursor-pointer"
                    >
                      {VESTIBULARES.map((vest) => (
                        <option key={vest.id} value={vest.id}>
                          {vest.name} - {vest.description}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={20}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] pointer-events-none"
                    />
                  </div>
                </div>

                {/* Lines and Paragraphs */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-2 flex items-center gap-1">
                      <Hash size={14} />
                      Linhas
                    </label>
                    <input
                      type="number"
                      value={config.linhas}
                      onChange={(e) => setConfig({ ...config, linhas: parseInt(e.target.value) || 30 })}
                      min={10}
                      max={100}
                      className="w-full px-4 py-3 bg-[var(--secondary)] border border-[var(--border)] rounded-lg text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-2 flex items-center gap-1">
                      <AlignLeft size={14} />
                      {config.tipo === "poema" || config.tipo === "versinho" ? "Estrofes" : "Parágrafos"}
                    </label>
                    <input
                      type="number"
                      value={config.paragrafos}
                      onChange={(e) => setConfig({ ...config, paragrafos: parseInt(e.target.value) || 4 })}
                      min={1}
                      max={10}
                      className="w-full px-4 py-3 bg-[var(--secondary)] border border-[var(--border)] rounded-lg text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    />
                  </div>
                </div>

                {/* Generate Button */}
                <button
                  onClick={handleGenerate}
                  disabled={isLoading || !config.tema.trim()}
                  className="w-full py-4 bg-[var(--foreground)] text-[var(--background)] rounded-lg font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw size={20} className="animate-spin" />
                      Gerando...
                    </>
                  ) : (
                    <>
                      <Sparkles size={20} />
                      Gerar Redação
                    </>
                  )}
                </button>
              </div>

              {/* Quick Tips */}
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-[var(--muted-foreground)]">
                  <Lightbulb size={16} />
                  Dicas Rápidas
                </h3>
                <ul className="text-sm text-[var(--muted-foreground)] space-y-2">
                  <li>• Seja específico no tema para melhores resultados</li>
                  <li>• O ENEM exige dissertativo-argumentativo com proposta de intervenção</li>
                  <li>• FUVEST e UNICAMP valorizam criatividade</li>
                  <li>• Use o corretor para aprimorar seus textos</li>
                </ul>
              </div>
            </div>

            {/* Output Panel */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <FileText size={20} />
                  Redação Gerada
                </h2>
                {generatedText && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(generatedText)}
                      className="p-2 hover:bg-[var(--secondary)] rounded-lg transition-colors"
                      title="Copiar"
                    >
                      {copied ? <Check size={18} className="text-[var(--success)]" /> : <Copy size={18} />}
                    </button>
                    <button
                      onClick={() => saveEssay(generatedText)}
                      className="p-2 hover:bg-[var(--secondary)] rounded-lg transition-colors"
                      title="Salvar"
                    >
                      <Save size={18} />
                    </button>
                    <button
                      onClick={() => downloadText(generatedText, config.tema || "redacao")}
                      className="p-2 hover:bg-[var(--secondary)] rounded-lg transition-colors"
                      title="Baixar"
                    >
                      <Download size={18} />
                    </button>
                  </div>
                )}
              </div>

              <div className="min-h-[500px] bg-[var(--secondary)] rounded-lg p-4 overflow-auto">
                {isLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <RefreshCw size={40} className="animate-spin mx-auto mb-4 text-[var(--muted-foreground)]" />
                      <p className="text-[var(--muted-foreground)]">Gerando sua redação humanizada...</p>
                    </div>
                  </div>
                ) : generatedText ? (
                  <div className="whitespace-pre-wrap text-[var(--foreground)] leading-relaxed">{generatedText}</div>
                ) : (
                  <div className="flex items-center justify-center h-full text-[var(--muted-foreground)]">
                    <div className="text-center">
                      <FileText size={48} className="mx-auto mb-4 opacity-50" />
                      <p>Sua redação aparecerá aqui</p>
                      <p className="text-sm mt-2">Configure o tema e clique em gerar</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Correct Tab */}
        {activeTab === "corrigir" && (
          <div className="grid lg:grid-cols-2 gap-8 animate-fade-in">
            {/* Input Panel */}
            <div className="space-y-6">
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <FileEdit size={20} />
                  Texto para Correção
                </h2>

                {/* Vestibular Selection */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-[var(--muted-foreground)] mb-2">
                    Banca / Vestibular
                  </label>
                  <div className="relative">
                    <select
                      value={config.vestibular}
                      onChange={(e) => setConfig({ ...config, vestibular: e.target.value })}
                      className="w-full px-4 py-3 bg-[var(--secondary)] border border-[var(--border)] rounded-lg text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] appearance-none cursor-pointer"
                    >
                      {VESTIBULARES.map((vest) => (
                        <option key={vest.id} value={vest.id}>
                          {vest.name} - {vest.description}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={20}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] pointer-events-none"
                    />
                  </div>
                </div>

                <textarea
                  value={textToCorrect}
                  onChange={(e) => setTextToCorrect(e.target.value)}
                  placeholder="Cole aqui o texto que deseja corrigir..."
                  className="w-full px-4 py-3 bg-[var(--secondary)] border border-[var(--border)] rounded-lg text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] resize-none h-80"
                />

                <button
                  onClick={handleCorrect}
                  disabled={isLoading || !textToCorrect.trim()}
                  className="w-full mt-4 py-4 bg-[var(--foreground)] text-[var(--background)] rounded-lg font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw size={20} className="animate-spin" />
                      Corrigindo...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={20} />
                      Corrigir Redação
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Output Panel */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <CheckCircle2 size={20} />
                  Resultado da Correção
                </h2>
                {correctionResult && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(correctionResult)}
                      className="p-2 hover:bg-[var(--secondary)] rounded-lg transition-colors"
                      title="Copiar"
                    >
                      {copied ? <Check size={18} className="text-[var(--success)]" /> : <Copy size={18} />}
                    </button>
                    <button
                      onClick={() => downloadText(correctionResult, "correcao")}
                      className="p-2 hover:bg-[var(--secondary)] rounded-lg transition-colors"
                      title="Baixar"
                    >
                      <Download size={18} />
                    </button>
                  </div>
                )}
              </div>

              <div className="min-h-[500px] bg-[var(--secondary)] rounded-lg p-4 overflow-auto">
                {isLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <RefreshCw size={40} className="animate-spin mx-auto mb-4 text-[var(--muted-foreground)]" />
                      <p className="text-[var(--muted-foreground)]">Analisando e corrigindo seu texto...</p>
                    </div>
                  </div>
                ) : correctionResult ? (
                  <div className="whitespace-pre-wrap text-[var(--foreground)] leading-relaxed">{correctionResult}</div>
                ) : (
                  <div className="flex items-center justify-center h-full text-[var(--muted-foreground)]">
                    <div className="text-center">
                      <CheckCircle2 size={48} className="mx-auto mb-4 opacity-50" />
                      <p>A correção aparecerá aqui</p>
                      <p className="text-sm mt-2">Cole seu texto e clique em corrigir</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Humanize Tab */}
        {activeTab === "humanizar" && (
          <div className="grid lg:grid-cols-2 gap-8 animate-fade-in">
            {/* Input Panel */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Wand2 size={20} />
                Texto para Humanizar
              </h2>

              <textarea
                value={textToHumanize}
                onChange={(e) => setTextToHumanize(e.target.value)}
                placeholder="Cole aqui o texto gerado por IA que deseja humanizar..."
                className="w-full px-4 py-3 bg-[var(--secondary)] border border-[var(--border)] rounded-lg text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] resize-none h-96"
              />

              <button
                onClick={handleHumanize}
                disabled={isLoading || !textToHumanize.trim()}
                className="w-full mt-4 py-4 bg-[var(--foreground)] text-[var(--background)] rounded-lg font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <RefreshCw size={20} className="animate-spin" />
                    Humanizando...
                  </>
                ) : (
                  <>
                    <Wand2 size={20} />
                    Humanizar Texto
                  </>
                )}
              </button>
            </div>

            {/* Output Panel */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Sparkles size={20} />
                  Texto Humanizado
                </h2>
                {humanizedText && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(humanizedText)}
                      className="p-2 hover:bg-[var(--secondary)] rounded-lg transition-colors"
                      title="Copiar"
                    >
                      {copied ? <Check size={18} className="text-[var(--success)]" /> : <Copy size={18} />}
                    </button>
                    <button
                      onClick={() => saveEssay(humanizedText, "Texto Humanizado")}
                      className="p-2 hover:bg-[var(--secondary)] rounded-lg transition-colors"
                      title="Salvar"
                    >
                      <Save size={18} />
                    </button>
                    <button
                      onClick={() => downloadText(humanizedText, "texto-humanizado")}
                      className="p-2 hover:bg-[var(--secondary)] rounded-lg transition-colors"
                      title="Baixar"
                    >
                      <Download size={18} />
                    </button>
                  </div>
                )}
              </div>

              <div className="min-h-[500px] bg-[var(--secondary)] rounded-lg p-4 overflow-auto">
                {isLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <RefreshCw size={40} className="animate-spin mx-auto mb-4 text-[var(--muted-foreground)]" />
                      <p className="text-[var(--muted-foreground)]">Humanizando seu texto...</p>
                    </div>
                  </div>
                ) : humanizedText ? (
                  <div className="whitespace-pre-wrap text-[var(--foreground)] leading-relaxed">{humanizedText}</div>
                ) : (
                  <div className="flex items-center justify-center h-full text-[var(--muted-foreground)]">
                    <div className="text-center">
                      <Wand2 size={48} className="mx-auto mb-4 opacity-50" />
                      <p>O texto humanizado aparecerá aqui</p>
                      <p className="text-sm mt-2">Cole seu texto e clique em humanizar</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Saved Essays Tab */}
        {activeTab === "salvos" && (
          <div className="animate-fade-in">
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                <Save size={20} />
                Redações Salvas
                <span className="ml-2 px-2 py-0.5 bg-[var(--secondary)] text-[var(--muted-foreground)] text-sm rounded-full">
                  {savedEssays.length}
                </span>
              </h2>

              {savedEssays.length === 0 ? (
                <div className="text-center py-16 text-[var(--muted-foreground)]">
                  <Save size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Nenhuma redação salva ainda</p>
                  <p className="text-sm mt-2">Gere uma redação e clique em salvar</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedEssays.map((essay) => (
                    <div
                      key={essay.id}
                      className="bg-[var(--secondary)] border border-[var(--border)] rounded-lg p-4 hover:border-[var(--ring)] transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-[var(--foreground)] line-clamp-1">{essay.title}</h3>
                          <div className="flex items-center gap-3 mt-1 text-sm text-[var(--muted-foreground)]">
                            <span className="flex items-center gap-1">
                              <Clock size={14} />
                              {new Date(essay.createdAt).toLocaleDateString("pt-BR")}
                            </span>
                            <span className="px-2 py-0.5 bg-[var(--muted)] rounded text-xs">
                              {VESTIBULARES.find((v) => v.id === essay.vestibular)?.name || essay.vestibular}
                            </span>
                            <span className="px-2 py-0.5 bg-[var(--muted)] rounded text-xs">
                              {TIPOS_TEXTO.find((t) => t.id === essay.type)?.name || essay.type}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => copyToClipboard(essay.content)}
                            className="p-2 hover:bg-[var(--muted)] rounded-lg transition-colors"
                            title="Copiar"
                          >
                            <Copy size={16} />
                          </button>
                          <button
                            onClick={() => downloadText(essay.content, essay.title)}
                            className="p-2 hover:bg-[var(--muted)] rounded-lg transition-colors"
                            title="Baixar"
                          >
                            <Download size={16} />
                          </button>
                          <button
                            onClick={() => deleteEssay(essay.id)}
                            className="p-2 hover:bg-[var(--destructive)]/20 text-[var(--destructive)] rounded-lg transition-colors"
                            title="Excluir"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-[var(--muted-foreground)] line-clamp-3">{essay.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--card)] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-[var(--muted-foreground)] text-sm">
              <Feather size={16} />
              <span>BahAjuda - Gerador de Redações Humanizadas</span>
            </div>
            <div className="text-[var(--muted-foreground)] text-sm">
              Powered by Google Gemini AI
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
