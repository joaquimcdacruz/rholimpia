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
          <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 bg-white px-3 py-1.5 rounded-full border border-slate-200">
            <Shield className="w-3.5 h-3.5 text-teal-600" />
            <span>Em conformidade com a LGPD (Lei nº 13.709/2018)</span>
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
            <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl text-amber-900 text-xs sm:text-sm">
              <p className="font-semibold mb-1">Observação importante</p>
              A visita e permanência no site implica automaticamente na concordância explícita na política abaixo em todos os seus termos.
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
                3. Sobre o Nosso Site e Público-Alvo
              </h2>
              <p>
                Nosso site tem como principal objetivo informar e conectar candidatos a oportunidades de emprego e empresas na região de Olímpia e interior paulista, por meio da publicação de vagas, currículos digitais e conteúdos informativos. Assumimos compromisso total com a segurança e privacidade dos dados de nossos usuários durante todo o período de navegação.
              </p>
              <p>
                O nosso site é indicado para pessoas a partir de 18 anos que possuam interesse nas oportunidades e conteúdos disponibilizados. Caso seja menor de 18 anos, é necessária a permissão do responsável.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                4. Dados Coletados e Modo de Coleta
              </h2>
              <p>
                Os dados pessoais do usuário coletados por nosso site são fornecidos exclusiva e expressamente pelo usuário (com consentimento expresso), exceto por dados coletados de forma automática via cookies e analytics.
              </p>
              <ul className="list-disc pl-6 space-y-2 text-slate-600">
                <li><strong>Dados cadastrais e de formulários:</strong> Nome completo, endereço de e-mail, telefone de contato, cidade, endereço IP, bem como informações profissionais preenchidas no cadastro de currículo ou candidaturas.</li>
                <li><strong>Coleta automática:</strong> Monitoramento de desempenho, métricas de acesso e post mais acessados através de ferramentas como Google Analytics e web beacons.</li>
                <li><strong>Dados sensíveis:</strong> O site <strong>não</strong> trabalha com a coleta de dados sensíveis (como etnia, religião, genética), exceto em casos estritamente previstos em lei.</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                5. Finalidade da Coleta de Dados
              </h2>
              <p>
                Todos os dados fornecidos são utilizados unicamente com a finalidade de prestação de serviço, gestão de perfis, manutenção de currículos, processos de candidatura, melhoria de desempenho da plataforma e retorno de contatos solicitados via Fale Conosco ou FAQ.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                6. Compartilhamento e Divulgação a Terceiros
              </h2>
              <p>
                Não trabalhamos com compartilhamento, publicação ou comercialização de dados pessoais dos usuários, exceto em casos de cumprimento de obrigação legal, determinação judicial ou requisição de autoridade pública.
              </p>
              <p>
                O site pode conter links para sites externos (parceiros ou anunciantes) que possuem políticas de privacidade próprias, sobre as quais não temos controle.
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
              <p>Este documento foi desenvolvido com base nas diretrizes jurídicas aplicáveis e validado para o {PORTAL_BRAND.name}.</p>
              <p>Validade a partir de 17 de Junho de 2021 com validade indeterminada.</p>
              <p>Desenvolvimento jurídico de referência: <a href="https://diegocastro.adv.br" target="_blank" rel="noopener noreferrer" className="text-teal-600 underline">diegocastro.adv.br</a></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
