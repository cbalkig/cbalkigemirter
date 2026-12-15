import { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { t } from './locales';
import Resume from './Resume';
import SiteNav from './SiteNav';
import SiteFooter from './SiteFooter';
import PageNav from './PageNav';
import './App.css';
import './resume.css';

export default function CareerPage() {
  // Same language pick as the home page: URL param first, then the browser preference.
  const [lang, setLang] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'en' || fromUrl === 'tr') return fromUrl;
    const browserLangs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    return browserLangs.some((l) => l.toLowerCase().startsWith('tr')) ? 'tr' : 'en';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === 'tr' ? 'C. Balkı GEMİRTER | Kariyer & Eğitim' : 'C. Balkı GEMİRTER | Resume & Education';
  }, [lang]);

  const toggleLanguage = () => {
    const newLang = lang === 'tr' ? 'en' : 'tr';
    setLang(newLang);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', newLang);
    window.history.pushState({}, '', url);
  };

  const n = t[lang].academic.nav;

  return (
    <>
      <SiteNav lang={lang} active="career" onToggleLang={toggleLanguage} />

      <header className="subpage-hero">
        <div className="container">
          <div className="cv-intro">
            <h1 className="section-title">{t[lang].resume.title}</h1>
            <p className="section-subtitle">{t[lang].resume.subtitle}</p>
            <a href={`${import.meta.env.BASE_URL}C_Balki_Gemirter_CV_${lang}.pdf`} download className="btn btn-white hero-cv">
              <Download size={18} /> {t[lang].resume.downloadCV}
            </a>
          </div>
        </div>
      </header>

      <PageNav label={t[lang].academic.jump} items={[['cv-skills', n.skills], ['cv-experience', n.experience], ['cv-education', n.education], ['cv-publications', n.pubs], ['cv-projects', n.projects], ['cv-certifications', n.certs]]} />

      <main className="subpage">
        <Resume lang={lang} />
      </main>

      <SiteFooter lang={lang} />
    </>
  );
}
