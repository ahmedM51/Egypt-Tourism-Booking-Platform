import React, { useState } from 'react';
import { 
  Star, 
  Sparkles, 
  MessageSquare, 
  CheckCircle, 
  AlertCircle, 
  X, 
  Plus, 
  Info,
  Calendar,
  Smile,
  Meh,
  Frown
} from 'lucide-react';
import { Review, User } from '../types/tourism';

interface ReviewsSectionProps {
  reviews: Review[];
  currentUser: User | null;
  onAddReview: (comment: string, rating: number) => Promise<void>;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  onShowAuth: () => void;
}

export default function ReviewsSection({ 
  reviews, 
  currentUser, 
  onAddReview, 
  showToast, 
  onShowAuth 
}: ReviewsSectionProps) {
  
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onShowAuth();
      showToast('يرجى تسجيل الدخول أو التسجيل لكتابة تقييم ومراجعته بالذكاء الاصطناعي', 'info');
      return;
    }
    if (!newComment.trim()) {
      showToast('الرجاء كتابة محتوى التعليق أولاً', 'error');
      return;
    }

    setSubmittingReview(true);
    try {
      await onAddReview(newComment, newRating);
      setNewComment('');
      setNewRating(5);
    } catch (e) {
      showToast('فشل تحليل أو حفظ التعليق الجديد', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Statistics
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  const sentimentStats = {
    positive: reviews.filter(r => r.sentiment === 'positive').length,
    neutral: reviews.filter(r => r.sentiment === 'neutral').length,
    negative: reviews.filter(r => r.sentiment === 'negative').length,
  };

  return (
    <div className="space-y-8 animate-fade-in" id="reviews-section">
      
      {/* Overview Block */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-sm flex flex-col md:flex-row justify-between items-stretch gap-6">
        
        {/* Left Stats card */}
        <div className="bg-[#FBFBFA] border border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-3 md:w-64">
          <span className="text-3xl sm:text-5xl font-serif font-extrabold text-gray-900">{averageRating}</span>
          <div className="flex items-center gap-0.5 text-amber-500">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star key={idx} className="w-4 h-4 fill-amber-500" />
            ))}
          </div>
          <p className="text-xs text-gray-400 font-bold" dir="rtl">
            مبني على {reviews.length} تقييم حقيقي من مسافرينا
          </p>
        </div>

        {/* Middle: Arabic info */}
        <div className="flex-1 space-y-3 text-right" dir="rtl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-200 rounded-md text-xs font-semibold text-amber-700 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            نظام تقييم المسافرين الذكي (Gemini Analytics)
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-gray-900 leading-tight">
            Smart Traveler Reviews Feed
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
            جميع التقييمات المدخلة تمر فورياً عبر خوارزميات محرك <span className="font-mono text-amber-600 font-bold">Gemini 3.5 Flash</span> لتحليل نبرة العميل (Positive/Neutral/Negative) واستخراج أوسمة تصنيف ذكية مثل (Culture, Great Food, Friendly Guide) لتسهيل فلترة النتائج للمستخدمين.
          </p>

          {/* Sentiment Stats Row */}
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-mono font-bold">
            <div className="flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-100 px-2.5 py-1 rounded-lg">
              <Smile className="w-4 h-4 text-emerald-600" />
              <span>الإيجابية: {sentimentStats.positive}</span>
            </div>
            <div className="flex items-center gap-1 bg-gray-50 text-gray-800 border border-gray-100 px-2.5 py-1 rounded-lg">
              <Meh className="w-4 h-4 text-gray-500" />
              <span>المحايدة: {sentimentStats.neutral}</span>
            </div>
            <div className="flex items-center gap-1 bg-rose-50 text-rose-800 border border-rose-100 px-2.5 py-1 rounded-lg">
              <Frown className="w-4 h-4 text-rose-600" />
              <span>السلبية: {sentimentStats.negative}</span>
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left: Input Form to Add Review (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4 text-right" dir="rtl">
            <h4 className="text-sm font-bold text-gray-900">أضف تقييمك الذكي وتجربتك معنا</h4>
            <p className="text-[11px] text-gray-400">علق بحرية، سيقوم الذكاء الاصطناعي بتحليل تعليقك واستخراج الأوسمة والتريندات تلقائياً.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-right" dir="rtl">
            
            {/* Rating Stars Selection */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500">تقييمك الكلي للرحلة</label>
              <div className="flex items-center gap-1.5 pt-1">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setNewRating(num)}
                    className="p-1 focus:outline-none transition-all"
                  >
                    <Star 
                      className={`w-6 h-6 ${
                        num <= newRating ? 'text-amber-500 fill-amber-500 scale-110' : 'text-gray-300'
                      }`} 
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment Area */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500">ما رأيك بالخدمة والوجهة؟</label>
              <textarea 
                rows={4}
                placeholder="كانت الرحلة رائعة والتنظيم مذهل! المرشد السياحي كان ممتازاً والأكل لذيذ جداً..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-xs font-semibold focus:outline-none"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
            </div>

            <button 
              type="submit"
              disabled={submittingReview}
              className="w-full bg-[#1A1A1A] hover:bg-amber-600 text-white py-3 rounded-xl text-xs uppercase tracking-widest font-extrabold transition-all duration-200 flex items-center justify-center gap-2"
            >
              {submittingReview ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-amber-400" /> تحليل ونشر الذكاء الاصطناعي...
                </>
              ) : (
                'نشر التقييم فوراً'
              )}
            </button>

          </form>
        </div>

        {/* Right: Reviews List / Feed (7 cols) */}
        <div className="lg:col-span-7 space-y-4 max-h-[500px] overflow-y-auto pr-1">
          {reviews.length > 0 ? (
            reviews.map((review) => (
              <div 
                key={review.id} 
                className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-3 transition-all hover:border-gray-300"
              >
                <div className="flex justify-between items-start" dir="rtl">
                  
                  {/* User info */}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-xs text-gray-700">
                      {review.userName.substring(0, 2)}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-gray-900">{review.userName}</div>
                      <div className="text-[9px] text-gray-400 font-mono mt-0.5">{review.date}</div>
                    </div>
                  </div>

                  {/* Rating Stars */}
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star 
                        key={idx} 
                        className={`w-3.5 h-3.5 ${
                          idx < review.rating ? 'fill-amber-500' : 'text-gray-200'
                        }`} 
                      />
                    ))}
                  </div>

                </div>

                {/* Comment text */}
                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed text-right" dir="rtl">
                  {review.comment}
                </p>

                {/* Sentiment Badge & Tags */}
                <div className="pt-2 border-t border-gray-50 flex flex-wrap gap-2 items-center justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    {review.tags?.map((tag, idx) => (
                      <span key={idx} className="bg-[#FBFBFA] border border-gray-200 text-[10px] font-semibold text-gray-600 px-2.5 py-0.5 rounded-full">
                        ✨ {tag}
                      </span>
                    ))}
                  </div>

                  <span className={`inline-flex items-center gap-1 text-[9px] uppercase tracking-widest font-mono font-bold px-2 py-0.5 rounded border ${
                    review.sentiment === 'positive'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                      : review.sentiment === 'negative'
                        ? 'bg-rose-50 text-rose-700 border-rose-100'
                        : 'bg-gray-50 text-gray-700 border-gray-100'
                  }`}>
                    {review.sentiment === 'positive' && <Smile className="w-3 h-3 text-emerald-600" />}
                    {review.sentiment === 'neutral' && <Meh className="w-3 h-3 text-gray-500" />}
                    {review.sentiment === 'negative' && <Frown className="w-3 h-3 text-rose-600" />}
                    Sentiment: {review.sentiment || 'neutral'}
                  </span>
                </div>

              </div>
            ))
          ) : (
            <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center text-gray-400 italic">
              لا توجد تقييمات منشورة حتى الآن. كن أول من يكتب مراجعة!
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
