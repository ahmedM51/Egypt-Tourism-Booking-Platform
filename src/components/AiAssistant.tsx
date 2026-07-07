import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  Send, 
  Sparkles, 
  Bot, 
  User as UserIcon, 
  Compass, 
  ArrowLeft,
  X,
  Plus
} from 'lucide-react';
import { ChatMessage } from '../types/tourism';

interface AiAssistantProps {
  chatMessages: ChatMessage[];
  chatLoading: boolean;
  onSendChatMessage: (text: string) => Promise<void>;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

const SUGGESTED_PROMPTS = [
  'ماذا أفعل في واحة سيوة الغامضة؟ 🌴',
  'حدثني عن معابد الفراعنة ووادي الملوك بالأقصر 👑',
  'أريد تخطيط رحلة خاصة عائلية لـ دهب بمركبة SUV 🚗',
  'ما هي شروط الحجز وكيف أدفع بفودافون كاش؟ 💳'
];

export default function AiAssistant({ 
  chatMessages, 
  chatLoading, 
  onSendChatMessage, 
  showToast 
}: AiAssistantProps) {
  
  const [chatInput, setChatInput] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, chatLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    
    const text = chatInput.trim();
    setChatInput('');
    onSendChatMessage(text);
  };

  const handleSuggestionClick = (prompt: string) => {
    if (chatLoading) return;
    onSendChatMessage(prompt);
  };

  return (
    <div className="space-y-8 animate-fade-in" id="ai-assistant">
      
      {/* Intro block */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 max-w-2xl text-right md:order-2" dir="rtl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-200 rounded-md text-xs font-semibold text-amber-700 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            مرشدك السياحي الشخصي المدعوم بالذكاء الاصطناعي
          </div>
          <h2 className="text-2xl md:text-3.5xl font-serif font-bold text-gray-900 leading-tight">
            NilePath Smart AI Tour Guide
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            التقِ بمساعدنا الرقمي الخبير بمعالم مصر والواحات والصحاري. يستجيب بلهجة مصرية ودودة ويرشدك إلى أفضل الخطط والتسعيرات بدقة فورية.
          </p>
        </div>
        <div className="bg-[#1A1A1A] text-white rounded-xl p-4 flex items-center gap-4 md:order-1">
          <Bot className="w-10 h-10 text-amber-400 flex-shrink-0 animate-bounce" />
          <div className="text-xs">
            <span className="font-bold text-amber-400 block font-serif italic">"يا هلا بيك يا صاحبي!"</span>
            أنا متاح دائماً على مدار الـ 24 ساعة للإجابة عن أسئلتك وتوفير معلومات دقيقة عن المسافات والطبيعة الجغرافية.
          </div>
        </div>
      </div>

      {/* Chat Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch h-[550px]">
        
        {/* Left Side: Sugesstion Chips / Prompt Panel (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-3 text-right" dir="rtl">
            <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2 justify-end">
              <span>مواضيع مقترحة للنقاش</span>
              <Compass className="w-4 h-4 text-amber-600 animate-spin-slow" />
            </h4>
            <p className="text-xs text-gray-400 leading-relaxed">
              اضغط على أي من الأسئلة الأكثر شيوعاً بالأسفل للتحاور مباشرة مع المساعد الذكي والحصول على خطة سياحية متكاملة لرحلتك القادمة.
            </p>
          </div>

          <div className="flex flex-col gap-2.5" dir="rtl">
            {SUGGESTED_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(prompt)}
                disabled={chatLoading}
                className="text-right p-3 bg-gray-50 hover:bg-amber-50 hover:border-amber-400 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:text-amber-950 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="p-4 bg-amber-50/40 rounded-xl border border-amber-100 text-[11px] text-[#1A1A1A] leading-relaxed text-right" dir="rtl">
            💡 <span className="font-bold text-amber-800">تنويه ذكي:</span> يستطيع المساعد الذكي تحويل لغة النقاش للغة الإنجليزية والفرنسية والروسية فوراً بمجرد طلبت منه ذلك!
          </div>
        </div>

        {/* Right Side: Visual Chat Frame (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden h-full">
          
          {/* Header */}
          <div className="p-4 border-b border-gray-100 bg-[#FBFBFA]/80 backdrop-blur flex justify-between items-center" dir="rtl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center relative">
                <Bot className="w-5 h-5 text-amber-700" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white animate-pulse"></span>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold text-gray-900">مساعد نيل باث الذكي</div>
                <div className="text-[9px] text-gray-400 uppercase tracking-wider font-mono">NilePath AI Assistant Agent</div>
              </div>
            </div>

            <span className="text-[10px] font-mono font-bold bg-[#1A1A1A] text-white px-2.5 py-1 rounded">
              GEMINI MODEL ACTIVE
            </span>
          </div>

          {/* Chat Bubble Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
            {chatMessages.map((msg) => {
              const isAi = msg.role === 'model';
              return (
                <div 
                  key={msg.id} 
                  className={`flex ${isAi ? 'justify-start' : 'justify-end'} animate-slide-in`}
                >
                  <div className={`flex items-start gap-3 max-w-[80%] ${isAi ? 'flex-row' : 'flex-row-reverse'}`}>
                    
                    {/* Avatar icon */}
                    <div className={`w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 ${
                      isAi 
                        ? 'bg-amber-100 border-amber-200 text-amber-700' 
                        : 'bg-gray-100 border-gray-200 text-gray-600'
                    }`}>
                      {isAi ? <Bot className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                    </div>

                    {/* Chat Bubble content */}
                    <div className="space-y-1">
                      <div className={`p-4 rounded-2xl text-xs sm:text-sm font-medium leading-relaxed ${
                        isAi 
                          ? 'bg-white text-gray-800 rounded-tl-none border border-gray-100 shadow-sm text-right' 
                          : 'bg-[#1A1A1A] text-white rounded-tr-none text-right'
                      }`} dir="rtl">
                        {msg.text}
                      </div>
                      <div className={`text-[9px] text-gray-400 font-mono ${isAi ? 'text-left' : 'text-right'}`}>
                        {msg.timestamp}
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}

            {chatLoading && (
              <div className="flex justify-start">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-amber-600 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-amber-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-2 h-2 bg-amber-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold" dir="rtl">جاري التفكير والتوجيه...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Form Action input bar */}
          <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-gray-100 flex gap-3" dir="rtl">
            <input 
              type="text" 
              placeholder="اكتب سؤالك للمساعد الذكي هنا..."
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={chatLoading}
            />
            <button 
              type="submit"
              disabled={!chatInput.trim() || chatLoading}
              className="bg-[#1A1A1A] hover:bg-amber-600 text-white p-3 rounded-xl transition-all duration-200 disabled:opacity-50 flex items-center justify-center"
            >
              <Send className="w-4 h-4 transform -rotate-180" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}
