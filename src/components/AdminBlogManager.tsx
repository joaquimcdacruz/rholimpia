import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  HelpCircle,
  ImagePlus,
  Pencil,
  Plus,
  PlusCircle,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  BLOG_ARTICLES,
  BLOG_CATEGORIES,
  BLOG_COVER_PRESETS,
  isSafeBlogCoverImageUrl,
  resolveBlogCoverImage,
  slugifyBlogTitle,
  type BlogArticle,
  type BlogCategory,
} from '../data/blogArticles';
import { formatShortDate } from '../utils/formatters';
import { compressImageFile } from '../utils/imageUpload';

interface SectionDraft {
  id: string;
  heading: string;
  paragraphsText: string;
  bulletsText: string;
}

interface FaqDraft {
  id: string;
  question: string;
  answer: string;
}

interface AdminBlogManagerProps {
  articles: BlogArticle[];
  blogSyncWarning?: string | null;
  searchQuery?: string;
  initialEditSlug?: string | null;
  onClearInitialEditSlug?: () => void;
  onSaveBlogPost?: (
    payload: Omit<BlogArticle, 'isCloudSaved'>
  ) => Promise<{ ok: boolean; article?: BlogArticle; error?: string }>;
  onDeleteBlogPost?: (slug: string) => Promise<{ ok: boolean; error?: string }>;
  onPreviewArticle?: (slug: string) => void;
}

function makeSectionDraft(
  heading = '',
  paragraphs: string[] = [''],
  bullets: string[] = []
): SectionDraft {
  return {
    id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    heading,
    paragraphsText: paragraphs.join('\n\n'),
    bulletsText: bullets.join('\n'),
  };
}

