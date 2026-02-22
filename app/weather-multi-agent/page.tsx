"use client";
import { useRef, useState } from "react";
import { Send } from "lucide-react";

export default function MultiAgentWeather() {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 滚动到底部
  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg = { id: Date.now() + "", role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    scrollToBottom();

    try {
      const res = await fetch("/api/weather-multi-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      });
      if (!res.body) throw new Error("No response body");
      const reader = res.body.getReader();
      let aiMsg = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        aiMsg += new TextDecoder().decode(value);
        setMessages((prev) => {
          if (prev[prev.length - 1]?.role === "assistant") {
            return [...prev.slice(0, -1), { ...prev[prev.length - 1], content: aiMsg }];
          } else {
            return [...prev, { id: Date.now() + "-ai", role: "assistant", content: aiMsg }];
          }
        });
        scrollToBottom();
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + "-err", role: "assistant", content: "エラーが発生しました。" },
      ]);
    } finally {
      setIsLoading(false);
      scrollToBottom();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* ヘッダー */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
              <span className="text-2xl">☀️</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-800">多Agent 天気照会</h1>
          </div>
          <p className="text-gray-600">都市名を入力して、複数AIが協力して天気を説明します</p>
        </div>

        {/* メインチャットエリア */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col" style={{ height: "500px" }}>
          {/* チャット履歴エリア */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-white to-blue-50">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="text-6xl mb-4">🌤️</div>
                  <p className="text-gray-400 text-lg">都市名を入力して検索を始めましょう</p>
                  <p className="text-gray-300 text-sm mt-2">例: 「東京の天気」「北京の天気」</p>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fadeIn`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-3 rounded-2xl ${
                      msg.role === "user"
                        ? "bg-gradient-to-r from-green-400 to-blue-400 text-white rounded-br-none"
                        : "bg-gray-200 text-gray-800 rounded-bl-none"
                    }`}
                  >
                    <p className="text-sm font-medium mb-1 opacity-75">
                      {msg.role === "user" ? "👤 あなた" : "🤖 多Agentアシスタント"}
                    </p>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
            {/* ローディング表示 */}
            {isLoading && (
              <div className="flex justify-start animate-fadeIn">
                <div className="bg-gray-200 text-gray-800 px-4 py-3 rounded-2xl rounded-bl-none">
                  <div className="flex gap-2 items-center">
                    <span className="text-sm font-medium">🤖 多Agentが協力中</span>
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                      <span className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                      <span className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 入力エリア */}
          <div className="bg-white border-t border-gray-100 p-4">
            <form onSubmit={handleSubmit} className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={handleInputChange}
                placeholder="都市名を入力してください... （例: 東京、北京、ニューヨーク）"
                className="flex-1 px-4 py-3 bg-gray-50 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all placeholder-gray-400 text-sm"
                disabled={isLoading}
                onKeyDown={e => { if (e.key === 'Enter' && !isLoading) handleSubmit(e); }}
              />
              <button
                type="submit"
                className="px-6 py-3 bg-gradient-to-r from-green-400 to-blue-400 text-white font-medium rounded-full hover:shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                disabled={isLoading || input.trim() === ''}
              >
                <Send size={18} className="hidden sm:block" />
                <span className="text-sm">送信</span>
              </button>
            </form>
          </div>
        </div>

        {/* フッター */}
        <div className="text-center mt-8 text-gray-600 text-sm">
          <p>✨ Powered by OpenAI + Vercel AI SDK</p>
        </div>
      </div>

      {/* グローバルアニメーション */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-in-out;
        }
        .animate-bounce {
          animation: bounce 1s infinite;
        }
        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }
      `}</style>
    </div>
  );
}