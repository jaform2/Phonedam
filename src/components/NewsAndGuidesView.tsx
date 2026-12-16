import React, { useState } from 'react';
import { ArrowRight, BookOpen, Newspaper, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { DEMO_GUIDES, DEMO_NEWS } from '../data/editorial';
import { BuyingGuide, NewsArticle } from '../types/phone';
import { SmartImage } from './SmartImage';

interface NewsAndGuidesViewProps {
  initialTab?: 'news' | 'guides';
}

export const NewsAndGuidesView: React.FC<NewsAndGuidesViewProps> = ({
  initialTab = 'news',
}) => {
  const { lang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'news' | 'guides'>(initialTab);
  const [newsCategory, setNewsCategory] = useState('');
  const [openArticle, setOpenArticle] = useState<NewsArticle | null>(null);
  const [openGuide, setOpenGuide] = useState<BuyingGuide | null>(null);

  const newsCategories = ['', 'Chipsets', '5G & Telecom', 'Launches', 'Market BD'];
  const filteredNews = DEMO_NEWS.filter(
    (item) => !newsCategory || item.category === newsCategory
  );

  return (
    <section className="py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Segmented Switch */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F44]">
              {activeTab === 'news' ? t.sections.newsTitle : t.sections.guidesTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
              {activeTab === 'news' ? t.sections.newsSub : t.sections.guidesSub}
            </p>
          </div>

          <div className="inline-flex p-1 bg-slate-200/70 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('news')}
              className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'news'
                  ? 'bg-[#0B1F44] text-white shadow-sm'
                  : 'text-slate-700 hover:text-[#0B1F44]'
              }`}
            >
              <Newspaper className="w-4 h-4" aria-hidden="true" />
              <span>{t.newsGuides.tabNews}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guides')}
              className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'guides'
                  ? 'bg-[#0B1F44] text-white shadow-sm'
                  : 'text-slate-700 hover:text-[#0B1F44]'
              }`}
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>{t.newsGuides.tabGuides}</span>
            </button>
          </div>
        </div>

        {/* NEWS TAB */}
        {activeTab === 'news' && (
          <div>
            <div className="flex flex-wrap gap-2 mb-6">
              {newsCategories.map((cat) => (
                <button
                  key={cat || 'all'}
                  type="button"
                  onClick={() => setNewsCategory(cat)}
                  className={`px-3.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    newsCategory === cat
                      ? 'bg-blue-700 text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-400'
                  }`}
                >
                  {cat || t.newsGuides.allNewsCategories}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredNews.map((article) => (
                <article
                  key={article.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col hover:border-blue-300 transition-colors"
                >
                  <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                    <SmartImage
                      src={article.image}
                      alt={article.title[lang]}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-blue-700">{article.category}</span> ·{' '}
                      {article.date[lang]} · {article.readTime[lang]}
                    </p>
                    <h2 className="font-display text-xl font-bold text-[#0B1F44] mb-2">
                      {article.title[lang]}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4 flex-1">
                      {article.excerpt[lang]}
                    </p>
                    <button
                      type="button"
                      onClick={() => setOpenArticle(article)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 self-start cursor-pointer"
                    >
                      <span>{t.newsGuides.readArticle}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* GUIDES TAB */}
        {activeTab === 'guides' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {DEMO_GUIDES.map((guide) => (
              <article
                key={guide.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col hover:border-blue-300 transition-colors"
              >
                <p className="text-xs text-slate-500 mb-2">
                  <span className="font-semibold text-blue-700">{guide.topic[lang]}</span> ·{' '}
                  {guide.readTime[lang]} · {guide.updatedAt[lang]}
                </p>
                <h2 className="font-display text-xl font-bold text-[#0B1F44] mb-3">
                  {guide.title[lang]}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-1">
                  {guide.summary[lang]}
                </p>
                <button
                  type="button"
                  onClick={() => setOpenGuide(guide)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#0B1F44] hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>{t.newsGuides.readGuide}</span>
                  <ArrowRight className="w-4 h-4 text-amber-300" />
                </button>
              </article>
            ))}
          </div>
        )}

        {/* Article Reader Modal */}
        {openArticle && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-slate-200">
              <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
                <p className="text-xs font-semibold text-blue-700">
                  {openArticle.category} · {openArticle.date[lang]}
                </p>
                <button
                  type="button"
                  onClick={() => setOpenArticle(null)}
                  aria-label={t.newsGuides.closeReader}
                  className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-100 mb-5">
                  <SmartImage
                    src={openArticle.image}
                    alt={openArticle.title[lang]}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#0B1F44] mb-2">
                  {openArticle.title[lang]}
                </h2>
                <p className="text-xs text-slate-500 mb-5">
                  {openArticle.author} · {openArticle.readTime[lang]}
                </p>
                <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
                  {openArticle.content.map((para, i) => (
                    <p key={i}>{para[lang]}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Buying Guide Reader Modal */}
        {openGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-slate-200">
              <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
                <p className="text-xs font-semibold text-blue-700">
                  {openGuide.topic[lang]} · {openGuide.updatedAt[lang]}
                </p>
                <button
                  type="button"
                  onClick={() => setOpenGuide(null)}
                  aria-label={t.newsGuides.closeReader}
                  className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                <h2 className="font-display text-2xl font-bold text-[#0B1F44] mb-3">
                  {openGuide.title[lang]}
                </h2>
                <p className="text-sm text-slate-600 mb-6">{openGuide.summary[lang]}</p>
                <div className="space-y-5">
                  {openGuide.steps.map((step, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200"
                    >
                      <h3 className="font-display text-base font-bold text-[#0B1F44] mb-1.5">
                        {step.heading[lang]}
                      </h3>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {step.body[lang]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
