import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  HelpCircle,
  Pencil,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  BLOG_ARTICLES,
  BLOG_CATEGORIES,
  findBlogArticleBySlug,
  resolveBlogCoverImage,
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

export type BlogSortOption = 'recent' | 'oldest' | 'readingTime' | 'title';
export type BlogReadingTimeFilter = 'all' | 'quick' | 'deep';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<BlogSortOption>('recent');
  const [readingFilter, setReadingFilter] = useState<BlogReadingTimeFilter>('all');
  const [openFaqIndices, setOpenFaqIndices] = useState<number[]>([0]);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  const markCoverFailed = (slug: string) => {
    setFailedCovers((prev) => (prev[slug] ? prev : { ...prev, [slug]: true }));
  };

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

  const normalizedQuery = useMemo(
    () =>
      searchQuery
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, ''),
    [searchQuery]
  );

  const filteredArticles = useMemo(() => {
    let list = articles.slice();

    // 1. Filtro por Categoria
    if (selectedCategory !== 'Todos') {
      list = list.filter((a) => a.category === selectedCategory);
    }

    // 2. Filtro por Busca Textual (título, resumo, palavras-chave, categoria)
    if (normalizedQuery) {
      list = list.filter((a) => {
        const titleClean = a.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const excerptClean = a.excerpt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const catClean = a.category.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const kwClean = a.keywords.map((k) =>
          k.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        );
        return (
          titleClean.includes(normalizedQuery) ||
          excerptClean.includes(normalizedQuery) ||
          catClean.includes(normalizedQuery) ||
          kwClean.some((k) => k.includes(normalizedQuery))
        );
      });
    }

    // 3. Filtro por Tempo de Leitura
    if (readingFilter === 'quick') {
      list = list.filter((a) => (parseInt(a.readingTime, 10) || 5) <= 8);
    } else if (readingFilter === 'deep') {
      list = list.filter((a) => (parseInt(a.readingTime, 10) || 5) >= 9);
    }

    // 4. Ordenação (por padrão: mais recentes primeiro)
    list.sort((a, b) => {
      if (sortBy === 'recent') {
        const diff = b.publishedAt.localeCompare(a.publishedAt);
        if (diff !== 0) return diff;
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      if (sortBy === 'oldest') {
        const diff = a.publishedAt.localeCompare(b.publishedAt);
        if (diff !== 0) return diff;
        return a.updatedAt.localeCompare(b.updatedAt);
      }
      if (sortBy === 'readingTime') {
        const timeA = parseInt(a.readingTime, 10) || 5;
        const timeB = parseInt(b.readingTime, 10) || 5;
        return timeA - timeB;
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title, 'pt-BR');
      }
      return 0;
    });

    return list;
  }, [articles, selectedCategory, normalizedQuery, readingFilter, sortBy]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of CATEGORIES) {
      if (cat === 'Todos') {
        counts[cat] = articles.length;
      } else {
        counts[cat] = articles.filter((a) => a.category === cat).length;
      }
    }
    return counts;
  }, [articles]);

  const hasActiveFilters =
    selectedCategory !== 'Todos' ||
    searchQuery.trim() !== '' ||
    readingFilter !== 'all' ||
    sortBy !== 'recent';

  const resetAllFilters = () => {
    setSelectedCategory('Todos');
    setSearchQuery('');
    setReadingFilter('all');
    setSortBy('recent');
  };

  const relatedArticles = useMemo(() => {
    if (!activeArticle) return [];
    return articles
      .filter((a) => a.slug !== activeArticle.slug)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .slice(0, 3);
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

            {!failedCovers[activeArticle.slug] && (
              <div className="aspect-[16/9] max-h-[380px] w-full overflow-hidden bg-slate-100 border-b border-slate-100">
                <img
                  src={resolveBlogCoverImage(
                    activeArticle.category,
                    activeArticle.slug,
                    activeArticle.coverImage
                  )}
                  alt={activeArticle.title}
                  referrerPolicy="no-referrer"
                  onError={() => markCoverFailed(activeArticle.slug)}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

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
              {relatedArticles.map((item) => {
                const relCover = resolveBlogCoverImage(
                  item.category,
                  item.slug,
                  item.coverImage
                );
                return (
                  <a
                    key={item.slug}
                    href={`/blog/${item.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectArticle(item.slug);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-teal-600 transition-colors"
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
                      {!failedCovers[item.slug] ? (
                        <img
                          src={relCover}
                          alt={item.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => markCoverFailed(item.slug)}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-800 to-teal-900 flex items-end p-3">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-200">
                            {item.category}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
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
                    </div>
                  </a>
                );
              })}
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

        {/* Search, Sort and Filter Controls Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por tema, palavra-chave, cargo, CLT, escala 5x2..."
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-teal-600 focus:ring-2 focus:ring-teal-100 transition-all text-slate-900 placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-200 transition-colors cursor-pointer"
                  title="Limpar busca"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort Order Selector */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium shrink-0">
                <SlidersHorizontal className="w-3.5 h-3.5 text-teal-700" />
                <span className="hidden sm:inline">Ordenar:</span>
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as BlogSortOption)}
                aria-label="Ordenar artigos"
                className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:bg-white focus:outline-hidden focus:border-teal-600 transition-colors cursor-pointer"
              >
                <option value="recent">Mais recentes primeiro</option>
                <option value="oldest">Mais antigos primeiro</option>
                <option value="readingTime">Tempo de leitura (menor)</option>
                <option value="title">Título (A-Z)</option>
              </select>
            </div>

            {/* Reading Time Filter */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium shrink-0">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Tamanho:</span>
              </div>
              <select
                value={readingFilter}
                onChange={(e) => setReadingFilter(e.target.value as BlogReadingTimeFilter)}
                aria-label="Filtrar por tamanho da leitura"
                className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:bg-white focus:outline-hidden focus:border-teal-600 transition-colors cursor-pointer"
              >
                <option value="all">Todos os tamanhos</option>
                <option value="quick">Rápidos (até 8 min)</option>
                <option value="deep">Aprofundados (9+ min)</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div
            role="tablist"
            aria-label="Filtrar artigos por tema"
            className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              const count = categoryCounts[category] ?? 0;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {category} ({count})
                </button>
              );
            })}
          </div>

          {/* Active Filters Bar and Count */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-slate-700">
                Exibindo <strong className="text-slate-900 font-bold">{filteredArticles.length}</strong> de{' '}
                {articles.length} artigos
              </span>
              {sortBy === 'recent' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                  <Calendar className="w-3 h-3 text-teal-600" />
                  Mais recentes primeiro
                </span>
              )}
              {searchQuery && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                  Busca: "{searchQuery}"
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-slate-400 hover:text-slate-600 ml-0.5 cursor-pointer"
                    title="Remover busca"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedCategory !== 'Todos' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                  Categoria: {selectedCategory}
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('Todos')}
                    className="text-slate-400 hover:text-slate-600 ml-0.5 cursor-pointer"
                    title="Remover filtro de categoria"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {readingFilter !== 'all' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                  {readingFilter === 'quick' ? 'Rápidos (≤ 8 min)' : 'Aprofundados (≥ 9 min)'}
                  <button
                    type="button"
                    onClick={() => setReadingFilter('all')}
                    className="text-slate-400 hover:text-slate-600 ml-0.5 cursor-pointer"
                    title="Remover filtro de tamanho"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Limpar todos os filtros</span>
              </button>
            )}
          </div>
        </div>

        {/* Empty State when no articles match */}
        {filteredArticles.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Nenhum artigo encontrado
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Não encontramos nenhum artigo para os filtros ou busca selecionada. Tente outros
                termos ou limpe os filtros para ver todos os artigos.
              </p>
            </div>
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ver todos os {articles.length} artigos</span>
            </button>
          </div>
        ) : (
          /* Articles Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => {
              const coverSrc = resolveBlogCoverImage(
                article.category,
                article.slug,
                article.coverImage
              );
              return (
                <article
                  key={article.slug}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-teal-600 transition-colors shadow-2xs group"
                >
                  <a
                    href={`/blog/${article.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectArticle(article.slug);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="block aspect-[16/9] w-full overflow-hidden bg-slate-100"
                  >
                    {!failedCovers[article.slug] ? (
                      <img
                        src={coverSrc}
                        alt={article.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => markCoverFailed(article.slug)}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-800 to-teal-900 flex items-end p-4">
                        <span className="text-xs font-semibold uppercase tracking-wider text-teal-200">
                          {article.category}
                        </span>
                      </div>
                    )}
                  </a>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold uppercase tracking-wider text-teal-800">
                          {article.category}
                        </span>
                        <span className="text-slate-500 font-medium inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {article.readingTime}
                        </span>
                      </div>

                      <h2 className="font-display text-lg font-bold text-slate-900 leading-snug break-words group-hover:text-teal-800 transition-colors">
                        <a
                          href={`/blog/${article.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onSelectArticle(article.slug);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="hover:text-teal-800 transition-colors break-words"
                        >
                          {article.title}
                        </a>
                      </h2>

                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {article.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      <p className="text-[11px] text-slate-500 font-medium">
                        Por <span className="text-slate-700 font-semibold">{article.author}</span>
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                          <span>Publicado em {formatPtDate(article.publishedAt)}</span>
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
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
