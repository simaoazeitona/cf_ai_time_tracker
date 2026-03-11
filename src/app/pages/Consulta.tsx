import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Send, Bot, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

/**
 * Interface defining the structure of a chat message.
 */
interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: number;
}

export default function Consulta() {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // State variables for chat management
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I am the Cloudflare AI Assistant (powered by Llama 3.3). How can I help you analyze your tracked hours today?',
      sender: 'bot',
      timestamp: Date.now()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Deployed Cloudflare Worker API URL
  const API_URL = 'https://timetracker.simao-azeitona.workers.dev';

  /**
   * Automatically scrolls the chat window to the latest message.
   */
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  /**
   * Communicates with the Cloudflare Worker API to get the Llama 3.3 response.
   * @param userMessage - The query typed by the user.
   * @returns The AI's generated response string.
   */
  const askCloudflareAI = async (userMessage: string) => {
    try {
      const response = await fetch(`${API_URL}/api/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          question: userMessage,
          userId: user?.email || 'user@demo.com'
        })
      });

      if (!response.ok) throw new Error('API Request Failed');
      
      const data = await response.json();
      return data.response || "I'm sorry, I was unable to generate a response at this time.";
    } catch (error) {
      console.error("Fetch Error:", error);
      return "Connection error to Cloudflare Workers AI. Please try again later.";
    }
  };

  /**
   * Handles the submission of a new user message.
   * Updates UI, triggers the AI fetch, and appends the bot's reply.
   */
  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: Date.now()
    };

    // Append user message to UI
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Fetch response from Cloudflare Worker
    const botResponseText = await askCloudflareAI(userMessage.text);

    const botResponse: Message = {
      id: (Date.now() + 1).toString(),
      text: botResponseText,
      sender: 'bot',
      timestamp: Date.now()
    };
      
    // Append bot message to UI
    setMessages(prev => [...prev, botResponse]);
    setIsTyping(false);
  };

  /**
   * Allows sending a message by pressing the Enter key.
   */
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-[#051020] flex flex-col">
      {/* Header Section */}
      <motion.header initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-[#0a1a2e] border-b border-white/5 p-4 sticky top-0 z-10 backdrop-blur-lg bg-opacity-90">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => navigate('/')} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#FAFAFA] transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0051C3] to-[#0066e8] flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg text-white font-medium">Assistant (Llama 3.3)</h1>
              <p className="text-xs text-[#FAFAFA]/60">Powered by Cloudflare Workers AI</p>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="max-w-4xl mx-auto space-y-4">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div key={message.id} initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: index * 0.05 }} className={`flex gap-3 ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${message.sender === 'user' ? 'bg-gradient-to-br from-[#F38020] to-[#ff9d4d]' : 'bg-gradient-to-br from-[#0051C3] to-[#0066e8]'}`}>
                  {message.sender === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
                </div>
                <motion.div whileHover={{ scale: 1.02 }} className={`max-w-[70%] px-4 py-3 rounded-2xl ${message.sender === 'user' ? 'bg-[#F38020] text-white rounded-tr-sm shadow-lg shadow-[#F38020]/10' : 'bg-[#0a1a2e] text-[#FAFAFA] rounded-tl-sm border border-white/5'}`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
                  <p className={`text-xs mt-1 ${message.sender === 'user' ? 'text-white/70' : 'text-[#FAFAFA]/40'}`}>
                    {new Date(message.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </motion.div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          <AnimatePresence>
            {isTyping && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0051C3] to-[#0066e8] flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="bg-[#0a1a2e] px-4 py-3 rounded-2xl rounded-tl-sm border border-white/5">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div key={i} animate={{ y: [0, -8, 0], opacity: [0.5, 1, 0.5] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }} className="w-2 h-2 bg-[#0051C3] rounded-full" />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Field Section */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#0a1a2e] border-t border-white/5 p-4 backdrop-blur-lg bg-opacity-90">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-2">
            <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyPress={handleKeyPress} placeholder="Ask about your tracked hours..." className="flex-1 bg-[#051020] text-white px-4 py-3 rounded-xl border border-white/10 focus:border-[#0051C3] focus:outline-none transition-colors placeholder:text-[#FAFAFA]/40" />
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleSendMessage} disabled={!inputValue.trim() || isTyping} className="bg-gradient-to-br from-[#0051C3] to-[#0066e8] hover:from-[#0046a8] hover:to-[#0051C3] text-white px-6 py-3 rounded-xl transition-all duration-300 disabled:opacity-50 flex items-center justify-center shadow-lg shadow-[#0051C3]/20">
              <Send className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}