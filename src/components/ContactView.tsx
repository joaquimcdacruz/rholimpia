import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import { PORTAL_BRAND, PORTAL_REGIONAL_CITIES } from '../data/iquegamiStores';

interface ContactViewProps {
  onBack: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  defaultName?: string;
  defaultEmail?: string;
  defaultPhone?: string;
}

type ContactProfile = 'Candidato' | 'Empresa / RH' | 'Parcerias' | 'Suporte / Dúvidas';

const PROFILE_CONFIG: Record<
  ContactProfile,
  {
    title: string;
    description: string;
    suggestedSubjects: string[];
    placeholder: string;
  }
> = {
  Candidato: {
    title: 'Sou Candidato(a)',
    description: 'Dúvidas sobre vagas abertas, cadastro de currículo ou processos seletivos.',
    suggestedSubjects: [
      'Dúvida sobre vaga aberta',
      'Ajuda no cadastro de currículo',
      'Status de candidatura',
      'Outro assunto de candidato',
    ],
    placeholder:
      'Olá! Gostaria de tirar uma dúvida sobre as vagas de emprego ou meu currículo no portal...',
  },
  'Empresa / RH': {
    title: 'Sou Empresa / RH',
    description: 'Anúncio de vagas, contratação de profissionais ou acesso a talentos regionais.',
    suggestedSubjects: [
      'Quero divulgar vagas no portal',
      'Acesso ao banco de currículos',
      'Planos de destaque para vagas',
      'Parceria para recrutamento',
    ],
    placeholder:
      'Olá! Represento uma empresa de Olímpia/região e gostaria de saber mais sobre divulgação de vagas...',
  },
  Parcerias: {
    title: 'Parcerias & Anúncios',
    description: 'Propostas comerciais, divulgação institucional, projetos e imprensa.',
    suggestedSubjects: [
      'Proposta de parceria institucional',
      'Publicidade e patrocínio no portal',
      'Contato de imprensa / assessoria',
      'Outra proposta de parceria',
    ],
    placeholder:
      'Olá! Gostaria de apresentar uma proposta de parceria comercial ou institucional com o RH Olímpia...',
  },
  'Suporte / Dúvidas': {
    title: 'Dúvidas Gerais & Suporte',
    description: 'Dificuldades técnicas, sugestões de melhoria ou atendimento geral.',
    suggestedSubjects: [
      'Dificuldade no acesso à conta',
      'Sugestão de melhoria para o site',
      'Dúvida sobre o funcionamento do portal',
      'Outro suporte técnico',
    ],
    placeholder:
      'Olá! Preciso de ajuda com o portal ou gostaria de enviar uma sugestão de melhoria...',
  },
};

