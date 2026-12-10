import { Shield, ArrowLeft, Mail, Phone, MapPin, Globe } from 'lucide-react';
import { PORTAL_BRAND } from '../data/iquegamiStores';

interface PrivacyPolicyViewProps {
  onBack: () => void;
}

export function PrivacyPolicyView({ onBack }: PrivacyPolicyViewProps) {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top bar / Back button */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Portal</span>
          </button>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 bg-white px-3.5 py-2 rounded-xl border border-slate-200">
            <Shield className="w-3.5 h-3.5 text-teal-600" />
            <span>Atualizada em 10/12/2026 · Em conformidade com a LGPD (Lei nº 13.709/2018)</span>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-900 text-white px-6 sm:px-10 py-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-teal-500/20 flex items-center justify-center border border-teal-400/30">
                <Shield className="w-6 h-6 text-teal-300" />
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">Documento Legal</span>
                <h1 className="text-2xl sm:text-3xl font-bold font-display">Política de Privacidade e Segurança</h1>
              </div>
            </div>
            <p className="text-slate-300 text-sm max-w-2xl leading-relaxed mt-2">
              Esta página apresenta as informações sobre tratamento de dados pessoais utilizadas pelo {PORTAL_BRAND.name}. O conteúdo jurídico definitivo respeita todas as normas previstas na legislação vigente, em especial a Lei Geral de Proteção de Dados (LGPD).
            </p>
          </div>

          {/* Content Body */}
          <div className="px-6 sm:px-10 py-8 sm:py-12 space-y-8 text-slate-700 text-sm sm:text-base leading-relaxed">
            <div className="bg-amber-50/90 border border-amber-200 p-4 rounded-xl text-amber-950 text-xs sm:text-sm">
              <p className="font-semibold mb-1">Observação importante</p>
              O uso continuado do portal e o envio voluntário de cadastro ou currículo implicam ciência e concordância com os termos desta Política de Privacidade vigente a partir de 10 de dezembro de 2026.
            </div>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                1. Identificação do Operador e Controlador
              </h2>
              <p>
                Este site, {PORTAL_BRAND.name}, é operado, mantido e de inteira propriedade de <strong>RH Olímpia</strong>, inscrita no CNPJ nº 29.867.837/0001-14, com endereço na Rua Bernardino de Campos, 120 – Patrimônio de São João Batista, cidade de Olímpia e Estado de São Paulo.
              </p>
              <p>
                O site será tratado no decorrer dessa Política de Privacidade e Segurança como “nós”, “nos”, “conosco” e “nosso”.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                2. Informações Gerais
              </h2>
              <p>
                Este site realiza o tratamento de dados pessoais dos usuários desde a fase da sua coleta até a sua eliminação, respeitando a legislação do país onde foi criado. Atuando como controlador dos dados pessoais coletados por meio desse site, ficamos à disposição das normas trazidas na Lei Federal nº 13.709/2018 (Lei Geral de Proteção de Dados - LGPD).
              </p>
              <p>
                O site trabalha com todas as medidas necessárias para trazer segurança e proteção à privacidade de seus usuários, detalhando a atuação nas etapas de coleta, armazenamento, uso, compartilhamento e divulgação dos dados pessoais.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                3. Sobre o Nosso Site e Faixa Etária do Público-Alvo
              </h2>
              <p>
                Nosso site tem como principal objetivo informar e conectar candidatos a oportunidades de emprego, estágio, primeiro emprego e programas de aprendizagem em empresas na região de Olímpia e interior paulista, por meio da publicação de vagas, currículos digitais e conteúdos informativos. Assumimos compromisso total com a segurança e privacidade dos dados de nossos usuários durante todo o período de navegação.
              </p>
              <p>
                O cadastro regular na plataforma é indicado para pessoas a partir de <strong>16 anos</strong> interessadas nas oportunidades e conteúdos disponibilizados. Jovens com <strong>14 ou 15 anos</strong> podem realizar cadastro e candidatura exclusivamente para vagas enquadradas como <strong>Jovem Aprendiz</strong> (Lei nº 10.097/2000), sempre com ciência e consentimento expresso de seus pais ou responsáveis legais, nos termos do art. 14 da LGPD.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                4. Dados Coletados e Modo de Coleta
              </h2>
              <p>
                Os dados pessoais tratados pelo portal são fornecidos diretamente pelo usuário mediante autenticação e consentimento expresso, além de registros técnicos mínimos indispensáveis para segurança e estabilidade da navegação.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li><strong>Autenticação e contas (Google / Firebase):</strong> Nome, endereço de e-mail verificado e identificador único da conta Google para diferenciar com segurança perfis de candidatos e contas corporativas de empresas recrutadoras.</li>
                <li><strong>Currículos digitais e candidaturas:</strong> Telefone e WhatsApp de contato, cidade, bairro, objetivo profissional, experiências anteriores, formação acadêmica, competências, foto opcional de perfil e respostas enviadas diretamente nas vagas escolhidas pelo próprio candidato.</li>
                <li><strong>Alertas de vagas e notificações:</strong> Preferências de categorias e autorização voluntária (opt-in) para recebimento de avisos sobre movimentações de candidatura e novas vagas compatíveis.</li>
                <li><strong>Coleta automática e desempenho:</strong> Registros técnicos de navegação, métricas agregadas de acesso e preferências de consentimento de cookies.</li>
                <li><strong>Dados sensíveis:</strong> O site <strong>não</strong> coleta dados sensíveis sem necessidade legal; a informação opcional sobre pessoa com deficiência (PcD) no currículo é fornecida exclusivamente pelo próprio titular para concorrer a vagas compatíveis ou afirmativas.</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                5. Finalidade da Coleta de Dados
              </h2>
              <p>
                Todos os dados fornecidos são utilizados exclusivamente para viabilizar o acesso autenticado ao portal, armazenar com privacidade o currículo digital do candidato, encaminhar candidaturas voluntárias às empresas anunciantes, permitir o acompanhamento de etapas seletivas, enviar alertas solicitados pelo usuário e responder mensagens enviadas pelo canal Fale Conosco.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                6. Compartilhamento, Acesso Restrito e Transparência
              </h2>
              <p>
                Seu currículo digital fica privado em sua conta: outros candidatos não têm acesso a seus dados, e empresas terceiras só recebem suas informações profissionais quando você envia voluntariamente uma candidatura para a vaga daquela empresa ou seleciona explicitamente o envio no portal. Não comercializamos, alugamos ou vendemos bases de currículos ou dados pessoais a terceiros.
              </p>
              <p>
                O compartilhamento adicional ocorre somente quando houver cumprimento de obrigação legal ou requisição formal de autoridade competente. O site pode conter links para páginas externas de parceiros ou serviços, que possuem políticas de privacidade próprias.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                7. Cookies e Tecnologias Semelhantes
              </h2>
              <p>
                Utilizamos cookies para melhorar a experiência em nosso ambiente virtual, registrar preferências, autenticação e exibir anúncios relevantes (como Google AdSense). Os usuários podem gerenciar ou recusar cookies através das configurações do navegador ou do painel de consentimento.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                8. Segurança, Armazenamento e Eliminação
              </h2>
              <p>
                Adotamos medidas técnicas e administrativas rigorosas (criptografia, firewall, controle de acesso restrito) em conformidade com a LGPD para proteger os dados contra acesso não autorizado ou vazamento acidental. Após cumprirem sua finalidade, os dados são eliminados ou anonimizados, salvo obrigações legais de retenção.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                9. Contato e Atendimento
              </h2>
              <p>
                Caso tenha dúvidas sobre esta Política de Privacidade ou sobre o tratamento dos seus dados pessoais, você pode entrar em contato conosco através dos canais oficiais:
              </p>
              <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-3 text-slate-700">
                  <Mail className="w-5 h-5 text-teal-600 shrink-0" />
                  <span>E-mail: <strong>{PORTAL_BRAND.contactEmail}</strong></span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <Phone className="w-5 h-5 text-teal-600 shrink-0" />
                  <span>WhatsApp: <strong>(17) 99759-1266</strong></span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <MapPin className="w-5 h-5 text-teal-600 shrink-0" />
                  <span>Endereço: Rua Bernardino de Campos, 120 – Patrimônio de São João Batista, Olímpia - SP</span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <Globe className="w-5 h-5 text-teal-600 shrink-0" />
                  <span>
                    Site oficial:{' '}
                    <a
                      href={PORTAL_BRAND.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-teal-700 underline hover:text-teal-900"
                    >
                      {PORTAL_BRAND.website}
                    </a>
                  </span>
                </div>
              </div>
            </section>

            <div className="pt-6 border-t border-slate-200 text-xs text-slate-500 space-y-1">
              <p>Este documento foi revisado e atualizado para refletir o funcionamento vigente do {PORTAL_BRAND.name} em conformidade com a LGPD.</p>
              <p>Última atualização e vigência: 10 de dezembro de 2026.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
