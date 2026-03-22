import { useState, useRef, useEffect, useCallback } from 'react';
import { Bot, Send, X, MessageSquare, Zap, Loader2, ChevronRight, ShieldCheck } from 'lucide-react';
import { formatPriceFull } from '../lib/formatters';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestions?: string[];
  relatedListings?: RelatedListing[];
  intent?: string;
  timestamp: Date;
}

interface RelatedListing {
  id: string;
  title: string;
  price: number;
  year: number;
  brand: string;
  model: string;
  is_opportunity: boolean;
  opportunity_score: number;
  discount_percentage: number;
  confidence_score?: number;
  market_fit_score?: number;
}

interface AiAssistantProps {
  onSelectListing?: (listingId: string) => void;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export function AiAssistant({ onSelectListing }: AiAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const buildSessionHistory = useCallback(() => {
    return messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
      intent: m.intent,
    }));
  }, [messages]);

  const openChat = () => {
    setIsOpen(true);
    if (!hasGreeted) {
      setHasGreeted(true);
      sendMessage('Hola', true);
    }
  };

  const sendMessage = async (text: string, isAutoGreet = false) => {
    const userMsg = text.trim();
    if (!userMsg) return;

    if (!isAutoGreet) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), role: 'user', content: userMsg, timestamp: new Date() },
      ]);
    }

    setInput('');
    setIsLoading(true);

    try {
      const sessionHistory = isAutoGreet ? [] : buildSessionHistory();
      const res = await fetch(`${SUPABASE_URL}/functions/v1/ai-assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify({
          message: userMsg,
          session_history: sessionHistory,
        }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.response || 'No pude procesar tu consulta.',
          suggestions: data.suggestions || [],
          relatedListings: data.relatedListings || [],
          intent: data.intent,
          timestamp: new Date(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: 'Hubo un error de conexion. Intenta de nuevo.',
          suggestions: ['Mostrame oportunidades', 'Hola'],
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const renderContent = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, li) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <span key={li}>
          {li > 0 && <br />}
          {parts.map((part, pi) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={pi} className="font-bold text-gray-900">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            return <span key={pi}>{part}</span>;
          })}
        </span>
      );
    });
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={openChat}
          className="fixed bottom-6 right-6 z-50 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-2xl shadow-2xl shadow-blue-300/40 transition-all duration-300 hover:scale-105 group"
        >
          <div className="relative">
            <Bot className="w-7 h-7" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-blue-600 animate-pulse" />
          </div>
          <span className="absolute bottom-full right-0 mb-3 bg-gray-900 text-white text-xs font-semibold px-3 py-2 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            Asistente IA 24/7
          </span>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[400px] max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-3rem)] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col animate-slide-up overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-5 py-4 flex items-center gap-3 shrink-0">
            <div className="bg-white/20 p-2 rounded-xl">
              <Bot className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-sm">Asistente AutoOportunidades</h3>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-[11px] text-blue-100">En linea 24/7</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide bg-gray-50">
            {messages.map((msg) => (
              <div key={msg.id}>
                {msg.role === 'user' ? (
                  <div className="flex justify-end">
                    <div className="bg-blue-600 text-white rounded-2xl rounded-br-md px-4 py-2.5 max-w-[85%] text-sm">
                      {msg.content}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex gap-2.5">
                      <div className="bg-blue-100 p-1.5 rounded-lg h-fit shrink-0">
                        <Bot className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="bg-white rounded-2xl rounded-tl-md px-4 py-3 max-w-[90%] shadow-sm border border-gray-100">
                        <p className="text-sm text-gray-700 leading-relaxed">
                          {renderContent(msg.content)}
                        </p>
                      </div>
                    </div>

                    {msg.relatedListings && msg.relatedListings.length > 0 && (
                      <div className="ml-9 space-y-2">
                        {msg.relatedListings.slice(0, 3).map((listing) => (
                          <button
                            key={listing.id}
                            onClick={() => onSelectListing?.(listing.id)}
                            className="w-full text-left bg-white rounded-xl p-3 border border-gray-100 hover:border-blue-200 hover:shadow-sm transition-all group/card"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-gray-900 truncate group-hover/card:text-blue-700 transition-colors">
                                  {listing.brand} {listing.model} {listing.year}
                                </p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <p className="text-sm font-extrabold text-gray-900">
                                    {formatPriceFull(listing.price)}
                                  </p>
                                  {listing.confidence_score != null && listing.confidence_score > 0 && (
                                    <span className="text-[9px] font-semibold text-gray-400 flex items-center gap-0.5">
                                      <ShieldCheck className="w-2.5 h-2.5" />
                                      {Math.round(listing.confidence_score)}%
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0 ml-2">
                                {listing.is_opportunity && (
                                  <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <Zap className="w-3 h-3" />
                                    -{Math.round(listing.discount_percentage)}%
                                  </span>
                                )}
                                <ChevronRight className="w-4 h-4 text-gray-300 group-hover/card:text-blue-500 transition-colors" />
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="ml-9 flex flex-wrap gap-2">
                        {msg.suggestions.map((sug, i) => (
                          <button
                            key={i}
                            onClick={() => sendMessage(sug)}
                            disabled={isLoading}
                            className="bg-white border border-gray-200 hover:border-blue-300 hover:bg-blue-50 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full transition-all disabled:opacity-50"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-2.5">
                <div className="bg-blue-100 p-1.5 rounded-lg h-fit shrink-0">
                  <Bot className="w-4 h-4 text-blue-600" />
                </div>
                <div className="bg-white rounded-2xl rounded-tl-md px-4 py-3 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analizando mercado...
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {messages.length === 0 && !isLoading && (
            <div className="px-4 pb-3 bg-gray-50">
              <p className="text-xs text-gray-400 mb-2 font-medium">Preguntas frecuentes:</p>
              <div className="flex flex-wrap gap-2">
                {['Mejores oportunidades', 'Busco camioneta', 'Tengo 15 millones'].map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="bg-white border border-gray-200 hover:border-blue-300 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-full transition-all"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-gray-100 shrink-0"
          >
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Preguntame sobre vehiculos..."
                  disabled={isLoading}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all disabled:opacity-50"
                />
              </div>
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white p-2.5 rounded-xl transition-all disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
