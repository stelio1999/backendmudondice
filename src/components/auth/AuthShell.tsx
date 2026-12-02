import type { ReactNode } from 'react';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

const AuthShell = ({ title, subtitle, children, footer }: AuthShellProps) => (
  <div className="grid flex-1 lg:grid-cols-[1.1fr_1fr]">
    <aside className="hidden flex-col justify-between bg-brand-900 p-12 text-bg lg:flex">
      <p className="font-display text-xl uppercase tracking-widest">Mudondice</p>
      <div className="max-w-md">
        <h2 className="text-2xl uppercase leading-snug tracking-wide">
          Estudar com o material da sua escola, ao seu ritmo.
        </h2>
        <p className="mt-5 text-sm leading-7 opacity-75">
          Faça perguntas sobre a matéria, peça resumos e pratique com exames simulados corrigidos na hora.
        </p>
      </div>
      <p className="text-xs opacity-60">Moçambique</p>
    </aside>

    <section className="flex items-center justify-center p-6 sm:p-12">
      <div className="animate-slide-up w-full max-w-sm">
        <h1 className="text-2xl uppercase tracking-wide">{title}</h1>
        <p className="mt-2 text-sm text-muted">{subtitle}</p>
        <div className="mt-8">{children}</div>
        <p className="mt-6 text-center text-sm text-muted">{footer}</p>
      </div>
    </section>
  </div>
);

export default AuthShell;