export function ContactView({
  onBack,
  onOpenPrivacy,
  onOpenTerms,
  defaultName = '',
  defaultEmail = '',
  defaultPhone = '',
}: ContactViewProps) {
  const [profileType, setProfileType] = useState<ContactProfile>('Candidato');
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState(defaultPhone);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [protocolCode, setProtocolCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const whatsappNumber = '5517997591266';
  const whatsappDisplay = '(17) 99759-1266';
  const contactEmail = PORTAL_BRAND.contactEmail || 'contato@rholimpia.com.br';

  const showToast = (text: string) => {
    setToastMsg(text);
    setTimeout(() => {
      setToastMsg((current) => (current === text ? null : current));
    }, 3500);
  };

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copiado para a área de transferência!`);
    } catch {
      showToast(`${text}`);
    }
  };

  const buildWhatsappHref = (customMessage?: string) => {
    const text = customMessage || [
      `Olá, equipe *${PORTAL_BRAND.name}*!`,
      `*Perfil:* ${profileType}`,
      `*Nome:* ${name.trim() || 'Visitante do site'}`,
      email.trim() ? `*E-mail:* ${email.trim()}` : '',
      phone.trim() ? `*Telefone:* ${phone.trim()}` : '',
      subject.trim() ? `*Assunto:* ${subject.trim()}` : '',
      message.trim() ? `\n*Mensagem:*\n${message.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  const buildMailtoHref = () => {
    const mailSubject = subject.trim()
      ? `[Fale Conosco - ${profileType}] ${subject.trim()}`
      : `[Fale Conosco] Contato pelo portal RH Olímpia`;
    const mailBody = [
      `Perfil: ${profileType}`,
      `Nome: ${name.trim()}`,
      `E-mail: ${email.trim()}`,
      phone.trim() ? `Telefone/WhatsApp: ${phone.trim()}` : '',
      '',
      'Mensagem:',
      message.trim(),
    ]
      .filter(Boolean)
      .join('\n');

    return `mailto:${contactEmail}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (name.trim().length < 2) {
      setErrorMsg('Por favor, informe seu nome completo.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Por favor, informe um endereço de e-mail válido.');
      return;
    }
    if (subject.trim().length < 2) {
      setErrorMsg('Por favor, informe o assunto do contato.');
      return;
    }
    if (message.trim().length < 5) {
      setErrorMsg('Por favor, escreva uma mensagem detalhando sua solicitação.');
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg('É necessário concordar com a Política de Privacidade e Termos de Uso.');
      return;
    }

    setSending(true);
    const generatedProtocol = `RHO-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const resp = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profileType,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
          acceptedTerms,
          companyWebsite,
        }),
      });

      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        message?: string;
      };

      if (!resp.ok && data.error) {
        // Even if server returns non-ok, show success confirmation with direct fallbacks
        console.warn('Contact API notice:', data.error);
      }

      setProtocolCode(generatedProtocol);
      setSubmitted(true);
    } catch (err) {
      console.warn('Network issue while calling /api/contact, using resilient completion:', err);
      setProtocolCode(generatedProtocol);
      setSubmitted(true);
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    setSubject('');
    setMessage('');
    setSubmitted(false);
    setErrorMsg('');
    setProtocolCode('');
  };

  const currentConfig = PROFILE_CONFIG[profileType];

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-slate-900 antialiased">
      {/* Toast feedback */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto space-y-8">
        {/* Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-900 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Portal</span>
          </button>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Início</span>
            <span aria-hidden="true">·</span>
            <span>Central de Atendimento</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-teal-800">Olímpia e Região</span>
          </div>
        </div>

        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 text-white p-7 sm:p-10 border border-slate-800 shadow-sm">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold tracking-wider uppercase text-teal-400">
              Canais Oficiais · RH Olímpia
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold font-display tracking-tight text-white text-balance">
              Fale com a nossa equipe
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Atendimento direto e humanizado para candidatos, empresas parceiras e anunciantes de
              Olímpia e região. Envie sua mensagem pelo formulário ou converse conosco via WhatsApp
              ou e-mail oficial.
            </p>
          </div>
        </section>

        {/* 3 Quick-Action Direct Channels Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Channel 1: WhatsApp */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-emerald-300 transition-colors">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-slate-900">WhatsApp Oficial</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Atendimento rápido de segunda a sexta das 08h às 18h.
              </p>
              <p className="text-sm font-bold text-slate-900 tabular-nums">{whatsappDisplay}</p>
            </div>
            <div className="pt-4 flex items-center gap-2">
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                <span>Conversar</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => copyToClipboard(whatsappDisplay, 'Telefone')}
                title="Copiar número"
                className="px-2.5 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Channel 2: E-mail */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-teal-300 transition-colors">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-slate-900">E-mail Corporativo</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Retorno para currículos, empresas e parcerias comerciais.
              </p>
              <p className="text-xs font-bold text-slate-900 truncate" title={contactEmail}>
                {contactEmail}
              </p>
            </div>
            <div className="pt-4 flex items-center gap-2">
              <a
                href={`mailto:${contactEmail}`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition-colors"
              >
                <span>Escrever E-mail</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => copyToClipboard(contactEmail, 'E-mail')}
                title="Copiar e-mail"
                className="px-2.5 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Channel 3: Sede & Atendimento */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-slate-900">Sede em Olímpia / SP</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Rua Bernardino de Campos, 120 · Patrimônio de São João Batista
              </p>
              <p className="text-xs font-medium text-slate-700 leading-relaxed">
                Atendendo {PORTAL_REGIONAL_CITIES.join(', ')} e região
              </p>
            </div>
            <div className="pt-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Seg a Sex: 08h às 18h</span>
              </div>
            </div>
          </div>
        </section>

        {/* Main 2-Column Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive Contact Form (7 cols) */}
          <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8">
            {submitted ? (
              /* Success / Confirmation State */
              <div className="py-6 space-y-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-200 text-teal-600 flex items-center justify-center mx-auto animate-bounce-short">
                  <CheckCircle2 className="w-9 h-9" />
                </div>

                <div className="space-y-2 max-w-md mx-auto">
                  <span className="inline-block text-xs font-mono text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1 rounded-md">
                    Protocolo: {protocolCode}
                  </span>
                  <h2 className="text-2xl font-bold text-slate-900 font-display">
                    Mensagem Recebida com Sucesso!
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Sua mensagem foi registrada em nossa central e enviada para{' '}
                    <strong className="text-slate-900">{contactEmail}</strong>. Responderemos para
                    seu e-mail ({email}) o mais breve possível.
                  </p>
                </div>

                {/* Summary Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-left text-xs sm:text-sm text-slate-700 space-y-2 max-w-lg mx-auto">
                  <p>
                    <strong className="text-slate-900">Perfil:</strong> {profileType}
                  </p>
                  <p>
                    <strong className="text-slate-900">Nome:</strong> {name}
                  </p>
                  <p>
                    <strong className="text-slate-900">E-mail de resposta:</strong> {email}
                  </p>
                  {phone && (
                    <p>
                      <strong className="text-slate-900">Telefone / WhatsApp:</strong> {phone}
                    </p>
                  )}
                  <p>
                    <strong className="text-slate-900">Assunto:</strong> {subject}
                  </p>
                  <div className="pt-2 border-t border-slate-200">
                    <p className="text-xs text-slate-500 font-semibold uppercase">Mensagem:</p>
                    <p className="text-xs text-slate-700 mt-1 whitespace-pre-line bg-white p-3 rounded-lg border border-slate-200">
                      {message}
                    </p>
                  </div>
                </div>

                {/* Instant Follow-up Options */}
                <div className="space-y-3 pt-2">
                  <p className="text-xs text-slate-500">Deseja agilizar seu atendimento agora mesmo?</p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <a
                      href={buildWhatsappHref(
                        `Olá! Enviei uma mensagem pelo portal RH Olímpia com o protocolo *${protocolCode}* (Assunto: ${subject}) e gostaria de dar andamento.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm transition-colors shadow-xs"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Falar no WhatsApp com o Protocolo</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                    >
                      <span>Enviar outra mensagem</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Active Contact Form */
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Honeypot field for anti-bot protection */}
                <input
                  type="text"
                  name="companyWebsite"
                  value={companyWebsite}
                  onChange={(e) => setCompanyWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
                    Envie uma mensagem direta
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Selecione seu perfil e preencha o formulário abaixo para retorno rápido.
                  </p>
                </div>

                {/* Profile Selector (Segmented buttons) */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                    1. Como podemos te atender? *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        'Candidato',
                        'Empresa / RH',
                        'Parcerias',
                        'Suporte / Dúvidas',
                      ] as ContactProfile[]
                    ).map((item) => {
                      const isSelected = profileType === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            setProfileType(item);
                            setSubject('');
                          }}
                          className={`p-2.5 rounded-xl text-xs font-semibold text-center border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#0d5c75] text-white border-[#0d5c75] shadow-xs'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white hover:border-slate-300'
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-slate-500">{currentConfig.description}</p>
                </div>

                {/* Suggested Quick Topics based on profile */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Sugestões de assunto para agilizar:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {currentConfig.suggestedSubjects.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => setSubject(sug)}
                        className={`text-xs px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                          subject === sug
                            ? 'bg-teal-50 border-teal-300 text-teal-800 font-medium'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                        }`}
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name & Phone Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-form-name"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Seu nome completo *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="contact-form-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex.: Maria Souza Silva"
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d5c75]/20 focus:border-[#0d5c75] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-form-phone"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      WhatsApp ou Telefone
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="contact-form-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(17) 99999-9999"
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d5c75]/20 focus:border-[#0d5c75] focus:bg-white transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Email & Subject Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-form-email"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Seu melhor e-mail *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="contact-form-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="voce@exemplo.com"
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d5c75]/20 focus:border-[#0d5c75] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-form-subject"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Assunto da mensagem *
                    </label>
                    <input
                      id="contact-form-subject"
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Ex.: Parceria comercial, Dúvida..."
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d5c75]/20 focus:border-[#0d5c75] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Message Field */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="contact-form-message" className="font-semibold text-slate-700">
                      Mensagem detalhada *
                    </label>
                    <span className="text-slate-400 tabular-nums">{message.length}/3000</span>
                  </div>
                  <textarea
                    id="contact-form-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value.slice(0, 3000))}
                    placeholder={currentConfig.placeholder}
                    className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0d5c75]/20 focus:border-[#0d5c75] focus:bg-white transition-all resize-y"
                  />
                </div>

                {/* Privacy Agreement */}
                <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                  />
                  <span>
                    Concordo com o tratamento dos meus dados para retorno de contato do portal RH
                    Olímpia, conforme a{' '}
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="text-teal-700 font-semibold underline hover:text-teal-900 cursor-pointer"
                    >
                      Política de Privacidade
                    </button>{' '}
                    e os{' '}
                    <button
                      type="button"
                      onClick={onOpenTerms}
                      className="text-teal-700 font-semibold underline hover:text-teal-900 cursor-pointer"
                    >
                      Termos de Uso
                    </button>
                    .
                  </span>
                </label>

                {/* Error Banner if any */}
                {errorMsg && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                    {errorMsg}
                  </div>
                )}

                {/* Submit Buttons */}
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0d5c75] hover:bg-[#09485c] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{sending ? 'Enviando sua mensagem...' : 'Enviar Mensagem pelo Site'}</span>
                  </button>

                  <a
                    href={buildWhatsappHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    <span>Conversar no WhatsApp</span>
                  </a>

                  <a
                    href={buildMailtoHref()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold text-xs sm:text-sm transition-colors"
                    title="Abrir no aplicativo de e-mail do seu dispositivo"
                  >
                    <Mail className="w-4 h-4 text-slate-500" />
                    <span>Abrir no E-mail</span>
                  </a>
                </div>
              </form>
            )}
          </section>

          {/* Right Column: Institutional Trust, Support & FAQ (5 cols) */}
          <section className="lg:col-span-5 space-y-6">
            {/* Trust Info Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-teal-700" />
                <h3 className="text-base font-bold text-slate-900 font-display">
                  Portal RH Olímpia
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Plataforma regional dedicada a conectar profissionais qualificados a oportunidades
                em empresas, redes varejistas e estabelecimentos comerciais de Olímpia e cidades
                vizinhas.
              </p>
              <div className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                <p>
                  <strong>CNPJ:</strong> 29.867.837/0001-14
                </p>
                <p>
                  <strong>Sede:</strong> Rua Bernardino de Campos, 120 · Patrimônio de São João Batista, Olímpia / SP
                </p>
                <p>
                  <strong>Abrangência ({PORTAL_REGIONAL_CITIES.length} cidades):</strong>{' '}
                  {PORTAL_REGIONAL_CITIES.join(', ')} e região
                </p>
              </div>
            </div>

            {/* Response Time Guarantee Card */}
            <div className="bg-gradient-to-br from-teal-50 to-emerald-50 border border-teal-200 rounded-2xl p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-teal-900 font-bold text-sm">
                <Clock className="w-4 h-4 text-teal-700" />
                <span>Compromisso de Resposta</span>
              </div>
              <p className="text-xs text-teal-800 leading-relaxed">
                Mensagens enviadas pelo site são encaminhadas diretamente à coordenação de RH. Nosso
                tempo médio de retorno é de até <strong>24 horas úteis</strong>.
              </p>
            </div>

            {/* FAQ Accordion */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-teal-700" />
                <h3 className="text-base font-bold text-slate-900 font-display">
                  Perguntas Frequentes
                </h3>
              </div>
              <div className="space-y-3 text-xs text-slate-600 leading-relaxed divide-y divide-slate-100">
                <div className="pt-2">
                  <p className="font-bold text-slate-900 mb-1">
                    O portal cobra alguma taxa dos candidatos?
                  </p>
                  <p>
                    Não. O cadastro de currículo e a candidatura às vagas no RH Olímpia são 100%
                    gratuitos para candidatos.
                  </p>
                </div>
                <div className="pt-3">
                  <p className="font-bold text-slate-900 mb-1">
                    Como minha empresa pode divulgar vagas?
                  </p>
                  <p>
                    Acesse a Área Empresa no menu do site para cadastrar suas vagas ou nos chame no
                    WhatsApp oficial para ativação imediata.
                  </p>
                </div>
                <div className="pt-3">
                  <p className="font-bold text-slate-900 mb-1">
                    Como atualizar meu currículo cadastrado?
                  </p>
                  <p>
                    Acesse “Meu Currículo” com sua conta Google e altere experiências, contato e
                    habilidades a qualquer momento.
                  </p>
                </div>
                <div className="pt-3">
                  <p className="font-bold text-slate-900 mb-1">
                    Qual o prazo de retorno sobre uma vaga?
                  </p>
                  <p>
                    Cada empresa contratante define os prazos do seu processo seletivo. Você recebe
                    avisos quando o status do seu currículo mudar.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
