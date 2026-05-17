"use client";

import { useState, useRef, useEffect } from "react";
import axios from "axios";

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ sender: "user" | "bot"; text: string }[]>([
    { sender: "bot", text: "Halo! Saya BilhaqBot 🤖. Ketik '/menu' untuk melihat opsi bantuan." }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = inputText;
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setInputText("");
    setLoading(true);

    try {
      // Call Next.js Proxy (works globally)
      const res = await axios.post("/api/chat", {
        message: userMsg
      });
      
      setMessages((prev) => [...prev, { sender: "bot", text: res.data.response }]);
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages((prev) => [...prev, { sender: "bot", text: "Maaf, server chatbot sedang offline. Hubungi admin via WA ya!" }]);
    } finally {
      setLoading(false);
    }
  };

  const [showSuggestions, setShowSuggestions] = useState(false);

  const commands = [
    { cmd: "/menu", desc: "Daftar Perintah" },
    { cmd: "/layanan", desc: "Cek Layanan" },
    { cmd: "/harga", desc: "Info Harga" },
    { cmd: "/skripsi", desc: "Jasa Skripsi" },
    { cmd: "/bayar", desc: "Cara Bayar" },
    { cmd: "/garansi", desc: "Garansi Revisi" },
    { cmd: "/kontak", desc: "Hubungi Admin" },
    { cmd: "/teknologi", desc: "Tech Stack" },
    { cmd: "/lokasi", desc: "Lokasi Kami" },
  ];

  const filteredCommands = commands.filter(c => c.cmd.toLowerCase().includes(inputText.toLowerCase()));

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     const val = e.target.value;
     setInputText(val);
     if (val.startsWith("/")) {
        setShowSuggestions(true);
     } else {
        setShowSuggestions(false);
     }
  };

  const handleSelectCommand = (cmd: string) => {
      setInputText(cmd);
      setShowSuggestions(false);
      // Optional: Auto send
      // handleSendMessage(); 
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-4">
      
      {/* Chat Window */}
      {isOpen && (
        <div className="w-[calc(100vw-2rem)] sm:w-96 h-[70vh] sm:h-[500px] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300 relative">
          
          {/* Header */}
          <div className="bg-primary p-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <div className="bg-white/20 p-1.5 rounded-full">
                <span className="material-symbols-outlined text-[20px]">smart_toy</span>
              </div>
              <div>
                <h3 className="font-bold text-sm">Bilhaq Assistant</h3>
                <p className="text-xs text-white/80">Online • Python AI</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1 rounded-full transition-colors">
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-900/50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                    msg.sender === "user"
                      ? "bg-primary text-white rounded-br-none"
                      : "bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-600 rounded-bl-none shadow-sm"
                  }`}
                >
                  {msg.text.split('\n').map((line, i) => (
                    <p key={i} className="min-h-[1.2em]">
                      {line.split(/(\*\*.*?\*\*)/).map((part, j) => {
                        // Bold parsing
                        if (part.startsWith('**') && part.endsWith('**')) {
                          return <strong key={j}>{part.slice(2, -2)}</strong>;
                        }
                        // URL parsing within regular text
                        return part.split(/(https?:\/\/[^\s]+)/).map((subPart, k) => {
                           if (subPart.match(/(https?:\/\/[^\s]+)/)) {
                               return (
                                   <a 
                                     key={k} 
                                     href={subPart} 
                                     target="_blank" 
                                     rel="noopener noreferrer"
                                     className="text-blue-600 dark:text-blue-400 underline hover:no-underline font-bold break-all"
                                   >
                                     Chat via WhatsApp
                                   </a>
                               );
                           }
                           return subPart;
                        });
                      })}
                    </p>
                  ))}
                </div>
              </div>
            ))}
            {loading && (
               <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-700 px-4 py-3 rounded-2xl rounded-bl-none shadow-sm border border-slate-200 dark:border-slate-600">
                    <div className="flex gap-1">
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </div>
                  </div>
               </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions Popup */}
          {showSuggestions && inputText.startsWith("/") && (
              <div className="absolute bottom-[70px] left-4 right-4 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden max-h-48 overflow-y-auto z-10 animate-in slide-in-from-bottom-2">
                 {filteredCommands.length > 0 ? (
                     filteredCommands.map((c) => (
                         <button
                            key={c.cmd}
                            onClick={() => handleSelectCommand(c.cmd)}
                            className="w-full text-left px-4 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-between group transition-colors"
                         >
                            <span className="font-mono text-primary font-bold text-xs bg-primary/10 px-2 py-0.5 rounded">{c.cmd}</span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">{c.desc}</span>
                         </button>
                     ))
                 ) : (
                    <div className="p-3 text-center text-xs text-slate-400">Perintah tidak ditemukan</div>
                 )}
              </div>
          )}

          {/* Input Area */}
          <div className="p-3 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700">
            <form onSubmit={(e) => {
                setShowSuggestions(false);
                handleSendMessage(e);
            }} className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                    if (e.key === 'Escape') setShowSuggestions(false);
                }}
                placeholder="Ketik '/' untuk menu..."
                className="flex-1 px-4 py-2 text-sm bg-slate-100 dark:bg-slate-900 border-none rounded-full focus:ring-2 focus:ring-primary focus:outline-none dark:text-white"
                autoComplete="off"
              />
              <button
                type="submit"
                disabled={loading || !inputText.trim()}
                className="bg-primary text-white p-2 rounded-full hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">send</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`${
            isOpen ? "scale-0 opacity-0" : "scale-100 opacity-100"
        } transition-all duration-300 bg-primary text-white p-4 rounded-full shadow-lg hover:shadow-primary/50 hover:bg-primary-dark flex items-center justify-center group`}
      >
        <span className="material-symbols-outlined text-[28px] group-hover:animate-pulse">chat</span>
        
        {/* Notification Badge */}
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span>
        </span>
      </button>
    </div>
  );
}
