import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Download, ExternalLink, FileText, GraduationCap } from 'lucide-react';
import SiteNav from './SiteNav';
import SiteFooter from './SiteFooter';
import PageNav from './PageNav';
import { t } from './locales';
import { PUBLICATIONS, ACADEMIC_PROFILES, parseEdu, groupByCompany, tenure } from './cvData';
import { Logo, Heading, EduCard, inView } from './cvComponents';
import './App.css';
import './resume.css';

const BASE = import.meta.env.BASE_URL;

// Expanded publication card: abstract + one-click BibTeX, so visitors can cite with zero friction.
function PubCard({ pub, index, a }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const copyBibtex = async () => {
    try {
      await navigator.clipboard.writeText(pub.bibtex);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable (e.g. http); the BibTeX stays selectable via the paper link */ }
  };
  const words = pub.title.split(' ');
  const tail = words.pop();
  const titleBody = <>{words.join(' ')} <span className="cv-pub-tail">{tail} <span className="cv-badge" style={{ backgroundColor: pub.color }}>{pub.badge}</span></span></>;
  return (
    <motion.article className="cv-pub cv-pub-full" {...inView}>
      <span className="cv-pub-idx">{String(index + 1).padStart(2, '0')}</span>
      <div className="cv-pub-body">
        <h4>{pub.url
          ? <a className="cv-pub-title" href={pub.url} target="_blank" rel="noopener noreferrer">{titleBody}</a>
          : titleBody}</h4>
        <div className="cv-pub-meta"><strong>{pub.venue}</strong><span>{pub.authors}</span></div>
        <div className="cv-pub-actions">
          {pub.abstract && (
            <button type="button" className={`cv-pub-action cv-abstract-toggle${open ? ' open' : ''}`} aria-expanded={open} aria-controls={`abstract-${index}`} onClick={() => setOpen(!open)}>
              {a.abstract}
            </button>
          )}
          {pub.url && (
            <a className="cv-pub-action cv-pub-doi" href={pub.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={14} /> {pub.doi ? `DOI: ${pub.doi}` : 'PDF'}
            </a>
          )}
          {pub.bibtex && (
            <button type="button" className={`cv-pub-action${copied ? ' done' : ''}`} onClick={copyBibtex}>
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? a.copied : a.cite}
            </button>
          )}
        </div>
        {pub.abstract && <p className="cv-abstract-text" id={`abstract-${index}`} hidden={!open}>{pub.abstract}</p>}
      </div>
    </motion.article>
  );
}

