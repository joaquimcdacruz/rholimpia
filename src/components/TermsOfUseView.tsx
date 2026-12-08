import { FileCheck2, ArrowLeft, Mail, Phone, MapPin, Globe } from 'lucide-react';
import { PORTAL_BRAND } from '../data/iquegamiStores';

interface TermsOfUseViewProps {
  onBack: () => void;
  onOpenPrivacy?: () => void;
}

export function TermsOfUseView({ onBack, onOpenPrivacy }: TermsOfUseViewProps) {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top bar / Back button */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Portal</span>
          </button>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 bg-white px-3 py-1.5 rounded-full border border-slate-200">
            <FileCheck2 className="w-3.5 h-3.5 text-teal-600" />
            <span>Última atualização: 07 de dezembro de 2026</span>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-900 text-white px-6 sm:px-10 py-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-teal-500/20 flex items-center justify-center border border-teal-400/30">
                <FileCheck2 className="w-6 h-6 text-teal-300" />
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                  RH Olímpia – Portal de Empregos
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold font-display">Termos de Uso</h1>
              </div>
            </div>
            <p className="text-slate-300 text-sm max-w-2xl leading-relaxed mt-2">
              Seja bem-vindo ao RH Olímpia! Estes Termos de Uso estabelecem as condições para utilização do site RH Olímpia, destinado à divulgação de oportunidades de emprego, conexão entre empresas e candidatos e publicação de conteúdos relacionados ao mercado de trabalho.
            </p>
          </div>

          {/* Content Body */}
          <div className="px-6 sm:px-10 py-8 sm:py-12 space-y-8 text-slate-700 text-sm sm:text-base leading-relaxed">
            <div className="bg-teal-50 border-l-4 border-teal-600 p-4 rounded-r-xl text-teal-950 text-xs sm:text-sm">
              Ao acessar ou utilizar nossos serviços, o usuário declara que leu e compreendeu estes Termos de Uso e concorda com as condições aqui estabelecidas.
            </div>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                1. Identificação da Empresa
              </h2>
              <p>O site RH Olímpia é operado e administrado por:</p>
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-2 text-sm">
                <p><strong>Nome:</strong> RH Olímpia</p>
                <p><strong>CNPJ:</strong> 29.867.837/0001-14</p>
                <p><strong>Endereço:</strong> Rua Bernardino de Campos, 120 – Patrimônio de São João Batista, Olímpia – SP.</p>
                <p><strong>E-mail:</strong> {PORTAL_BRAND.contactEmail}</p>
                <p><strong>WhatsApp:</strong> (17) 99759-1266</p>
                <p>
                  <strong>Site:</strong>{' '}
                  <a
                    href="https://rholimpia.com.br"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-700 underline hover:text-teal-900"
                  >
                    https://rholimpia.com.br
                  </a>
                </p>
              </div>
              <p>
                Neste documento, o RH Olímpia poderá ser mencionado como "Portal", "Plataforma", "nós" ou "nosso".
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                2. Objetivo da Plataforma
              </h2>
              <p>
                O RH Olímpia tem como finalidade aproximar empresas que oferecem oportunidades profissionais de pessoas que procuram emprego.
              </p>
              <p>Por meio da plataforma, os usuários poderão:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-slate-600">
                <li>Consultar oportunidades de emprego;</li>
                <li>Visualizar informações sobre empresas contratantes;</li>
                <li>Cadastrar currículos, quando essa funcionalidade estiver disponível;</li>
                <li>Manifestar interesse em vagas anunciadas;</li>
                <li>Entrar em contato com empresas anunciantes;</li>
                <li>Consultar conteúdos e informações relacionados ao mercado de trabalho.</li>
              </ul>
              <p className="font-medium text-slate-800">
                O RH Olímpia atua como uma plataforma de divulgação e aproximação profissional, não sendo uma agência de empregos ou empresa responsável pela contratação dos candidatos.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                3. Cadastro e Responsabilidades dos Usuários
              </h2>
              <p>
                Para utilizar determinadas funcionalidades, poderá ser necessário fornecer informações pessoais e profissionais.
              </p>
              <p>O usuário compromete-se a:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-slate-600">
                <li>Fornecer informações verdadeiras e atualizadas;</li>
                <li>Não utilizar dados falsos ou de terceiros sem autorização;</li>
                <li>Não publicar conteúdos ilegais, ofensivos ou fraudulentos;</li>
                <li>Não utilizar a plataforma para práticas ilícitas;</li>
                <li>Respeitar os demais usuários e empresas cadastradas;</li>
                <li>Manter a confidencialidade de suas informações de acesso, quando aplicável.</li>
              </ul>
              <p>
                O RH Olímpia poderá restringir ou remover cadastros que apresentem informações falsas, fraudulentas ou que violem estes Termos de Uso.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                4. Regras para Candidatos
              </h2>
              <p>Os candidatos que utilizarem a plataforma concordam que:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-slate-600">
                <li>As informações fornecidas em seus currículos devem ser verdadeiras;</li>
                <li>As candidaturas devem ser realizadas de forma séria, respeitosa e direcionada às vagas compatíveis com seu interesse e perfil profissional;</li>
                <li>Não devem utilizar dados de terceiros nem enviar mensagens abusivas, spam ou conteúdos inadequados às empresas contratantes;</li>
                <li>A participação em entrevistas, testes ou etapas seletivas ocorre diretamente sob responsabilidade do candidato e da empresa anunciante;</li>
                <li>O envio de currículo pela plataforma não garante contratação nem retorno obrigatório por parte das empresas anunciantes.</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                5. Regras para Empresas e Anunciantes
              </h2>
              <p>As empresas que divulgarem vagas ou utilizarem a Área da Empresa comprometem-se a:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-slate-600">
                <li>Publicar apenas oportunidades reais, lícitas e alinhadas à legislação trabalhista vigente;</li>
                <li>Não anunciar vagas discriminatórias por motivo de origem, raça, sexo, idade, estado civil, religião, deficiência ou qualquer outro critério vedado por lei;</li>
                <li>Não cobrar taxas de candidatos para participação em processos seletivos ou envio de currículos;</li>
                <li>Utilizar os dados e currículos dos candidatos exclusivamente para fins de recrutamento e seleção, respeitando a Lei Geral de Proteção de Dados (LGPD).</li>
              </ul>
              <p>
                O RH Olímpia reserva-se o direito de suspender, editar ou excluir anúncios que violem estas regras ou que contenham informações enganosas.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                6. Limitação de Responsabilidade
              </h2>
              <p>
                O RH Olímpia envida seus melhores esforços para manter a plataforma disponível, segura e atualizada, porém não se responsabiliza por:
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-slate-600">
                <li>Veracidade das informações cadastradas por candidatos ou empresas anunciantes;</li>
                <li>Condução, prazos, respostas ou resultados de processos seletivos realizados pelas empresas;</li>
                <li>Acordos, contratos de trabalho, remuneração, benefícios ou condições firmadas entre empresas e candidatos;</li>
                <li>Eventuais indisponibilidades temporárias decorrentes de manutenção técnica, falhas de internet ou fatores externos.</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                7. Propriedade Intelectual
              </h2>
              <p>
                Todos os elementos visuais, marca, logotipos, textos institucionais, layout, código-fonte e organização da plataforma pertencem ao RH Olímpia ou aos respectivos titulares autorizados, sendo vedada a cópia, reprodução ou exploração comercial sem autorização prévia.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                8. Privacidade e Proteção de Dados
              </h2>
              <p>
                O tratamento dos dados pessoais coletados na plataforma segue rigorosamente a Lei Geral de Proteção de Dados (Lei nº 13.709/2018) e está detalhado em nossa{' '}
                {onOpenPrivacy ? (
                  <button
                    type="button"
                    onClick={onOpenPrivacy}
                    className="text-teal-700 font-semibold underline hover:text-teal-900 cursor-pointer"
                  >
                    Política de Privacidade
                  </button>
                ) : (
                  'Política de Privacidade'
                )}
                .
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                9. Alterações nos Termos de Uso
              </h2>
              <p>
                Estes Termos de Uso podem ser atualizados a qualquer momento para refletir melhorias na plataforma ou adequações legais. A versão vigente estará sempre disponível nesta página com a respectiva data de atualização.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 font-display border-b border-slate-100 pb-2">
                10. Contato e Legislação Aplicável
              </h2>
              <p>
                Estes Termos de Uso são regidos pelas leis da República Federativa do Brasil, ficando eleito o foro da Comarca de Olímpia – SP para dirimir quaisquer questões oriundas de sua interpretação ou cumprimento.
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
                    Site:{' '}
                    <a
                      href="https://rholimpia.com.br"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-teal-700 underline hover:text-teal-900"
                    >
                      https://rholimpia.com.br
                    </a>
                  </span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
