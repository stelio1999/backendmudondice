import { useRef, useState } from 'react';
import api from '../../services/api';
import { ArrowDownTrayIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import html2pdf from 'html2pdf.js';
import ExamPDFTemplate from './ExamPDFTemplate';
import EvaluationPDFTemplate from './EvaluationPDFTemplate';
import AnswerBox from '../ui/AnswerBox';

interface Question {
  type: 'multiple_choice' | 'true_false' | 'short_answer';
  question: string;
  options?: string[];
  correctAnswer?: number | boolean;
  expectedAnswer?: string;
}

interface ExamData {
  title: string;
  instructions?: string;
  questions: Question[];
}

interface Evaluation {
  score: number;
  percentage: number;
  correctCount: number;
  totalQuestions: number;
  feedback: string;
  details: Array<{
    question: string;
    studentAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
  }>;
}

interface ExamInterfaceProps {
  exam: ExamData;
  originalCommand: string;
  onClose: () => void;
}

const ExamInterface = ({ exam, originalCommand, onClose }: ExamInterfaceProps) => {
  const [answers, setAnswers] = useState<Record<number, number | boolean | string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [downloading, setDownloading] = useState(false);

  const examPdfRef = useRef<HTMLDivElement>(null);
  const evalPdfRef = useRef<HTMLDivElement>(null);

  const handleDownloadPDF = async () => {
    const element = evaluation ? evalPdfRef.current : examPdfRef.current;
    if (!element) return;

    setDownloading(true);

    const filename = evaluation
      ? `Relatorio_Avaliacao_${Date.now()}.pdf`
      : `Exame_${(exam.title || 'Enunciado').replace(/\s+/g, '_')}_${Date.now()}.pdf`;

    const options = {
      margin: 0,
      filename,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
      },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
    };

    try {
      await html2pdf().from(element).set(options as Parameters<ReturnType<typeof html2pdf>['set']>[0]).save();
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Erro ao gerar o PDF. Tenta novamente.');
    } finally {
      setDownloading(false);
    }
  };

  const handleAnswerChange = (index: number, value: number | boolean | string) => {
    setAnswers(prev => ({ ...prev, [index]: value }));
  };

  const handleSubmit = async () => {
    const unanswered = exam.questions.filter((_, i) => answers[i] === undefined || answers[i] === '');
    if (unanswered.length > 0) {
      if (!confirm(`Ainda tens ${unanswered.length} questão(ões) sem resposta. Submeter mesmo assim?`)) return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/ai/evaluate', {
        questions: exam.questions,
        answers,
        command: originalCommand,
      });
      setEvaluation(res.data.evaluation);
    } catch (error: any) {
      alert(`Erro ao avaliar: ${error.response?.data?.error || error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setEvaluation(null);
  };

  const wrong = evaluation ? evaluation.totalQuestions - evaluation.correctCount : 0;
  const passed = evaluation ? evaluation.percentage >= 50 : false;

  return (
    <>
      <div style={{ position: 'absolute', left: '-99999px', top: 0 }}>
        <ExamPDFTemplate ref={examPdfRef} exam={exam} />
        {evaluation && (
          <EvaluationPDFTemplate ref={evalPdfRef} evaluation={evaluation} examTitle={exam.title} />
        )}
      </div>

      {evaluation ? (
        <article className="animate-fade-in space-y-8 rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <header className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted">Resultado</p>
              <h3 className="mt-1 text-3xl font-medium">{passed ? 'Aprovado' : 'Não aprovado'}</h3>
              <p className="mt-1 text-sm text-muted">
                {evaluation.correctCount} de {evaluation.totalQuestions} respostas corretas
              </p>
            </div>
            <p className="font-display text-6xl font-medium leading-none">
              {Number(evaluation.score) || 0}
              <span className="ml-1 text-xl text-muted">/ 20</span>
            </p>
          </header>

          <div className="grid grid-cols-3 divide-x divide-line rounded-2xl border border-line text-center">
            {[
              ['Corretas', evaluation.correctCount],
              ['Erradas', wrong],
              ['Total', evaluation.totalQuestions],
            ].map(([label, n]) => (
              <div key={label} className="py-4">
                <p className="text-2xl font-semibold">{n}</p>
                <p className="text-xs text-muted">{label}</p>
              </div>
            ))}
          </div>

          <section>
            <h4 className="text-sm font-semibold">Comentário geral</h4>
            <p className="mt-2 whitespace-pre-wrap text-[15px] leading-7 text-muted">{evaluation.feedback}</p>
          </section>

          {evaluation.details?.length > 0 && (
            <section>
              <h4 className="mb-3 text-sm font-semibold">Correção por questão</h4>
              <ol className="divide-y divide-line rounded-2xl border border-line">
                {evaluation.details.map((d, idx) => (
                  <li key={idx} className="flex gap-4 p-4">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        d.isCorrect ? 'bg-brand-50 text-brand-900' : 'bg-red-500/10 text-red-600 dark:text-red-400'
                      }`}
                    >
                      {d.isCorrect ? <CheckIcon className="h-3.5 w-3.5" /> : <XMarkIcon className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1.5 text-sm">
                      <p className="font-medium">
                        {idx + 1}. {d.question}
                      </p>
                      <p className="text-muted">
                        Resposta: <span className="text-fg">{d.studentAnswer || 'sem resposta'}</span>
                      </p>
                      {!d.isCorrect && d.correctAnswer && (
                        <p className="text-muted">
                          Correta: <span className="text-fg">{d.correctAnswer}</span>
                        </p>
                      )}
                      {d.explanation && <p className="leading-6 text-muted">{d.explanation}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <footer className="flex flex-wrap gap-2">
            <button onClick={handleDownloadPDF} disabled={downloading} className="btn-primary">
              <ArrowDownTrayIcon className="h-4 w-4" />
              {downloading ? 'A gerar PDF' : 'Baixar relatório'}
            </button>
            <button onClick={handleReset} className="btn-secondary">
              Tentar novamente
            </button>
            <button onClick={onClose} className="btn-ghost">
              Fechar
            </button>
          </footer>
        </article>
      ) : (
        <article className="animate-fade-in space-y-6 rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <header>
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              {exam.questions.length} questões
            </p>
            <h3 className="mt-1 text-2xl font-medium">{exam.title || 'Exame'}</h3>
            {exam.instructions && <p className="mt-2 text-sm leading-6 text-muted">{exam.instructions}</p>}
          </header>

          <ol className="space-y-7">
            {exam.questions.map((q, idx) => (
              <li key={idx}>
                <p className="text-[15px] font-medium leading-7">
                  <span className="mr-2 text-muted">{idx + 1}.</span>
                  {q.question}
                </p>

                <div className="mt-3">
                  {q.type === 'multiple_choice' && q.options && (
                    <div className="space-y-2">
                      {q.options.map((opt, i) => (
                        <label
                          key={i}
                          className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 text-sm transition ${
                            answers[idx] === i ? 'border-fg bg-surface-2' : 'border-line hover:bg-surface-2'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`question-${idx}`}
                            checked={answers[idx] === i}
                            onChange={() => handleAnswerChange(idx, i)}
                            className="mt-0.5 accent-[var(--accent)]"
                          />
                          <span>
                            <span className="mr-1.5 font-medium">{String.fromCharCode(65 + i)}.</span>
                            {opt}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}

                  {q.type === 'true_false' && (
                    <div className="flex gap-2">
                      {[
                        { label: 'Verdadeiro', value: true },
                        { label: 'Falso', value: false },
                      ].map((o) => (
                        <label
                          key={o.label}
                          className={`flex flex-1 cursor-pointer items-center justify-center rounded-2xl border px-4 py-3 text-sm transition sm:flex-none sm:px-8 ${
                            answers[idx] === o.value ? 'border-fg bg-surface-2' : 'border-line hover:bg-surface-2'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`question-${idx}`}
                            checked={answers[idx] === o.value}
                            onChange={() => handleAnswerChange(idx, o.value)}
                            className="sr-only"
                          />
                          {o.label}
                        </label>
                      ))}
                    </div>
                  )}

                  {q.type === 'short_answer' && (
                    <AnswerBox
                      value={(answers[idx] as string) || ''}
                      onChange={(v) => handleAnswerChange(idx, v)}
                    />
                  )}
                </div>
              </li>
            ))}
          </ol>

          <footer className="flex flex-col gap-2 sm:flex-row">
            <button onClick={handleDownloadPDF} disabled={downloading} className="btn-secondary">
              <ArrowDownTrayIcon className="h-4 w-4" />
              {downloading ? 'A gerar PDF' : 'Baixar enunciado'}
            </button>
            <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'A corrigir' : 'Submeter para correção'}
            </button>
          </footer>
        </article>
      )}
    </>
  );
};

export default ExamInterface;