function makeFaqDraft(question = '', answer = ''): FaqDraft {
  return {
    id: `faq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    question,
    answer,
  };
}

function splitParagraphLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, 12);
}

function splitBulletLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter((line) => line.length > 0)
    .slice(0, 15);
}

const DEFAULT_BUILT_IN_SLUGS = new Set(BLOG_ARTICLES.map((a) => a.slug.toLowerCase()));

export function AdminBlogManager({
  articles,
  blogSyncWarning = null,
  searchQuery = '',
  initialEditSlug = null,
  onClearInitialEditSlug,
  onSaveBlogPost,
  onDeleteBlogPost,
  onPreviewArticle,
}: AdminBlogManagerProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [localSearch, setLocalSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExistingSlug, setEditingExistingSlug] = useState<string | null>(null);

  // Form fields
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [category, setCategory] = useState<BlogCategory>('Mercado Regional');
  const [author, setAuthor] = useState('Equipe Editorial RH Olímpia');
  const [coverImage, setCoverImage] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [previewLoadFailed, setPreviewLoadFailed] = useState(false);
  const [readingTime, setReadingTime] = useState('5 min de leitura');
  const [publishedAt, setPublishedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [published, setPublished] = useState(true);
  const [excerpt, setExcerpt] = useState('');
  const [keywordsText, setKeywordsText] = useState('');
  const [sections, setSections] = useState<SectionDraft[]>([makeSectionDraft()]);
  const [faqItems, setFaqItems] = useState<FaqDraft[]>([]);

  const [saving, setSaving] = useState(false);
  const [togglingSlug, setTogglingSlug] = useState<string | null>(null);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const effectiveQuery = (localSearch || searchQuery).trim().toLowerCase();

  const publishedCount = useMemo(
    () => articles.filter((a) => a.published !== false).length,
    [articles]
  );
  const draftCount = useMemo(
    () => articles.filter((a) => a.published === false).length,
    [articles]
  );

  const filteredArticles = useMemo(() => {
    return articles.filter((art) => {
      if (statusFilter === 'published' && art.published === false) return false;
      if (statusFilter === 'draft' && art.published !== false) return false;
      if (!effectiveQuery) return true;
      return (
        art.title.toLowerCase().includes(effectiveQuery) ||
        art.slug.toLowerCase().includes(effectiveQuery) ||
        art.category.toLowerCase().includes(effectiveQuery) ||
        art.excerpt.toLowerCase().includes(effectiveQuery)
      );
    });
  }, [articles, statusFilter, effectiveQuery]);

  const openCreateForm = () => {
    setEditingExistingSlug(null);
    setTitle('');
    setSlug('');
    setSlugManuallyEdited(false);
    setCategory('Mercado Regional');
    setAuthor('Equipe Editorial RH Olímpia');
    setCoverImage('');
    setCoverError(null);
    setPreviewLoadFailed(false);
    setReadingTime('5 min de leitura');
    setPublishedAt(new Date().toISOString().slice(0, 10));
    setPublished(true);
    setExcerpt('');
    setKeywordsText('empregos em Olímpia, vagas Olímpia, carreira');
    setSections([
      makeSectionDraft('Introdução', [''], []),
      makeSectionDraft('Orientações práticas', [''], []),
    ]);
    setFaqItems([]);
    setFeedback(null);
    setIsFormOpen(true);
  };

  const openEditForm = (art: BlogArticle) => {
    setEditingExistingSlug(art.slug);
    setTitle(art.title);
    setSlug(art.slug);
    setSlugManuallyEdited(true);
    setCategory(art.category);
    setAuthor(art.author || 'Equipe Editorial RH Olímpia');
    setCoverImage(art.coverImage || '');
    setCoverError(null);
    setPreviewLoadFailed(false);
    setReadingTime(art.readingTime || '5 min de leitura');
    setPublishedAt(art.publishedAt || new Date().toISOString().slice(0, 10));
    setPublished(art.published !== false);
    setExcerpt(art.excerpt);
    setKeywordsText(art.keywords.join(', '));
    setSections(
      art.sections.length > 0
        ? art.sections.map((s) => makeSectionDraft(s.heading, s.paragraphs, s.bullets || []))
        : [makeSectionDraft()]
    );
    setFaqItems((art.faq || []).map((item) => makeFaqDraft(item.question, item.answer)));
    setFeedback(null);
    setIsFormOpen(true);
  };

  const handleCoverFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingCover(true);
    setCoverError(null);
    setPreviewLoadFailed(false);
    const result = await compressImageFile(file, {
      maxDimension: 720,
      maxDataUrlLength: 48_000,
    });
    setUploadingCover(false);
    if (!result.ok) {
      setCoverError(result.error);
      return;
    }
    setCoverImage(result.dataUrl);
  };

  useEffect(() => {
    if (!initialEditSlug) return;
    const target = articles.find(
      (a) => a.slug.toLowerCase() === initialEditSlug.trim().toLowerCase()
    );
    if (target) {
      openEditForm(target);
      onClearInitialEditSlug?.();
    }
  }, [initialEditSlug, articles, onClearInitialEditSlug]);

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    if (!editingExistingSlug && !slugManuallyEdited) {
      setSlug(nextTitle.trim().length >= 2 ? slugifyBlogTitle(nextTitle) : '');
    }
  };

  const handleUpdateSection = (
    id: string,
    patch: Partial<Pick<SectionDraft, 'heading' | 'paragraphsText' | 'bulletsText'>>
  ) => {
    setSections((prev) => prev.map((sec) => (sec.id === id ? { ...sec, ...patch } : sec)));
  };

  const handleMoveSection = (index: number, direction: -1 | 1) => {
    setSections((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleRemoveSection = (id: string) => {
    setSections((prev) => (prev.length <= 1 ? prev : prev.filter((s) => s.id !== id)));
  };

  const handleAddSection = () => {
    if (sections.length >= 15) return;
    setSections((prev) => [...prev, makeSectionDraft('', [''], [])]);
  };

  const handleUpdateFaqItem = (
    id: string,
    patch: Partial<Pick<FaqDraft, 'question' | 'answer'>>
  ) => {
    setFaqItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleMoveFaqItem = (index: number, direction: -1 | 1) => {
    setFaqItems((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleRemoveFaqItem = (id: string) => {
    setFaqItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddFaqItem = () => {
    if (faqItems.length >= 15) return;
    setFaqItems((prev) => [...prev, makeFaqDraft('', '')]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!onSaveBlogPost) return;

    const cleanTitle = title.trim();
    const cleanExcerpt = excerpt.trim();
    const resolvedSlug = editingExistingSlug || slugifyBlogTitle(slug || cleanTitle);

    if (cleanTitle.length < 4) {
      setFeedback({ type: 'error', text: 'Informe um título com pelo menos 4 caracteres.' });
      return;
    }
    if (cleanExcerpt.length < 10) {
      setFeedback({
        type: 'error',
        text: 'Informe um resumo (meta description) com pelo menos 10 caracteres.',
      });
      return;
    }

    const builtSections = sections
      .map((sec) => {
        const heading = sec.heading.trim();
        const paragraphs = splitParagraphLines(sec.paragraphsText);
        const bullets = splitBulletLines(sec.bulletsText);
        if (!heading && paragraphs.length === 0 && bullets.length === 0) return null;
        return {
          heading: heading || 'Seção',
          paragraphs,
          ...(bullets.length > 0 ? { bullets } : {}),
        };
      })
      .filter((s): s is NonNullable<typeof s> => Boolean(s));

    if (builtSections.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Adicione pelo menos uma seção com título e parágrafo para o artigo.',
      });
      return;
    }

    const hasPartialFaq = faqItems.some((item) => {
      const q = item.question.trim();
      const a = item.answer.trim();
      return (q.length > 0 && a.length === 0) || (q.length === 0 && a.length > 0);
    });

    if (hasPartialFaq) {
      setFeedback({
        type: 'error',
        text: 'Preencha a pergunta e a resposta em todos os itens da FAQ (ou remova o item incompleto).',
      });
      return;
    }

    const builtFaq = faqItems
      .map((item) => ({
        question: item.question.trim().slice(0, 240),
        answer: item.answer.trim().slice(0, 1500),
      }))
      .filter((item) => item.question.length > 0 && item.answer.length > 0)
      .slice(0, 15);

    const keywords = keywordsText
      .split(',')
      .map((k) => k.trim())
      .filter((k) => k.length > 0)
      .slice(0, 15);

    const trimmedCover = coverImage.trim();
    if (trimmedCover && !isSafeBlogCoverImageUrl(trimmedCover)) {
      setFeedback({
        type: 'error',
        text: 'Informe uma URL de imagem válida (https:// ou /) ou envie uma imagem do seu dispositivo.',
      });
      return;
    }

    setSaving(true);
    setFeedback(null);
    const res = await onSaveBlogPost({
      slug: resolvedSlug,
      title: cleanTitle,
      excerpt: cleanExcerpt,
      category,
      author: author.trim() || 'Equipe Editorial RH Olímpia',
      coverImage: trimmedCover,
      readingTime: readingTime.trim() || '5 min de leitura',
      publishedAt: publishedAt || new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
      keywords,
      sections: builtSections,
      faq: builtFaq,
      published,
    });
    setSaving(false);

    if (!res.ok) {
      setFeedback({
        type: 'error',
        text: res.error || 'Não foi possível salvar o artigo na nuvem.',
      });
      return;
    }

    setFeedback({
      type: 'ok',
      text: published
        ? `Artigo "${cleanTitle}" salvo e publicado no blog.`
        : `Artigo "${cleanTitle}" salvo como rascunho.`,
    });
    setIsFormOpen(false);
    setEditingExistingSlug(null);
  };

  const handleTogglePublished = async (art: BlogArticle) => {
    if (!onSaveBlogPost) return;
    setTogglingSlug(art.slug);
    setFeedback(null);
    const nextPublished = art.published === false;
    const res = await onSaveBlogPost({
      slug: art.slug,
      title: art.title,
      excerpt: art.excerpt,
      category: art.category,
      author: art.author,
      ...(art.coverImage ? { coverImage: art.coverImage } : {}),
      readingTime: art.readingTime,
      publishedAt: art.publishedAt,
      updatedAt: new Date().toISOString().slice(0, 10),
      keywords: art.keywords,
      sections: art.sections,
      faq: art.faq || [],
      published: nextPublished,
    });
    setTogglingSlug(null);

    if (res.ok) {
      setFeedback({
        type: 'ok',
        text: nextPublished
          ? `"${art.title}" publicado no portal e incluído no sitemap.`
          : `"${art.title}" movido para rascunho (visível apenas para o administrador).`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error || 'Não foi possível alterar o status de publicação.',
      });
    }
  };

  const handleConfirmDelete = async (slugToDelete: string) => {
    if (!onDeleteBlogPost) return;
    setDeletingSlug(slugToDelete);
    setFeedback(null);
    const res = await onDeleteBlogPost(slugToDelete);
    setDeletingSlug(null);
    setConfirmDeleteSlug(null);
    if (res.ok) {
      const restored = DEFAULT_BUILT_IN_SLUGS.has(slugToDelete.toLowerCase());
      setFeedback({
        type: 'ok',
        text: restored
          ? 'Alterações na nuvem removidas. O artigo voltou ao texto padrão do portal.'
          : 'Artigo excluído da nuvem com sucesso.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error || 'Erro ao excluir artigo da nuvem.',
      });
    }
  };

  if (isFormOpen) {
    const isEditing = Boolean(editingExistingSlug);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {isEditing ? 'Editar artigo do blog' : 'Novo artigo no blog'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Artigos publicados aparecem imediatamente em /blog, na página inicial e no sitemap.xml.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsFormOpen(false);
              setEditingExistingSlug(null);
              setFeedback(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Voltar aos artigos</span>
          </button>
        </div>

        {blogSyncWarning && (
          <div
            role="alert"
            className="px-3.5 py-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900 flex items-start gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold">Aviso de sincronização do banco de dados</p>
              <p className="text-amber-800 leading-relaxed">{blogSyncWarning}</p>
            </div>
          </div>
        )}

        {feedback && (
          <div
            role="status"
            className={`px-3.5 py-2.5 rounded-lg border text-xs font-medium flex items-center gap-2 ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Título do artigo *
              </label>
              <input
                type="text"
                required
                minLength={4}
                maxLength={200}
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Ex.: Guia prático: como se destacar em entrevistas em Olímpia"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Slug da URL *
              </label>
              <input
                type="text"
                required
                disabled={isEditing}
                maxLength={110}
                value={slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]+/g, '-'));
                }}
                placeholder="como-se-destacar-entrevistas-olimpia"
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-lg disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
              <p className="text-[11px] text-slate-500 mt-1 font-mono truncate">
                /blog/{slug || 'seu-slug-aqui'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Categoria *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BlogCategory)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Autor *</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tempo de leitura *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={40}
                  value={readingTime}
                  onChange={(e) => setReadingTime(e.target.value)}
                  placeholder="5 min de leitura"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Publicação *
                </label>
                <input
                  type="date"
                  required
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                />
              </div>
            </div>

            {/* Cover Photo Editor */}
            <div className="md:col-span-2 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-900">
                    Foto de capa do artigo
                  </label>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Exibida nos cartões do blog, na página inicial e no topo da leitura do artigo.
                  </p>
                </div>
                {coverImage.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCoverImage('');
                      setCoverError(null);
                      setPreviewLoadFailed(false);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-white hover:bg-red-50 border border-red-200 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Usar foto padrão</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5 space-y-1.5">
                  <div className="aspect-[16/9] w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-200">
                    <img
                      src={resolveBlogCoverImage(category, slug || title || 'artigo', coverImage)}
                      alt={title ? `Prévia da capa: ${title}` : 'Prévia da foto de capa do artigo'}
                      referrerPolicy="no-referrer"
                      onLoad={() => setPreviewLoadFailed(false)}
                      onError={() => setPreviewLoadFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {coverImage.trim().startsWith('data:image/')
                      ? 'Foto enviada do computador (otimizada para publicação)'
                      : coverImage.trim().length > 0
                        ? 'Foto personalizada selecionada'
                        : `Foto automática da categoria ${category}`}
                  </p>
                  {previewLoadFailed && (
                    <p className="text-[11px] font-medium text-red-700">
                      Não foi possível carregar esta URL de imagem. Envie um arquivo ou escolha outra opção.
                    </p>
                  )}
                </div>

                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer whitespace-nowrap shrink-0">
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {uploadingCover
                          ? 'Processando foto...'
                          : coverImage.trim().length > 0
                            ? 'Trocar foto (enviar arquivo)'
                            : 'Enviar foto do computador'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="sr-only"
                        disabled={uploadingCover}
                        onChange={(e) => {
                          void handleCoverFileUpload(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    <span className="text-[11px] text-slate-500">
                      JPG, PNG ou WebP (otimizada automaticamente)
                    </span>
                  </div>

                  {coverError && (
                    <p className="text-xs font-medium text-red-700">{coverError}</p>
                  )}

                  <div>
                    <label
                      htmlFor="blog-cover-url-input"
                      className="block text-[11px] font-semibold text-slate-700 mb-1"
                    >
                      Ou informe o link / caminho da imagem
                    </label>
                    <input
                      id="blog-cover-url-input"
                      type="text"
                      maxLength={1000}
                      value={coverImage.trim().startsWith('data:image/') ? '' : coverImage}
                      onChange={(e) => {
                        setCoverImage(e.target.value);
                        setCoverError(null);
                        setPreviewLoadFailed(false);
                      }}
                      placeholder={
                        coverImage.trim().startsWith('data:image/')
                          ? 'Foto enviada via arquivo — cole uma URL aqui apenas para substituir'
                          : 'https://... ou escolha uma imagem pronta abaixo'
                      }
                      className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-slate-700">
                      Ou escolha da galeria editorial do portal
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {BLOG_COVER_PRESETS.map((preset) => {
                        const isSelected = coverImage.trim() === preset.url;
                        return (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => {
                              setCoverImage(preset.url);
                              setCoverError(null);
                              setPreviewLoadFailed(false);
                            }}
                            title={preset.label}
                            className={`group text-left rounded-lg overflow-hidden border bg-white cursor-pointer transition-colors ${
                              isSelected
                                ? 'border-blue-700 ring-2 ring-blue-700/30'
                                : 'border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                              <img
                                src={preset.url}
                                alt={preset.label}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="block px-1.5 py-1 text-[10px] font-medium text-slate-700 truncate">
                              {preset.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Resumo / Meta Description (SEO) *
                </label>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  {excerpt.length}/600
                </span>
              </div>
              <textarea
                rows={3}
                required
                minLength={10}
                maxLength={600}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Resumo objetivo exibido no card do blog e nos resultados do Google."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Palavras-chave SEO (separadas por vírgula)
              </label>
              <input
                type="text"
                maxLength={500}
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="vagas em Olímpia, currículo Olímpia, entrevista de emprego"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>

            <div className="md:col-span-2">
              <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-800 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
                />
                <span>Publicado no portal (desmarque para manter como rascunho privado)</span>
              </label>
            </div>
          </div>

          {/* Sections Builder */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-sm font-bold text-slate-900">
                Seções do artigo ({sections.length}/15)
              </h4>
              <button
                type="button"
                disabled={sections.length >= 15}
                onClick={handleAddSection}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg disabled:opacity-50 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Adicionar seção</span>
              </button>
            </div>

            <div className="space-y-3">
              {sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-600 tabular-nums">
                      Seção {idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveSection(idx, -1)}
                        aria-label="Mover seção para cima"
                        className="p-1.5 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sections.length - 1}
                        onClick={() => handleMoveSection(idx, 1)}
                        aria-label="Mover seção para baixo"
                        className="p-1.5 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={sections.length <= 1}
                        onClick={() => handleRemoveSection(sec.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-red-700 bg-white hover:bg-red-50 border border-red-200 rounded-lg disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remover</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Subtítulo da seção *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={sec.heading}
                      onChange={(e) => handleUpdateSection(sec.id, { heading: e.target.value })}
                      placeholder="Ex.: 1. Prepare suas experiências principais"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Parágrafos (separe cada parágrafo com Enter)
                    </label>
                    <textarea
                      rows={4}
                      value={sec.paragraphsText}
                      onChange={(e) =>
                        handleUpdateSection(sec.id, { paragraphsText: e.target.value })
                      }
                      placeholder="Escreva o texto desta seção..."
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tópicos em lista (opcional — um item por linha)
                    </label>
                    <textarea
                      rows={3}
                      value={sec.bulletsText}
                      onChange={(e) => handleUpdateSection(sec.id, { bulletsText: e.target.value })}
                      placeholder="Primeiro item da lista&#10;Segundo item da lista"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ Builder */}
          <div className="pt-2 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-teal-700" aria-hidden="true" />
                  <span>Perguntas e Respostas — FAQ ({faqItems.length}/15)</span>
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Exibida ao final do artigo com marcação estruturada (Schema.org FAQPage) para o Google.
                </p>
              </div>
              <button
                type="button"
                disabled={faqItems.length >= 15}
                onClick={handleAddFaqItem}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg disabled:opacity-50 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Adicionar pergunta</span>
              </button>
            </div>

            {faqItems.length === 0 ? (
              <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-4 text-center space-y-1.5">
                <p className="text-xs font-medium text-slate-600">
                  Nenhuma pergunta adicionada neste artigo ainda.
                </p>
                <p className="text-[11px] text-slate-500">
                  Clique em “Adicionar pergunta” para incluir dúvidas frequentes e respostas objetivas.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {faqItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-600 tabular-nums">
                        Pergunta {idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveFaqItem(idx, -1)}
                          aria-label="Mover pergunta para cima"
                          className="p-1.5 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === faqItems.length - 1}
                          onClick={() => handleMoveFaqItem(idx, 1)}
                          aria-label="Mover pergunta para baixo"
                          className="p-1.5 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveFaqItem(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-red-700 bg-white hover:bg-red-50 border border-red-200 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Remover</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-slate-700">
                          Pergunta *
                        </label>
                        <span className="text-[11px] font-mono tabular-nums text-slate-400">
                          {item.question.length}/240
                        </span>
                      </div>
                      <input
                        type="text"
                        maxLength={240}
                        value={item.question}
                        onChange={(e) =>
                          handleUpdateFaqItem(item.id, { question: e.target.value })
                        }
                        placeholder="Ex.: Preciso colocar foto no currículo para vagas em Olímpia?"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-slate-700">
                          Resposta *
                        </label>
                        <span className="text-[11px] font-mono tabular-nums text-slate-400">
                          {item.answer.length}/1500
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        maxLength={1500}
                        value={item.answer}
                        onChange={(e) =>
                          handleUpdateFaqItem(item.id, { answer: e.target.value })
                        }
                        placeholder="Escreva uma resposta clara e direta para o leitor..."
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                setIsFormOpen(false);
                setEditingExistingSlug(null);
                setFeedback(null);
              }}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {saving
                  ? 'Salvando...'
                  : published
                    ? 'Salvar e publicar'
                    : 'Salvar rascunho'}
              </span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Gerenciamento do Blog e Artigos
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {publishedCount} publicado{publishedCount === 1 ? '' : 's'} · {draftCount} rascunho
            {draftCount === 1 ? '' : 's'} · sincronização em tempo real com Firestore e sitemap
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span>Novo artigo</span>
        </button>
      </div>

      {blogSyncWarning && (
        <div
          role="alert"
          className="px-3.5 py-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900 flex items-start gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">Limite diário gratuito do Firestore atingido</p>
            <p className="text-amber-800 leading-relaxed">
              {blogSyncWarning}{' '}
              <a
                href="https://console.firebase.google.com/project/gen-lang-client-0415141841/firestore/databases/ai-studio-remixrhiquegami-ef4cdbb5-25a2-4707-a8f4-5cc9474e9831/data?openUpgradeDialog=true"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950"
              >
                Ver banco / upgrade no Firebase Console
              </a>
              .
            </p>
          </div>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`px-3.5 py-2.5 rounded-lg border text-xs font-medium flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `Todos (${articles.length})` },
              { id: 'published', label: `Publicados (${publishedCount})` },
              { id: 'draft', label: `Rascunhos (${draftCount})` },
            ] as const
          ).map((f) => {
            const active = statusFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Filtrar artigos por título ou slug..."
          aria-label="Filtrar artigos por título ou slug"
          className="w-full sm:w-64 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
        />
      </div>

      {filteredArticles.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center space-y-2">
          <BookOpen className="w-6 h-6 text-slate-400 mx-auto" aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-800">Nenhum artigo encontrado</p>
          <p className="text-xs text-slate-500">
            Ajuste os filtros acima ou crie um novo artigo clicando em “Novo artigo”.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {filteredArticles.map((art) => {
            const isBuiltIn = DEFAULT_BUILT_IN_SLUGS.has(art.slug.toLowerCase());
            const isPublished = art.published !== false;
            const isConfirming = confirmDeleteSlug === art.slug;

            return (
              <div key={art.slug} className="p-4 space-y-2.5">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="hidden sm:block w-24 aspect-[16/9] rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0 mt-0.5">
                      <img
                        src={resolveBlogCoverImage(art.category, art.slug, art.coverImage)}
                        alt={art.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
                        <span className="font-semibold text-blue-700">{art.category}</span>
                        <span>·</span>
                        <span
                          className={
                            isPublished
                              ? 'font-semibold text-emerald-700'
                              : 'font-semibold text-amber-700'
                          }
                        >
                          {isPublished ? 'Publicado' : 'Rascunho'}
                        </span>
                        <span>·</span>
                        <span>{art.isCloudSaved ? 'Salvo na nuvem' : 'Modelo padrão'}</span>
                        <span>·</span>
                        <span>{formatShortDate(art.publishedAt)}</span>
                        <span>·</span>
                        <span>{art.sections.length} seções</span>
                        {art.faq && art.faq.length > 0 && (
                          <>
                            <span>·</span>
                            <span className="text-teal-700 font-medium">
                              {art.faq.length} FAQ
                            </span>
                          </>
                        )}
                      </div>

                      <h4 className="font-display text-sm font-bold text-slate-900 leading-snug">
                        {art.title}
                      </h4>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {art.excerpt}
                      </p>

                      <p className="text-[11px] font-mono text-slate-400 truncate">
                        /blog/{art.slug}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {onPreviewArticle && (
                      <button
                        type="button"
                        onClick={() => onPreviewArticle(art.slug)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Visualizar</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openEditForm(art)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Editar</span>
                    </button>

                    <button
                      type="button"
                      disabled={togglingSlug === art.slug}
                      onClick={() => handleTogglePublished(art)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg disabled:opacity-50 cursor-pointer"
                    >
                      {isPublished ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Rascunho</span>
                        </>
                      ) : (
                        <>
                          <Globe className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                          <span className="text-emerald-700">Publicar</span>
                        </>
                      )}
                    </button>

                    {art.isCloudSaved && onDeleteBlogPost && !isConfirming && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteSlug(art.slug)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                      >
                        {isBuiltIn ? (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Restaurar</span>
                          </>
                        ) : (
                          <>
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Excluir</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {isConfirming && (
                  <div className="bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="text-xs text-red-800 font-medium">
                      {isBuiltIn
                        ? 'Remover a versão salva na nuvem e restaurar o conteúdo padrão deste artigo?'
                        : `Excluir permanentemente o artigo "${art.title}"?`}
                    </p>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteSlug(null)}
                        className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-md cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        disabled={deletingSlug === art.slug}
                        onClick={() => handleConfirmDelete(art.slug)}
                        className="px-2.5 py-1 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-md disabled:opacity-50 cursor-pointer"
                      >
                        {deletingSlug === art.slug
                          ? 'Processando...'
                          : isBuiltIn
                            ? 'Confirmar restauração'
                            : 'Confirmar exclusão'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
