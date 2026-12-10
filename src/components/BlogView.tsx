import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  FileText,
  HelpCircle,
  Pencil,
} from 'lucide-react';
import {
  BLOG_ARTICLES,
  BLOG_CATEGORIES,
  findBlogArticleBySlug,
  type BlogArticle,
} from '../data/blogArticles';
import { MuseAffiliateBanner } from './MuseAffiliateBanner';

interface BlogViewProps {
  articles?: BlogArticle[];
  selectedSlug: string | null;
  onSelectArticle: (slug: string | null) => void;
  onBackHome: () => void;
  onExploreJobs: () => void;
  onOpenResume: () => void;
  isCompanyOnly?: boolean;
  isSiteAdmin?: boolean;
  onManageBlog?: () => void;
  onEditArticle?: (slug: string) => void;
}

const CATEGORIES: Array<'Todos' | BlogArticle['category']> = ['Todos', ...BLOG_CATEGORIES];

function formatPtDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export function BlogView({
  articles = BLOG_ARTICLES,
  selectedSlug,
  onSelectArticle,
  onBackHome,
  onExploreJobs,
  onOpenResume,
  isCompanyOnly = false,
  isSiteAdmin = false,
  onManageBlog,
  onEditArticle,
}: BlogViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | BlogArticle['category']>(
    'Todos'
  );
  const [openFaqIndices, setOpenFaqIndices] = useState<number[]>([0]);

  const activeArticle = useMemo(
    () => findBlogArticleBySlug(selectedSlug, articles),
    [selectedSlug, articles]
  );

  useEffect(() => {
    setOpenFaqIndices([0]);
  }, [activeArticle?.slug]);

  const toggleFaqIndex = (idx: number) => {
    setOpenFaqIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'Todos') return articles;
    return articles.filter((a) => a.category === selectedCategory);
  }, [selectedCategory, articles]);

  const relatedArticles = useMemo(() => {
    if (!activeArticle) return [];
    return articles.filter((a) => a.slug !== activeArticle.slug).slice(0, 3);
  }, [activeArticle, articles]);

  if (activeArticle) {
    return (
      <div className="min-h-screen bg-slate-50 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <nav
            aria-label="Navegação estrutural do artigo"
            className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500"
          >
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onBackHome();
                }}
                className="hover:text-slate-900 transition-colors font-medium"
              >
                Início
              </a>
              <span aria-hidden="true">/</span>
              <a
                href="/blog"
                onClick={(e) => {
                  e.preventDefault();
                  onSelectArticle(null);
                }}
                className="hover:text-slate-900 transition-colors font-medium"
              >
                Blog e Carreira
              </a>
              <span aria-hidden="true">/</span>
              <span className="text-slate-800 font-semibold line-clamp-1">
                {activeArticle.category}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isSiteAdmin && onEditArticle && (
                <button
                  type="button"
                  onClick={() => onEditArticle(activeArticle.slug)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Editar este artigo</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectArticle(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Todos os artigos</span>
              </button>
            </div>
          </nav>

          <article className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
            <header className="px-6 sm:px-10 pt-8 sm:pt-10 pb-6 border-b border-slate-100 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
                {activeArticle.category} · {activeArticle.readingTime} · Atualizado em{' '}
                {formatPtDate(activeArticle.updatedAt)}
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 leading-tight text-balance">
                {activeArticle.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
                {activeArticle.excerpt}
              </p>
              <p className="text-xs text-slate-500 pt-1">
                Por <strong className="text-slate-700 font-semibold">{activeArticle.author}</strong>{' '}
                · Publicado em {formatPtDate(activeArticle.publishedAt)}
              </p>
            </header>

            <div className="px-6 sm:px-10 py-8 sm:py-10 space-y-8 max-w-3xl">
              {activeArticle.sections.map((section) => (
                <section key={section.heading} className="space-y-3.5">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={idx} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-2.5 pt-1">
                      {section.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 leading-relaxed"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-teal-700 shrink-0 mt-1"
                            aria-hidden="true"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}

              {activeArticle.faq && activeArticle.faq.length > 0 && (
                <section
                  aria-labelledby="blog-faq-heading"
                  className="pt-6 border-t border-slate-100 space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-teal-700 shrink-0" aria-hidden="true" />
                    <h2
                      id="blog-faq-heading"
                      className="font-display text-xl sm:text-2xl font-bold text-slate-900"
                    >
                      Perguntas frequentes (FAQ)
                    </h2>
                  </div>

                  <div className="space-y-2.5">
                    {activeArticle.faq.map((faqItem, idx) => {
                      const isOpen = openFaqIndices.includes(idx);
                      return (
                        <div
                          key={`${idx}-${faqItem.question}`}
                          className="border border-slate-200 rounded-xl bg-slate-50/70 overflow-hidden"
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleFaqIndex(idx)}
                            className="w-full px-4 sm:px-5 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-slate-100/80 transition-colors cursor-pointer"
                          >
                            <span className="font-display text-sm sm:text-base font-bold text-slate-900 leading-snug">
                              {faqItem.question}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                                isOpen ? 'rotate-180 text-teal-700' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                          {isOpen && (
                            <div className="px-4 sm:px-5 pb-4 pt-1 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line border-t border-slate-200/70 bg-white">
                              {faqItem.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              <aside className="mt-8 p-6 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Coloque essas orientações em prática agora
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Consulte as oportunidades abertas em Olímpia e região ou mantenha seu currículo
                    atualizado gratuitamente no portal.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="/vagas"
                    onClick={(e) => {
                      e.preventDefault();
                      onExploreJobs();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0d5c75] hover:bg-[#09485c] text-white rounded-xl transition-colors"
                  >
                    <Briefcase className="w-4 h-4" aria-hidden="true" />
                    <span>Ver vagas abertas</span>
                  </a>
                  {!isCompanyOnly && (
                    <a
                      href="/curriculos"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenResume();
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-xl transition-colors"
                    >
                      <FileText className="w-4 h-4 text-red-600" aria-hidden="true" />
                      <span>Atualizar meu currículo</span>
                    </a>
                  )}
                </div>
              </aside>
            </div>
          </article>

          {/* Divulgação do Agente de IA Muse */}
          <MuseAffiliateBanner compact />

          {/* Related Articles */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Continue lendo no Blog RH Olímpia
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedArticles.map((item) => (
                <a
                  key={item.slug}
                  href={`/blog/${item.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectArticle(item.slug);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3 hover:border-teal-600 transition-colors"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-teal-800">
                      {item.category} · {item.readingTime}
                    </p>
                    <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-teal-800 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {item.excerpt}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
                    <span>Ler guia</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Voltar ao Portal</span>
          </button>
          <div className="flex flex-wrap items-center gap-3">
            {isSiteAdmin && onManageBlog && (
              <button
                type="button"
                onClick={onManageBlog}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 px-4 py-2 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Pencil className="w-4 h-4" aria-hidden="true" />
                <span>Gerenciar e Editar Artigos</span>
              </button>
            )}
            <p className="text-xs font-medium text-slate-500">
              Conteúdo Editorial · Carreira e Mercado em Olímpia e Região
            </p>
          </div>
        </div>

        <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-900 text-white rounded-2xl px-6 sm:px-10 py-9 sm:py-11 border border-slate-800 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-300">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Blog e Guias de Carreira · RH Olímpia</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-balance">
            Orientações práticas para sua carreira e recrutamento regional
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-3xl">
            Artigos aprofundados sobre currículos, entrevistas, mercado de trabalho em Olímpia e
            região, legislação trabalhista e boas práticas de seleção para empresas locais.
          </p>
        </header>

        {/* Category filter bar */}
        <div
          role="tablist"
          aria-label="Filtrar artigos por tema"
          className="flex flex-wrap items-center gap-2"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            const count =
              category === 'Todos'
                ? articles.length
                : articles.filter((a) => a.category === category).length;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <article
              key={article.slug}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-teal-600 transition-colors shadow-2xs"
            >
              <div className="space-y-3">
                <p className="text-xs font-semibold text-teal-800">
                  {article.category} · {article.readingTime}
                </p>
                <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                  <a
                    href={`/blog/${article.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectArticle(article.slug);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-teal-800 transition-colors"
                  >
                    {article.title}
                  </a>
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{article.excerpt}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  Atualizado em {formatPtDate(article.updatedAt)}
                </span>
                <a
                  href={`/blog/${article.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectArticle(article.slug);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:text-teal-950"
                >
                  <span>Ler artigo</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Divulgação do Agente de IA Muse */}
        <div className="pt-4">
          <MuseAffiliateBanner />
        </div>
      </div>
    </div>
  );
}
