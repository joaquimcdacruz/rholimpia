import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  User,
} from 'lucide-react';
import { PORTAL_BRAND } from '../data/iquegamiStores';

interface ContactViewProps {
  onBack: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  defaultName?: string;
  defaultEmail?: string;
  defaultPhone?: string;
}

type ContactProfile = 'Candidato' | 'Empresa / RH' | 'Suporte / Dúvidas' | 'Parcerias';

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
  const [forwarded, setForwarded] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const whatsappNumber = '5517997591266';
  const contactEmail = PORTAL_BRAND.contactEmail;

  const buildWhatsappHref = () => {
    const text = [
      `Olá, equipe *${PORTAL_BRAND.name}*!`,
      `*Perfil:* ${profileType}`,
      `*Nome:* ${name.trim()}`,
      `*E-mail:* ${email.trim()}`,
      phone.trim() ? `*Telefone/WhatsApp:* ${phone.trim()}` : '',
      `*Assunto:* ${subject.trim()}`,
      `*Mensagem:* ${message.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  const buildMailtoHref = () => {
    const mailSubject = `[Fale Conosco - ${profileType}] ${subject.trim()}`;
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
    if (subject.trim().length < 3) {
      setErrorMsg('Por favor, informe o assunto do contato.');
      return;
    }
    if (message.trim().length < 10) {
      setErrorMsg('Escreva uma mensagem com pelo menos 10 caracteres.');
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg('É necessário concordar com a Política de Privacidade e Termos de Uso.');
      return;
    }

    setSending(true);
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
        forwarded?: boolean;
        error?: string;
      };
      if (!resp.ok) {
        setErrorMsg(data.error || 'Não foi possível enviar sua mensagem. Tente novamente.');
        return;
      }
      setForwarded(Boolean(data.forwarded));
      setSubmitted(true);
    } catch {
      setForwarded(false);
      setSubmitted(true);
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    setSubject('');
    setMessage('');
    setForwarded(false);
    setSubmitted(false);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Portal</span>
          </button>
          <span className="inline-flex items-center gap-2 text-xs font-medium text-teal-800 bg-teal-50 px-3.5 py-1.5 rounded-full border border-teal-200">
            <MessageCircle className="w-3.5 h-3.5 text-teal-600" />
            <span>Atendimento Direto · Olímpia e Região</span>
          </span>
        </div>

        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-900 text-white rounded-2xl px-6 sm:px-10 py-9 sm:py-11 shadow-sm border border-slate-800">
          <div className="max-w-3xl space-y-3">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-teal-300">
              Central de Atendimento · {PORTAL_BRAND.name}
            </span>
            <h1 className="text-2xl sm:text-4xl font-bold font-display tracking-tight">
              Fale Conosco
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Tem dúvidas sobre vagas, cadastro de currículo, divulgação de oportunidades para sua empresa ou suporte no portal? Envie sua mensagem ou fale diretamente pelos nossos canais oficiais.
            </p>
          </div>
        </div>

        {/* Main 2-column content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
            {submitted ? (
              <div className="py-6 space-y-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-200 text-teal-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
                    {forwarded
                      ? `Mensagem encaminhada para ${contactEmail}!`
                      : 'Conclua o envio da sua mensagem'}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {forwarded
                      ? `Sua mensagem foi enviada automaticamente para ${contactEmail}. Nossa equipe responderá para o seu e-mail (${email}) em breve.`
                      : `Clique em um dos botões abaixo para enviar sua mensagem preenchida diretamente para ${contactEmail} ou pelo WhatsApp.`}
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left text-xs sm:text-sm text-slate-700 space-y-1.5 max-w-lg mx-auto">
                  <p><strong>Perfil:</strong> {profileType}</p>
                  <p><strong>Nome:</strong> {name}</p>
                  <p><strong>E-mail:</strong> {email}</p>
                  {phone && <p><strong>WhatsApp/Telefone:</strong> {phone}</p>}
                  <p><strong>Assunto:</strong> {subject}</p>
                  <p className="pt-1 text-slate-600 whitespace-pre-line">{message}</p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <a
                    href={buildWhatsappHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-xs transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{forwarded ? 'Falar também no WhatsApp' : 'Enviar pelo WhatsApp'}</span>
                  </a>
                  {!forwarded && (
                    <a
                      href={buildMailtoHref()}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-xs transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Enviar por E-mail</span>
                    </a>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-900 underline cursor-pointer"
                  >
                    Enviar outra mensagem
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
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
                <div>
                  <h2 className="text-xl font-bold text-slate-900 font-display">
                    Envie sua mensagem
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Preencha os campos abaixo e responderemos o mais breve possível.
                  </p>
                </div>

                {/* Profile Selector */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Como podemos ajudar?
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        'Candidato',
                        'Empresa / RH',
                        'Suporte / Dúvidas',
                        'Parcerias',
                      ] as ContactProfile[]
                    ).map((option) => {
                      const active = profileType === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setProfileType(option)}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-center ${
                            active
                              ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-white'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Nome completo *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Seu nome completo"
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Telefone / WhatsApp
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(17) 99999-9999"
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 focus:bg-white transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      E-mail *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="voce@exemplo.com"
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Assunto *
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Ex.: Divulgar vaga, Dúvida no currículo..."
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Mensagem *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Descreva sua dúvida, solicitação ou proposta com detalhes..."
                    className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600 focus:bg-white transition-all resize-y"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                  />
                  <span>
                    Concordo com o tratamento dos meus dados para retorno de contato, conforme a{' '}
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

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                    {errorMsg}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0d5c75] hover:bg-[#09485c] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-xs transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{sending ? 'Encaminhando...' : 'Enviar Mensagem'}</span>
                  </button>
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                      `Olá, equipe ${PORTAL_BRAND.name}! Gostaria de atendimento.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold text-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    <span>Atendimento WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </div>

          {/* Right: Contact Details & FAQ */}
          <div className="lg:col-span-5 space-y-6">
            {/* Direct Contact Channels */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900 font-display">
                  Canais de Atendimento
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Atendimento para candidatos e empresas de Olímpia e região
                </p>
              </div>

              <div className="space-y-4">
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3.5 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 hover:bg-emerald-50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                      WhatsApp Oficial
                    </p>
                    <p className="text-base font-bold text-slate-900 mt-0.5">(17) 99759-1266</p>
                    <p className="text-xs text-emerald-700 mt-0.5">Clique para iniciar conversa</p>
                  </div>
                </a>

                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100/70 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      E-mail de Atendimento
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5 break-all">
                      {contactEmail}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Suporte, parcerias e atendimento comercial
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Endereço
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      Rua Bernardino de Campos, 120
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Patrimônio de São João Batista · Olímpia – SP
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="w-10 h-10 rounded-xl bg-sky-700 text-white flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Horário de Atendimento
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      Segunda a Sexta-feira
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">Das 08h00 às 18h00</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Company Registration */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-teal-700" />
                <h3 className="text-base font-bold text-slate-900 font-display">
                  Dados Institucionais
                </h3>
              </div>
              <div className="text-xs sm:text-sm text-slate-600 space-y-1.5">
                <p>
                  <strong className="text-slate-900">Empresa:</strong> RH Olímpia
                </p>
                <p>
                  <strong className="text-slate-900">CNPJ:</strong> 29.867.837/0001-14
                </p>
                <p>
                  <strong className="text-slate-900">Site Oficial:</strong>{' '}
                  <a
                    href={PORTAL_BRAND.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-700 font-semibold underline hover:text-teal-900"
                  >
                    {PORTAL_BRAND.website}
                  </a>
                </p>
                <p>
                  <strong className="text-slate-900">Área de atuação:</strong> Olímpia, Severínia, Guaraci, Cajobi, Bebedouro, Barretos, Catanduva e São José do Rio Preto
                </p>
              </div>
            </div>

            {/* Quick FAQ */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <HelpCircle className="w-5 h-5 text-teal-700" />
                <h3 className="text-base font-bold text-slate-900 font-display">
                  Dúvidas Frequentes
                </h3>
              </div>
              <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                <div className="pb-2.5 border-b border-slate-100">
                  <p className="font-semibold text-slate-900 mb-0.5">
                    O portal cobra alguma taxa dos candidatos?
                  </p>
                  <p>
                    Não. O cadastro de currículo e a candidatura às vagas no RH Olímpia são 100% gratuitos para candidatos.
                  </p>
                </div>
                <div className="pb-2.5 border-b border-slate-100">
                  <p className="font-semibold text-slate-900 mb-0.5">
                    Como minha empresa pode anunciar vagas?
                  </p>
                  <p>
                    Acesse a Área Empresa no topo do site, entre com sua conta Google corporativa e publique suas vagas gratuitamente.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900 mb-0.5">
                    Como enviar meu currículo para uma vaga?
                  </p>
                  <p>
                    Entre em “Meu Currículo”, preencha seus dados profissionais e depois clique em “Candidatar-se” na vaga desejada.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
