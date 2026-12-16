import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ViewRoute } from '../types/phone';

interface FooterProps {
  onNavigate: (route: ViewRoute) => void;
  onQuickBudget: (minPrice: number | null, maxPrice: number | null) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onQuickBudget }) => {
  const { lang, toggleLang, t } = useLanguage();

  return (
    <footer className="bg-[#0B1F44] text-slate-300 border-t border-blue-950 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-blue-900/70">
          {/* Brand & Tagline */}
          <div className="md:col-span-5 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-2xl font-bold text-white cursor-pointer"
            >
              {t.siteName}
            </button>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              {t.footer.tagline}
            </p>
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span>{lang === 'en' ? 'বাংলা সংস্করণ দেখুন' : 'Switch to English'}</span>
            </button>
          </div>

          {/* Explore Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-3">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.nav.home}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('phones')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.nav.phones}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('compare')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.nav.compare}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('reviews')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.nav.reviews}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.nav.news}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-amber-300 text-slate-400 transition-colors cursor-pointer"
                >
                  {t.footer.adminPortal}
                </button>
              </li>
            </ul>
          </div>

          {/* Popular Budget Links */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-3">
              {t.footer.popularRanges}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onQuickBudget(null, 20000)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.hero.budgetUnder20k}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onQuickBudget(20000, 40000)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.hero.budget20to40k}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onQuickBudget(40000, 80000)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.hero.budget40to80k}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onQuickBudget(80000, null)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.hero.budgetFlagship}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Demo Disclaimer & Copyright */}
        <div className="pt-6 space-y-3 text-xs text-slate-400">
          <p>
            <strong className="text-amber-300">{t.footer.demoDisclaimerTitle}:</strong>{' '}
            {t.footer.demoDisclaimerText}
          </p>
          <p>{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
};