export default function AcademicPage() {
  // Academia's working language is English, so this page defaults to EN; ?lang=tr opts into Turkish.
  const [lang, setLang] = useState(() => (new URLSearchParams(window.location.search).get('lang') === 'tr' ? 'tr' : 'en'));
  const L = t[lang];
  const r = L.resume;
  const a = L.academic;
  const d = L.data;
  const theses = d.education
    .map((edu) => ({ edu, parsed: parseEdu(edu.desc) }))
    .filter(({ parsed }) => parsed.thesis);
  const profiles = ACADEMIC_PROFILES.filter((p) => p.url);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === 'tr' ? 'Dr. Cavide Balkı GEMİRTER | Akademik' : 'Dr. Cavide Balkı GEMİRTER | Academic';
  }, [lang]);

  const toggleLanguage = () => {
    const newLang = lang === 'tr' ? 'en' : 'tr';
    setLang(newLang);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', newLang);
    window.history.pushState({}, '', url);
  };

  return (
    <>
      <SiteNav lang={lang} active="academic" onToggleLang={toggleLanguage} />

      <header className="subpage-hero">
        <div className="container">
          <motion.div className="cv-intro" initial="hidden" animate="visible" variants={inView.variants}>
            <h1 className="section-title">{a.title}</h1>
            <p className="section-subtitle">{a.role}</p>
            <p className="hero-interests"><span>{a.interests}:</span> {a.interestList.split(', ').join(' · ')}</p>
            {profiles.length > 0 && (
              <div className="academic-profiles">
                {profiles.map((p) => (
                  <a className="academic-profile" href={p.url} key={p.name} target="_blank" rel="noopener noreferrer">
                    {p.icon ? <img src={`${BASE}${p.icon}`} alt="" /> : <ExternalLink size={14} />} {p.name}
                  </a>
                ))}
              </div>
            )}
            <a href={`${BASE}C_Balki_Gemirter_Academic_CV_${lang}.pdf`} download className="btn btn-white hero-cv">
              <Download size={18} /> {a.downloadCV}
            </a>
          </motion.div>
        </div>
      </header>

      <PageNav label={a.jump} items={[['cv-publications', a.nav.pubs], ['cv-teaching', a.nav.teaching], ['cv-courses', a.nav.courses], ['cv-education', a.nav.education], ['cv-theses', a.nav.theses], ['cv-service', a.nav.service], ['cv-references', a.nav.references], ['cv-projects', a.nav.projects], ['cv-industry', a.nav.industry]]} />

      <section className="section resume academic">
        <div className="container">
          <Heading id="cv-publications">{r.pubs}</Heading>
          <div className="cv-pubs">
            {PUBLICATIONS.map((pub, i) => <PubCard pub={pub} index={i} a={a} key={pub.title} />)}
          </div>

          <Heading id="cv-teaching">{a.teaching}</Heading>
          <div className="cv-grid two align-start">
            {d.teaching.map((x) => (
              <motion.article className="cv-card cv-teach-card" key={`${x.org}-${x.course}-${x.date}`} {...inView}>
                <div className="cv-card-top">
                  <span className="cv-badge" style={{ backgroundColor: x.active ? '#E11D48' : '#64748B' }}>{x.role}</span>
                  <span className="cv-date">{x.date}</span>
                </div>
                <h4>{x.course} {x.code && <span className="cv-course-code">{x.code}</span>}</h4>
                <div className="cv-card-org">{x.org}{x.dept ? ` · ${x.dept}` : ''}</div>
                {x.instructor && <div className="cv-teach-instructor">{a.instructorLabel}: <strong>{x.instructor}</strong></div>}
                <p>{x.desc}</p>
              </motion.article>
            ))}
          </div>

          <Heading id="cv-courses">{a.courses}</Heading>
          <div className="cv-grid two">
            {d.courseGroups.map((g) => (
              <motion.article className="cv-card" key={g.title} {...inView}>
                <h4>{g.title}</h4>
                <div className="cv-card-org">{g.org}</div>
                <ul className={`cv-course-list${g.items.some((c) => c.code) ? '' : ' split'}`}>
                  {g.items.map((c) => (
                    <li key={c.name}>{c.name} {c.code && <span className="cv-course-code">{c.code}</span>}</li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </div>

          <Heading id="cv-education">{r.education}</Heading>
          <div className="cv-grid three">
            {d.education.map((edu) => <EduCard edu={edu} defenseLabel={a.defense} key={edu.title} />)}
          </div>

          <Heading id="cv-theses">{a.theses}</Heading>
          <div className="cv-grid two align-start">
            {theses.map(({ edu, parsed }) => (
              <motion.article className="cv-card cv-thesis-card" key={edu.title} {...inView}>
                <div className="cv-card-top">
                  <span className="cv-badge" style={{ backgroundColor: edu.defense ? '#F59E0B' : '#8B5CF6' }}>
                    {edu.defense ? a.ongoing : a.completed}
                  </span>
                  <span className="cv-date">{edu.date}</span>
                </div>
                <h4><GraduationCap size={18} className="cv-thesis-icon" /> {parsed.thesis}</h4>
                <div className="cv-card-org">{edu.title} · {edu.company}</div>
                {edu.advisors && edu.advisors.split(' · ').map((x) => <p key={x}>{x}</p>)}
                {edu.defense && <div className="cv-defense">{a.defense}: <strong>{edu.defense}</strong></div>}
                {edu.thesisUrl && (
                  <a className="cv-pub-action" href={`${BASE}${edu.thesisUrl}`} target="_blank" rel="noopener noreferrer">
                    <FileText size={14} /> {a.thesisPdf}
                  </a>
                )}
              </motion.article>
            ))}
          </div>

          <Heading id="cv-exams">{a.exams}</Heading>
          <div className="cv-exams">
            {d.exams.map((x) => (
              <motion.div className="cv-exam" key={x.name} {...inView}>
                <span className="score">{x.score}</span>
                <div>
                  <div className="name">{x.name} <span className="cv-date">{x.year}</span></div>
                  <div className="desc">{x.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>

          <Heading id="cv-service">{r.service}</Heading>
          <div className="cv-grid two align-start">
            {d.service.filter((s) => !s.teaching).map((s) => (
              <motion.article className="cv-card cv-service" key={s.org} {...inView}>
                <div className="cv-service-head">
                  <Logo company={s.org} />
                  <div>
                    <h4>{s.org}</h4>
                    <div className="cv-service-role">
                      <span className="cv-card-org">{s.role}</span>
                      {s.badge && <span className="cv-badge" style={{ backgroundColor: s.badgeColor }}>{s.badge}</span>}
                    </div>
                  </div>
                </div>
                {s.courses ? (
                  <div className="cv-courses">
                    {s.courses.map((c) => (
                      <span className="cv-course" key={c.code}>
                        {c.name} <span className="code">{c.code}</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  s.desc && <p>{s.desc}</p>
                )}
              </motion.article>
            ))}
          </div>

          <Heading id="cv-references">{a.references}</Heading>
          <div className="cv-grid three">
            {d.references.map((x) => (
              <motion.article className="cv-card cv-reference" key={x.email} {...inView}>
                <h4>{x.name}</h4>
                <div className="cv-card-org">{x.org}</div>
                <ul className="cv-ref-points">
                  {x.points.map((pt) => (
                    <li key={pt.label}><strong>{pt.label}{pt.text && ':'}</strong> {pt.text}</li>
                  ))}
                </ul>
                <a href={`mailto:${x.email}`}>{x.email}</a>
              </motion.article>
            ))}
          </div>

          <Heading id="cv-projects">{r.projects}</Heading>
          <div className="cv-grid three">
            {d.projects.map((p) => (
              <motion.article className="cv-card" key={p.title} {...inView}>
                <div className="cv-card-top">
                  {p.badge && <span className="cv-badge" style={{ backgroundColor: p.badgeColor }}>{p.badge}</span>}
                  {p.year && <span className="cv-date">{p.year}</span>}
                </div>
                <h4>{p.title}</h4>
                <div className="cv-card-org">{p.company}</div>
                <p>{p.desc}</p>
              </motion.article>
            ))}
          </div>

          <Heading id="cv-industry">{a.industry}</Heading>
          <div className="cv-grid two align-start">
            {groupByCompany(d.experienceGroups.flatMap((g) => g.items).filter((x) => !x.academic)).map((co) => (
              <motion.article className="cv-card cv-xco" key={co.company} {...inView}>
                <div className="cv-service-head">
                  <Logo company={co.company} />
                  <div>
                    <h4>{co.company}</h4>
                    {/* TEB's long title drops its parenthetical here; the career page keeps the full form. */}
                    <div className="cv-card-org">{co.company.startsWith('TEB') ? co.roles[0].title.replace(/\s*\([^)]*\)/, '') : co.roles[0].title}</div>
                  </div>
                  <span className="cv-date">{co.roles.length > 1 ? tenure(co.roles) : co.roles[0].date}</span>
                </div>
              </motion.article>
            ))}
          </div>
          <motion.a className="cv-pubs-more" href={`${BASE}career.html${lang === 'tr' ? '?lang=tr' : ''}`} {...inView}>{a.industryMore}</motion.a>

          <motion.div className="academic-cta" {...inView}>
            <a href={`${BASE}C_Balki_Gemirter_Academic_CV_${lang}.pdf`} download={`C_Balki_Gemirter_Academic_CV_${lang}.pdf`} className="btn btn-primary">
              <Download size={20} /> {a.downloadCV}
            </a>
          </motion.div>
        </div>
      </section>

      <SiteFooter lang={lang} />
    </>
  );
}
