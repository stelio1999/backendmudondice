import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';
import { useSpeech } from '../hooks/useSpeech';
import Composer from '../components/ui/Composer';
import BookToss from '../components/ui/BookToss';
import ScienceField from '../components/ui/ScienceField';

const suggestions = ['Criar uma aula sobre UML', 'Resumir o capítulo 3', 'Simular um exame de Matemática'];

const features = [
  { title: 'Sempre disponível', text: 'Tire dúvidas a qualquer hora, com explicações claras em português.' },
  { title: 'Baseado nos materiais', text: 'As respostas partem do conteúdo enviado pelo professor, sem sair da matéria.' },
  { title: 'Exames com correção', text: 'Pratique com testes simulados e receba nota e comentários imediatos.' },
  { title: 'Para professores', text: 'Prepare aulas, resumos e avaliações em minutos e exporte em PDF.' },
];

const steps = [
  { title: 'Crie a sua conta', text: 'O registo como estudante demora menos de um minuto.' },
  { title: 'Faça uma pergunta', text: 'Escreva ou dite o que precisa à Mudondice.' },
  { title: 'Estude e pratique', text: 'Receba respostas, resumos e exames simulados.' },
];

const Home = () => {
  const [prompt, setPrompt] = useState('');
  const [toast, setToast] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const notify = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  };

  const { listening, start } = useSpeech(setPrompt, notify);

  const launch = () => {
    if (!prompt.trim()) return notify('Escreva ou dite uma pergunta primeiro.');
    navigate(user ? '/dashboard' : '/login');
  };

  return (
    <div className="flex-1">
      <div className="relative isolate overflow-hidden">
        <ScienceField className="absolute inset-0 -z-10" />
        <section className="mx-auto max-w-3xl px-4 pb-20 pt-20 text-center sm:px-6 sm:pt-28">
          <p className="eyebrow">Plataforma de estudo para Moçambique</p>
          <h1 className="mt-6 text-4xl uppercase leading-[1.05] tracking-wide sm:text-6xl">
            Estude com o material
            <br />
            da sua escola.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-xl leading-8 text-muted">
            Pergunte, peça resumos e pratique com exames simulados, tudo a partir dos conteúdos dos seus professores.
          </p>

          <div className="mx-auto mt-10 max-w-2xl text-left">
            <BookToss>
              <Composer
                value={prompt}
                onChange={setPrompt}
                onSubmit={launch}
                onMic={start}
                listening={listening}
                placeholder="O que quer aprender hoje?"
              />
            </BookToss>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => setPrompt(s)}
                className="rounded-full border border-line px-4 py-1.5 text-sm text-muted transition hover:bg-surface-2 hover:text-fg"
              >
                {s}
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="max-w-xl text-2xl uppercase tracking-wide sm:text-3xl">Ferramentas pensadas para a sala de aula</h2>
        <div className="mt-10 grid gap-x-10 gap-y-8 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title}>
              <h3 className="text-sm uppercase tracking-widest">{f.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl uppercase tracking-wide sm:text-3xl">Como funciona</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title}>
                <span className="font-display text-3xl text-muted">0{i + 1}</span>
                <h3 className="mt-3 text-sm uppercase tracking-widest">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-brand-900 px-8 py-12 text-bg sm:flex-row sm:items-center sm:px-12">
          <div>
            <h2 className="text-2xl uppercase tracking-wide sm:text-3xl">Comece a estudar hoje.</h2>
            <p className="mt-2 text-sm opacity-75">A conta é gratuita e fica pronta em segundos.</p>
          </div>
          <Link
            to={user ? '/dashboard' : '/register'}
            className="inline-flex items-center gap-2 rounded-full bg-bg px-6 py-3 text-sm font-medium text-fg transition hover:opacity-90"
          >
            {user ? 'Ir para o painel' : 'Criar conta'}
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {toast && (
        <div role="status" className="animate-slide-up fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-fg px-5 py-2.5 text-sm text-bg">
          {toast}
        </div>
      )}
    </div>
  );
};

export default Home;
