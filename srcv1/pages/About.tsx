// CAMINHO: frontend/src/pages/Home.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import GlassCard from '../components/layout/GlassCard';
import {
  SparklesIcon,
  DocumentArrowUpIcon,
  AcademicCapIcon,
  CpuChipIcon,
  CheckCircleIcon,
  BookOpenIcon,
  WrenchScrewdriverIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline';

// Importação de todas as imagens temáticas fornecidas
import heroStudentImg from '../assets/estudante-estudando-com-assistencia-de-ia-na-biblioteca-aig60_31965-579207.jpg';
import illustrationVector from '../assets/aaa.jpg';
import robotBooksImg from '../assets/3d-render-robot-with-books.jpg';
import techSupportImg from '../assets/tech-support-expert-wearing-headphones-doing-checkup-ai-systems.jpg';
import childSpaceImg from '../assets/crianca-envolvida-com-um-tutor-em-casa-aprendendo-tecnologia-espacial-inovacao-ambiente-aconchegante_803496-11957.jpg';
import portraitStudentImg from '../assets/portrait-young-school-student.jpg';
import gifBackground from '../assets/cerebro.gif';



const Home: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-soft overflow-hidden">

      {/* ============ HERO COM PARALLAX (largura e altura totais) ============ */}
      <section 
        className="relative w-full h-screen flex items-end"
        style={{
          backgroundImage: `url(${heroStudentImg})`,
          backgroundAttachment: 'fixed',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
        }}
      >
        {/* Gradiente de Sobreposição para Legibilidade Perfeita */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-transparent flex items-end p-6 sm:p-12">
          <div className="max-w-3xl text-left space-y-6 py-30  animate-fade-in">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Nova forma <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">de aprender</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-200 leading-relaxed font-light">
              Com essa plataforma agora podes gerar aulas estruturadas, resumos, testes e exames padronizados em segundos com base nos materiais didaticos fornecidos pela instituição de ensino.
            </p>
          </div>
        </div>
      </section>

      {/* --- SEÇÃO 1: TUTORIA & APRENDIZAGEM IMERSIVA (Child Space Image) --- */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 relative rounded-3xl overflow-hidden shadow-2xl border border-white/20">
            <img
              src={childSpaceImg}
              alt="Criança aprendendo tecnologia espacial"
              className="w-full h-[380px] object-cover hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="lg:col-span-7 space-y-4 text-left">
            <div className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
              <LightBulbIcon className="w-5 h-5" />
              <span>Ambiente de Estudo Inspirador</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Curiosidade alimentada por Tutoria Inteligente
            </h2>
            
          </div>
        </div>
      </section>

     {/* --- SEÇÃO DE RECURSOS / COMO FUNCIONA (Vector Illustration) --- */}
<section 
  className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto rounded-3xl my-8 overflow-hidden"
  style={{
    backgroundImage: `url(${gifBackground})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  }}
>
  {/* Overlay com blur para legibilidade */}
  <div className="absolute inset-0 bg-white/70 dark:bg-gray-900/70 "></div>
  
  {/* Borda subtil por cima */}
  <div className="absolute inset-0 rounded-3xl border border-white/40 dark:border-gray-700/50 pointer-events-none"></div>

  {/* Conteúdo */}
  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
    <div className="lg:col-span-6 space-y-6 text-left">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
        Organização Académica de A a Z
      </h2>
      <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
        Estude com base no seu currículo, crie apontamentos detalhados e gerencie conteúdos pedagógicos num só lugar com o apoio de ferramentas automatizadas, e limitados as normas e padrão da instituicao.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <GlassCard className="p-4">
          <DocumentArrowUpIcon className="w-6 h-6 text-blue-600 mb-2" />
          <h4 className="font-semibold text-gray-900 dark:text-white text-sm">Varios Documentos disponiveis</h4>
          <p className="text-xs text-gray-500">PDFs, Word e outros Manuais.</p>
        </GlassCard>
        <GlassCard className="p-4">
          <CpuChipIcon className="w-6 h-6 text-indigo-600 mb-2" />
          <h4 className="font-semibold text-gray-900 dark:text-white text-sm">Processamento atravez da IA</h4>
          <p className="text-xs text-gray-500">Extração do conteudo.</p>
        </GlassCard>
      </div>
    </div>
    <div className="lg:col-span-6">
      <img
        src={illustrationVector}
        alt="Ilustração Educativa Estruturada"
        className="w-full h-[350px] object-contain drop-shadow-xl"
      />
    </div>
  </div>
</section>

      {/* --- SEÇÃO 2: ROBO BIBLIOTECÁRIO & GESTÃO DE CONTEÚDO (Robot Image) --- */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 order-2 lg:order-1 relative">
            <img
              src={robotBooksImg}
              alt="Robô inteligente com livros"
              className="w-full h-[350px] object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="lg:col-span-7 order-1 lg:order-2 space-y-4 text-left">
            <div className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold text-sm">
              <BookOpenIcon className="w-5 h-5" />
              <span>Biblioteca Inteligente Automatizada</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              O seu assistente virtual de estudos
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              Deixe que a automação catalogue e resuma centenas de páginas de artigos académicos em segundos. O nosso assistente inteligente localiza instantaneamente o que precisa dentro da sua escola.
            </p>
          </div>
        </div>
      </section>

      {/* --- SEÇÃO 3: SUPORTE TÉCNICO E SISTEMAS DE IA (Tech Support Image) --- */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-white/20 dark:bg-gray-900/20 backdrop-blur-md border-y border-gray-200/30">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-4 text-left">
            <div className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
              <WrenchScrewdriverIcon className="w-5 h-5" />
              <span>Base de Dados Recheados</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Alimentação contínua da plataforma com artigos de aulas, exames e testes anteriores por Professores.
            </h2>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">

            </p>
          </div>
          <div className="lg:col-span-5 relative rounded-3xl overflow-hidden shadow-2xl border border-white/20">
            <img
              src={techSupportImg}
              alt="Especialista em suporte técnico e sistemas de IA"
              className="w-full h-[320px] object-cover hover:scale-105 transition-transform duration-500"
            />
          </div>
        </div>
      </section>

      {/* --- SEÇÃO 4: VISÃO DE FUTURO (fundo transparente com parallax) --- */}
      <section 
        className="relative w-full py-32 flex items-center justify-center"
        style={{
          backgroundImage: `url(${portraitStudentImg})`,
          backgroundAttachment: 'fixed',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
        }}
      >
        {/* Overlay escuro para legibilidade */}
        <div className="absolute inset-0 bg-black/50 "></div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center text-white space-y-6">
          <div className="inline-flex items-center gap-2 text-purple-300 font-semibold text-sm">
            <span>. </span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold leading-tight">
            Ajudar estudantes com o uso de ferramenta tecnológica de aprendizagem.
          </h2>
           
        </div>
      </section>

    </div>
  );
};

export default Home;