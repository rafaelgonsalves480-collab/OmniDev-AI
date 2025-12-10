import React, { useState, useRef, useEffect } from 'react';
import { Icons } from './components/Icon';
import ScreenCapture, { ScreenCaptureHandle } from './components/ScreenCapture';
import ChatInterface from './components/ChatInterface';
import CodePanel from './components/CodePanel';
import { ChatMessage } from './types';
import { analyzeScreenAndAssist } from './services/geminiService';

export default function App() {
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [latestCode, setLatestCode] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  
  // PWA Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  const screenCaptureRef = useRef<ScreenCaptureHandle>(null);

  useEffect(() => {
    // Check if running in standalone mode (PWA)
    const checkStandalone = () => {
      const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
      setIsStandalone(isStandaloneMode);
    };
    
    checkStandalone();
    window.matchMedia('(display-mode: standalone)').addEventListener('change', checkStandalone);

    // Listen for PWA install event
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      alert("Para instalar: Clique no menu do navegador (três pontos) e selecione 'Adicionar à Tela Inicial' ou 'Instalar App'.");
    }
  };

  const handleStartSession = () => {
    setIsSessionActive(true);
    setError(null);
  };

  const handleStopSession = () => {
    setIsSessionActive(false);
  };

  const handleStreamStart = (stream: MediaStream) => {
    // Session started successfully
    setMessages(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        role: 'model',
        text: 'Conectado! Estou vendo sua tela. O que vamos programar agora?',
        timestamp: new Date()
      }
    ]);
  };

  const handleStreamStop = () => {
    setIsSessionActive(false);
  };

  const handleUserMessage = async (text: string) => {
    if (isProcessing) return;

    // Add user message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsProcessing(true);
    setError(null);

    try {
      let responseText = "";
      let codeSnippet = undefined;

      if (isSessionActive && screenCaptureRef.current) {
        // Capture screen
        const base64Frame = screenCaptureRef.current.captureFrame();
        
        if (base64Frame) {
          // Send to Gemini Multimodal
          const result = await analyzeScreenAndAssist(base64Frame, text);
          responseText = result.text;
          codeSnippet = result.codeSnippet;
        } else {
            responseText = "Não consegui capturar a tela. Verifique se o compartilhamento está ativo.";
        }
      } else {
        // Fallback if no screen active
        responseText = "Por favor, inicie a sessão de tela para que eu possa ver seu código.";
      }

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date(),
        codeSnippet: codeSnippet
      };

      setMessages(prev => [...prev, aiMsg]);
      
      if (codeSnippet) {
        setLatestCode(codeSnippet);
      }

    } catch (err: any) {
      console.error(err);
      setError("Erro ao processar. Verifique sua API Key.");
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "Tive um problema ao analisar sua tela. Tente novamente.",
        timestamp: new Date()
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-omni-900 text-slate-200 font-sans selection:bg-omni-cyan selection:text-omni-900 flex flex-col">
      
      {/* Navbar */}
      <nav className="h-16 border-b border-slate-700 bg-omni-900/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-omni-cyan to-omni-purple flex items-center justify-center shadow-lg shadow-omni-cyan/20">
              <Icons.Eye size={20} className="text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">OmniDev <span className="text-omni-cyan">AI</span></span>
          </div>

          {!isStandalone && (
            <div className="hidden md:flex items-center gap-6">
              <button onClick={handleInstallClick} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
                  <Icons.Chrome size={16} />
                  Instalar no Chrome
              </button>
              <button onClick={handleInstallClick} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
                  <Icons.Smartphone size={16} />
                  App Android
              </button>
              <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-medium border border-slate-600 transition-all">
                  Documentação
              </button>
            </div>
          )}
          
          {/* Mobile Menu Button (Placeholder) */}
           {!isStandalone && (
            <div className="md:hidden">
                <button onClick={handleInstallClick} className="p-2 text-omni-cyan">
                  <Icons.Download size={24} />
                </button>
            </div>
           )}
        </div>
      </nav>

      {/* Main Content Grid */}
      <main className="flex-1 p-4 md:p-6 overflow-hidden max-w-[1600px] mx-auto w-full">
        
        {/* Error Banner */}
        {error && (
            <div className="mb-4 bg-red-500/10 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg flex items-center gap-2">
                <Icons.AlertCircle size={20} />
                {error}
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-8rem)]">
          
          {/* Left Column: Screen & Controls (7/12) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Screen Capture Area */}
            <div className="flex-1 min-h-[300px] lg:min-h-0">
               <ScreenCapture 
                  ref={screenCaptureRef}
                  isActive={isSessionActive}
                  onStreamStart={handleStreamStart}
                  onStreamStop={handleStreamStop}
                  onError={(msg) => setError(msg)}
               />
            </div>
            
            {/* Control Bar */}
            <div className="h-16 bg-omni-800 border border-slate-700 rounded-xl flex items-center justify-between px-6 shadow-lg">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={isSessionActive ? handleStopSession : handleStartSession}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-sm transition-all shadow-lg ${
                            isSessionActive 
                            ? 'bg-red-500/10 text-red-400 border border-red-500/50 hover:bg-red-500/20' 
                            : 'bg-omni-cyan text-omni-900 hover:bg-cyan-400'
                        }`}
                    >
                        {isSessionActive ? <Icons.Square size={16} fill="currentColor" /> : <Icons.Play size={16} fill="currentColor" />}
                        {isSessionActive ? 'Parar Visão' : 'Iniciar Sessão'}
                    </button>
                    
                    {isSessionActive && (
                        <div className="flex items-center gap-2 text-xs text-green-400 bg-green-900/20 px-3 py-1 rounded-full border border-green-900/50">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            IA Conectada
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-4 text-slate-400 text-sm">
                    <div className="flex items-center gap-2">
                        <Icons.Zap size={14} className="text-yellow-400" />
                        <span>Modo Auto: </span>
                        <span className="text-slate-500">Manual</span>
                    </div>
                </div>
            </div>
          </div>

          {/* Right Column: Chat & Code (5/12) */}
          <div className="lg:col-span-5 flex flex-col gap-4 h-full">
            <div className="flex-1 h-1/2 min-h-0">
               <ChatInterface 
                 messages={messages} 
                 isProcessing={isProcessing}
                 onSendMessage={handleUserMessage}
               />
            </div>
            <div className="flex-1 h-1/2 min-h-0">
                <CodePanel code={latestCode} />
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}