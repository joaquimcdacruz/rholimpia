import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Building2, CheckCircle2, ShieldCheck } from 'lucide-react';

interface CompanyRegistrationModalProps {
  open: boolean;
  onClose: () => void;
  firebaseUser?: User | null;
  onAuthEmployer: (payload: {
    companyName: string;
    cnpj?: string;
    sector?: string;
    city?: string;
    contactName?: string;
    contactEmail: string;
    contactPhone?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onSuccessRedirect: () => void;
}

export function CompanyRegistrationModal({
  open,
  onClose,
  firebaseUser,
  onAuthEmployer,
  onSuccessRedirect,
}: CompanyRegistrationModalProps) {
  const [companyName, setCompanyName] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [sector, setSector] = useState('Supermercados e Varejo Alimentício');
  const [city, setCity] = useState('Olímpia');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formFeedback, setFormFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (firebaseUser) {
      if (!contactEmail && firebaseUser.email) {
        setContactEmail(firebaseUser.email);
      }
      if (!contactName && firebaseUser.displayName) {
        setContactName(firebaseUser.displayName);
      }
    }
  }, [firebaseUser, contactEmail, contactName]);

  if (!open) return null;

  const handleRegisterCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactEmail.trim()) {
      setFormFeedback({
        type: 'error',
        text: 'Preencha o nome da empresa e o e-mail de contato.',
      });
      return;
    }
    setSubmitting(true);
    setFormFeedback(null);
    const res = await onAuthEmployer({
      companyName,
      cnpj,
      sector,
      city,
      contactName,
      contactEmail,
      contactPhone,
    });
    setSubmitting(false);
    if (res.ok) {
      setFormFeedback({
        type: 'success',
        text: 'Empresa cadastrada e autenticada com sucesso! Redirecionando para a Área RH...',
      });
      setTimeout(() => {
        onClose();
        onSuccessRedirect();
      }, 1500);
    } else {
      setFormFeedback({ type: 'error', text: res.error || 'Erro ao cadastrar empresa.' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 animate-in fade-in zoom-in-95 duration-150 text-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                Cadastrar Nova Empresa
              </h3>
              <p className="text-xs text-slate-500">
                Crie sua conta corporativa para gerenciar vagas e candidatos
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        {formFeedback && (
          <div
            className={`p-3.5 rounded-xl text-xs font-medium ${
              formFeedback.type === 'error'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}
          >
            {formFeedback.text}
          </div>
        )}

        {firebaseUser ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-900">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Conectado com Google: <strong>{firebaseUser.email}</strong>
              </span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-white px-2 py-0.5 rounded-full border border-emerald-200">
              Autenticado
            </span>
          </div>
        ) : (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-blue-900">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-blue-950">Acesso Corporativo com Google</p>
              <p className="text-[11px] text-blue-800 mt-0.5 leading-relaxed">
                Ao confirmar, você se conectará com sua conta Google para vincular e gerenciar a nova
                empresa com total segurança.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleRegisterCompany} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nome da Empresa / Razão Social *
            </label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Ex: Supermercados Exemplo Ltda"
              className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">CNPJ</label>
              <input
                type="text"
                value={cnpj}
                onChange={(e) => setCnpj(e.target.value)}
                placeholder="00.000.000/0001-00"
                className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cidade Principal
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Olímpia, SP"
                className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Setor / Atividade
            </label>
            <input
              type="text"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              placeholder="Ex: Supermercados e Varejo Alimentício"
              className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nome do Responsável
              </label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Seu Nome"
                className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Telefone / WhatsApp
              </label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="(17) 99999-9999"
                className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              E-mail de Acesso (RH) *
            </label>
            <input
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="rh@suaempresa.com.br"
              className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-red-600"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-xl shadow-md transition-colors cursor-pointer"
            >
              {submitting
                ? 'Cadastrando e autenticando...'
                : firebaseUser
                ? 'Cadastrar e Acessar Área RH'
                : 'Conectar Google e Cadastrar Empresa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
