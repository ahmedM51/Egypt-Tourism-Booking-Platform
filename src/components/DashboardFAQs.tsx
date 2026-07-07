import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  Send, 
  Loader2, 
  BookOpen, 
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import faqDocs from '../data/faq_docs.json';

interface DashboardFAQsProps {
  showToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

const EN_FAQ_DATA = {
  categories: [
    {
      id: "booking-payment",
      title: "Booking & Payments",
      questions: [
        {
          question: "How do I confirm my booking on NilePath?",
          answer: "Confirming any booking requires a down payment of at least 25% of the total trip value. Payments can be made via credit card, mobile wallet (such as Vodafone Cash), or direct bank transfer. After payment, you must upload a copy of the payment receipt through the 'My Bookings' tab for the administration to review and confirm your booking, changing its status from 'Pending Verification' to 'Confirmed'."
        },
        {
          question: "What payment methods are available?",
          answer: "We currently support credit & debit cards (Visa / Mastercard), mobile wallets (Vodafone Cash, Etisalat Cash, Orange Cash), and direct bank transfers. The remaining balance can be paid in cash at our office or at the trip meeting point after the deposit has been verified."
        },
        {
          question: "What do the different booking statuses mean (Pending, Confirmed, Cancelled)?",
          answer: "'Pending Verification' means you requested a booking but we are waiting for you to upload your deposit receipt or for our administration to review it. 'Confirmed' means the deposit was received, receipt verified, and your seats are guaranteed. 'Cancelled' means the request was cancelled at your request or due to non-payment of the deposit within the specified period."
        }
      ]
    },
    {
      id: "cancellation-refund",
      title: "Cancellation & Refunds",
      questions: [
        {
          question: "What is the cancellation policy for group trips?",
          answer: "If cancelled 7 days or more before the departure time, you are eligible for a 100% refund of the deposit. If cancelled 3 to 6 days before, you get a 50% refund or can transfer the full amount as credit to your wallet for future trips. Cancellations made less than 48 hours before departure are non-refundable due to pre-committed hotel and transport bookings."
        },
        {
          question: "Are deposits refunded if NilePath cancels a trip?",
          answer: "Yes, fully 100%. In rare events where NilePath must cancel a trip due to weather, security, or not reaching the group minimum size, you will be notified immediately and offered a full refund to your original payment method, or the option to transfer your booking to another trip with an extra 10% discount."
        }
      ]
    },
    {
      id: "private-charter",
      title: "Private Custom Tours",
      questions: [
        {
          question: "What is included in the private charter vehicle pricing?",
          answer: "The price displayed on our private planning page includes: the luxury vehicle for your group, professional trained driver, fuel, highway fees, and road tolls between cities. It does not include entrance tickets to archaeological sites, meals, or tour guides unless specifically requested and coordinated with our customer support team."
        },
        {
          question: "What happens in case of a breakdown during a private tour?",
          answer: "Your safety is our top priority. In the unlikely event of any mechanical breakdown on the road, NilePath is committed to sending an identical or higher category backup vehicle immediately from our nearest support station, with NilePath fully covering all additional costs."
        }
      ]
    },
    {
      id: "discounts-children",
      title: "Children & Group Policies",
      questions: [
        {
          question: "Are there children discounts available?",
          answer: "Yes! Children under 6 years travel completely free of charge, provided they share seats with their parents in the bus (maximum one free child per family). Children between 6 and 12 years old receive a 50% discount and get a full dedicated seat of their own in the bus."
        },
        {
          question: "Do you offer group discounts?",
          answer: "Absolutely! We offer an automatic group discount starting from 10% up to 15% on select tourism programs for groups of 10 or more. For groups of 15+ passengers, you can request custom tailored travel itineraries at highly competitive rates outside of the standard schedule by using our Private Custom Charter form."
        }
      ]
    }
  ],
  generalRules: [
    "All passengers must carry a valid National ID card (or passports for non-Egyptian nationals) during travel.",
    "Please arrive at the meeting point at least 30 minutes before departure time to avoid missing your trip.",
    "Pets are not allowed on group trips to ensure comfort for all travelers, but can be accommodated on private tours with prior coordination.",
    "Smoking is strictly forbidden inside all group coaches and private vehicles during travel. Brief rest breaks are scheduled along the way."
  ]
};

export default function DashboardFAQs({ showToast }: DashboardFAQsProps) {
  const { language, isRtl } = useLanguage();
  const isAr = language === 'ar';

  // Choose content based on language
  const data = isAr ? faqDocs : EN_FAQ_DATA;

  // Accordion state
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>(data.categories[0].id);

  // AI Ask state
  const [customQuestion, setCustomQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const suggestedQuestions = isAr ? [
    "ما هي سياسة الأطفال؟",
    "كيف أسترد العربون عند إلغاء رحلتي؟",
    "هل السعر يشمل بوابات الرسوم السريعة؟",
    "كيف يتأكد حجزي المعلق؟"
  ] : [
    "What is the children discount policy?",
    "How can I refund deposit on cancellation?",
    "Does pricing include highway tolls?",
    "How does my pending booking get confirmed?"
  ];

  const handleAskAI = async (questionText: string) => {
    if (!questionText.trim()) return;
    
    setLoading(true);
    setAiAnswer(null);
    try {
      const res = await fetch('/api/faq/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: questionText, lang: language })
      });
      
      if (res.ok) {
        const result = await res.json();
        setAiAnswer(result.text);
        showToast(isAr ? 'تمت الإجابة بالذكاء الاصطناعي بنجاح ✨' : 'Answered by AI successfully ✨', 'success');
      } else {
        showToast(isAr ? 'فشل في توليد الإجابة. يرجى المحاولة لاحقاً.' : 'Failed to generate answer. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error asking FAQ AI:', error);
      showToast(isAr ? 'حدث خطأ في الاتصال بالخادم.' : 'Server connection error.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleQuestion = (qText: string) => {
    if (openQuestion === qText) {
      setOpenQuestion(null);
    } else {
      setOpenQuestion(qText);
    }
  };

  return (
    <div id="dashboard-faqs-section" className="bg-white border border-gray-200 rounded-3xl p-6 md:p-10 shadow-sm space-y-10" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* Header Banner */}
      <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-6`}>
        <div className={`space-y-1.5 ${isAr ? 'text-right' : 'text-left'}`}>
          <div className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-[11px] font-black px-2.5 py-0.5 rounded-full">
            <HelpCircle className="w-3.5 h-3.5" />
            {isAr ? 'الدعم والمعلومات الذكية' : 'Smart Support & Guidelines'}
          </div>
          <h3 className="text-xl md:text-2xl font-serif text-gray-900 font-extrabold">
            {isAr ? 'مركز الاستفسارات والسياسات المعتمدة' : 'Official Policy & FAQ Center'}
          </h3>
          <p className="text-xs text-gray-400">
            {isAr 
              ? 'اطلع على سياسات الحجز والإلغاء الرسمية أو تحاور مباشرة مع مرشدنا الذكي للحصول على إجابات فورية' 
              : 'Read official booking and refund terms, or ask our intelligent AI model for instant assistance'}
          </p>
        </div>
        
        <div className="flex items-center gap-2 bg-amber-50/40 border border-amber-100 p-2.5 rounded-2xl self-start md:self-auto">
          <Sparkles className="w-5 h-5 text-amber-600 animate-pulse" />
          <span className="text-xs text-amber-900 font-bold">
            {isAr ? 'مدعوم بموديلات Gemini Flash 3.5' : 'Powered by Gemini 1.5 Flash'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Static FAQs Categories & Accordions */}
        <div className="lg:col-span-7 space-y-6">
          <div className={`flex items-center gap-2 text-gray-800 font-black text-sm pb-1 border-b border-gray-50 ${isAr ? 'flex-row' : 'flex-row-reverse justify-end'}`}>
            <BookOpen className="w-4 h-4 text-amber-600" />
            <span>{isAr ? 'السياسات والأسئلة الشائعة الرسمية' : 'Official Guidelines & FAQs'}</span>
          </div>

          {/* Category Tabs */}
          <div className={`flex flex-wrap gap-2 ${isAr ? 'justify-start' : 'justify-start'}`}>
            {data.categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setOpenQuestion(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeCategory === cat.id 
                    ? 'bg-[#1A1A1A] text-white shadow-sm' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200/70'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>

          {/* Category Questions List */}
          <div className="space-y-3 pt-2">
            {data.categories
              .find(cat => cat.id === activeCategory)
              ?.questions.map((q, idx) => {
                const isOpen = openQuestion === q.question;
                return (
                  <div 
                    key={idx} 
                    className={`border rounded-2xl transition-all duration-300 overflow-hidden ${
                      isOpen 
                        ? 'border-amber-200 bg-amber-50/10 shadow-sm' 
                        : 'border-gray-100 hover:border-gray-200 bg-white'
                    }`}
                  >
                    <button
                      onClick={() => toggleQuestion(q.question)}
                      className={`w-full px-5 py-4 flex items-center justify-between font-bold text-xs sm:text-sm text-gray-800 focus:outline-none transition-colors cursor-pointer ${isAr ? 'text-right' : 'text-left'}`}
                    >
                      <span className="leading-snug">{q.question}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-amber-600 flex-shrink-0 mr-3" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0 mr-3" />
                      )}
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: "easeInOut" }}
                        >
                          <div className={`px-5 pb-5 pt-1 text-xs text-gray-600 leading-relaxed border-t border-gray-50/60 font-medium ${isAr ? 'text-right' : 'text-left'}`}>
                            {q.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
          </div>

          {/* Quick general rules notice */}
          <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl space-y-2">
            <div className={`flex items-center gap-1.5 text-[11px] font-bold text-gray-500 ${isAr ? 'flex-row' : 'flex-row-reverse justify-end'}`}>
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              <span>{isAr ? 'إرشادات عامة هامة طوال السفر:' : 'Important Travel Guidelines:'}</span>
            </div>
            <ul className={`list-disc list-inside space-y-1 text-[10px] text-gray-400 leading-relaxed ${isAr ? 'pr-1 text-right' : 'pl-1 text-left'}`}>
              {data.generalRules.map((rule, idx) => (
                <li key={idx}>{rule}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Side: Interactive AI Assistant Q&A Panel */}
        <div className="lg:col-span-5 bg-amber-50/20 border border-amber-100/60 rounded-3xl p-5 md:p-6 space-y-5">
          <div className={`flex items-center gap-2 border-b border-amber-100/50 pb-3 ${isAr ? 'flex-row' : 'flex-row-reverse'}`}>
            <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
              <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
            </div>
            <div className={isAr ? 'text-right' : 'text-left'}>
              <h4 className="text-xs font-black text-amber-900">
                {isAr ? 'مستشار السياسات والحجوزات الذكي' : 'Smart Policy Consultant'}
              </h4>
              <p className="text-[10px] text-amber-700">
                {isAr ? 'توليد إجابات دقيقة وموثوقة مبنية على مستندات نيل باث الرسمية' : 'Accurate answers generated from official NilePath documentation'}
              </p>
            </div>
          </div>

          {/* Suggested Prompts */}
          <div className="space-y-2">
            <span className={`text-[10px] text-gray-400 font-bold block ${isAr ? 'text-right' : 'text-left'}`}>
              {isAr ? 'اضغط على سؤال مقترح للتجربة:' : 'Tap a suggested question to try:'}
            </span>
            <div className={`flex flex-wrap gap-1.5 ${isAr ? 'justify-start' : 'justify-start'}`}>
              {suggestedQuestions.map((sq, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCustomQuestion(sq);
                    handleAskAI(sq);
                  }}
                  className={`bg-white hover:bg-amber-100/50 border border-amber-100 text-amber-900 text-[10px] px-2.5 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${isAr ? 'text-right' : 'text-left'}`}
                >
                  {sq}
                </button>
              ))}
            </div>
          </div>

          {/* Question Input Form */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleAskAI(customQuestion);
            }}
            className={`flex gap-2 relative mt-4 ${isAr ? 'flex-row' : 'flex-row'}`}
          >
            <input
              type="text"
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              placeholder={isAr ? 'اكتب استفسارك هنا (مثال: هل يمكنني استرداد العربون؟)...' : 'Ask your question here (e.g., Can I refund my deposit?)...'}
              disabled={loading}
              className={`flex-1 bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-amber-500 disabled:opacity-60 ${isAr ? 'text-right' : 'text-left'}`}
            />
            <button
              type="submit"
              disabled={loading || !customQuestion.trim()}
              className="bg-[#1A1A1A] hover:bg-amber-600 text-white p-2.5 rounded-xl flex items-center justify-center transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className={`w-4 h-4 ${isAr ? '' : 'rotate-180'}`} />
              )}
            </button>
          </form>

          {/* AI Answer Display Area */}
          <AnimatePresence mode="wait">
            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-white border border-amber-100 p-5 rounded-2xl flex flex-col items-center justify-center text-center space-y-2 py-8"
              >
                <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
                <span className="text-xs font-bold text-gray-500">
                  {isAr ? 'جاري قراءة السياسات وصياغة إجابة دقيقة...' : 'Reviewing policies & drafting an accurate response...'}
                </span>
              </motion.div>
            )}

            {!loading && aiAnswer && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-amber-200 rounded-2xl p-4 md:p-5 shadow-sm space-y-3"
              >
                <div className={`flex items-center gap-1.5 text-[10px] font-black text-[#C69C6D] ${isAr ? 'flex-row' : 'flex-row-reverse justify-end'}`}>
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{isAr ? 'الإجابة الذكية المعتمدة:' : 'Approved AI Answer:'}</span>
                </div>
                
                <p className={`text-xs text-gray-700 leading-relaxed whitespace-pre-line font-medium ${isAr ? 'text-right' : 'text-left'}`}>
                  {aiAnswer}
                </p>

                <div className={`bg-emerald-50 text-emerald-800 text-[9px] font-bold p-2 rounded-lg flex items-center gap-1 ${isAr ? 'flex-row' : 'flex-row-reverse justify-end'}`}>
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping flex-shrink-0" />
                  <span>
                    {isAr ? 'تستند هذه الإجابة بالكامل على الوثيقة الرسمية لسياسات نيل باث.' : 'This answer is fully based on official NilePath policies.'}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
