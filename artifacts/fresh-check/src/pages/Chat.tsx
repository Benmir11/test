import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { Camera, Check, Mic, Send, ScanLine } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function ChatPage() {
  const [view, setView] = useState<"chat" | "scan">("chat");
  const [messages, setMessages] = useState([
    { id: 1, sender: "bot", text: "Good morning! ☀️\nYou have 3 items expiring in the next 2 days:\n\n• Milk Tnuva 3% (1 day)\n• Tomatoes (2 days)\n• Achid Bread (2 days)\n\nWould you like me to find recipes for these?", suggestions: ["Yes, please!", "Got it ✓", "Remind me later"] }
  ]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages([...messages, { id: Date.now(), sender: "user", text: input }]);
    setInput("");
    
    // Mock bot response
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        sender: "bot", 
        text: "I've added that to your list. Anything else?" 
      }]);
    }, 1000);
  };

  return (
    <MobileContainer>
      <Header title={view === "chat" ? "Assistant" : "Scan Expiry"} />
      <Sidebar />
      
      {/* Top Toggle */}
      <div className="px-6 py-2 bg-background z-20">
        <div className="flex bg-card rounded-full p-1 border border-white/5">
          <button 
            onClick={() => setView("chat")}
            className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${view === "chat" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground"}`}
          >
            Chatbot
          </button>
          <button 
            onClick={() => setView("scan")}
            className={`flex-1 py-2 rounded-full text-sm font-bold transition-all flex items-center justify-center gap-2 ${view === "scan" ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground"}`}
          >
            <ScanLine className="w-4 h-4" /> Scan Date
          </button>
        </div>
      </div>

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <AnimatePresence mode="wait">
          {view === "chat" ? (
            <motion.div 
              key="chat"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col pb-24"
            >
              <div className="flex-1 overflow-y-auto p-4 space-y-6 hide-scrollbar">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                    <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-lg bg-card border border-white/10 shadow-sm">
                      {msg.sender === 'bot' ? '🍋' : '👤'}
                    </div>
                    <div className="space-y-3">
                      <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.sender === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-card border border-white/5 rounded-tl-sm'}`}>
                        {msg.text.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                      </div>
                      
                      {msg.suggestions && (
                        <div className="flex flex-wrap gap-2">
                          {msg.suggestions.map((sug, i) => (
                            <button 
                              key={i} 
                              onClick={() => { setInput(sug); handleSend(); }}
                              className={`text-xs font-semibold px-4 py-2 rounded-full border ${i === 0 ? 'bg-primary/20 text-primary border-primary/30' : 'bg-card text-white/80 border-white/10'}`}
                            >
                              {sug}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <div className="p-4 bg-background border-t border-white/5">
                <div className="flex items-center gap-2 bg-card border border-white/10 rounded-full p-2 pr-2 shadow-lg">
                  <button onClick={() => setView("scan")} className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:bg-white/5 transition-colors">
                    <Camera className="w-5 h-5" />
                  </button>
                  <input 
                    type="text" 
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                    placeholder="Type a message..."
                    className="flex-1 bg-transparent border-none text-sm focus:outline-none text-white placeholder:text-white/30"
                  />
                  {input ? (
                    <button onClick={handleSend} className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-md transition-transform active:scale-95">
                      <Send className="w-4 h-4 ml-1" />
                    </button>
                  ) : (
                    <button className="w-10 h-10 rounded-full flex items-center justify-center text-muted-foreground hover:bg-white/5 transition-colors">
                      <Mic className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="scan"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex-1 flex flex-col bg-black relative pb-24"
            >
              {/* Camera Viewfinder Mock */}
              {/* Using Unsplash for realistic product scanning feel */}
              {/* scanner holding milk carton */}
              <img src="https://images.unsplash.com/photo-1550583724-b2692b85b150?w=800&h=1200&fit=crop" className="absolute inset-0 w-full h-full object-cover opacity-50" alt="camera view" />
              
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-64 h-48 border-2 border-primary/50 relative">
                  <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-primary"></div>
                  <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-primary"></div>
                  <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-primary"></div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-primary"></div>
                  {/* Scanning laser line */}
                  <motion.div 
                    animate={{ top: ["0%", "100%", "0%"] }}
                    transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                    className="absolute left-0 right-0 h-0.5 bg-primary shadow-[0_0_15px_rgba(44,182,138,1)]"
                  />
                </div>
              </div>

              {/* Detected Product Card */}
              <div className="absolute bottom-24 left-4 right-4 bg-card/90 backdrop-blur-xl border border-white/10 rounded-3xl p-5 shadow-2xl">
                <div className="text-xs font-bold text-primary tracking-wider mb-3">PRODUCT DETECTED</div>
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-3xl">🥛</div>
                  <div>
                    <h3 className="font-bold text-lg">Tnuva Milk 3%</h3>
                    <p className="text-sm text-red-400 font-medium">Expires: 12/05/2025 (2 days)</p>
                  </div>
                </div>
                
                <div className="flex gap-2 mb-5">
                  <button className="flex-1 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-sm">🧊 Fridge</button>
                  <button className="flex-1 py-2 rounded-xl bg-black/40 text-white font-bold text-sm border border-white/10">📦 Pantry</button>
                </div>

                <button className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/25">
                  <Check className="w-5 h-5" /> Save to Storage
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <BottomNav />
    </MobileContainer>
  );
}
