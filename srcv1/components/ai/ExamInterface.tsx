// CAMINHO: frontend/src/components/ai/ExamInterface.tsx
import React, { useRef, useState } from 'react';
import api from '../../services/api';
import {
  CheckCircleIcon, XCircleIcon, DocumentCheckIcon,
  ArrowPathIcon, ArrowDownTrayIcon, TrophyIcon, XMarkIcon, SparklesIcon
} from '@heroicons/react/24/outline';
import html2pdf from 'html2pdf.js';
import ExamPDFTemplate from './ExamPDFTemplate';
import EvaluationPDFTemplate from './EvaluationPDFTemplate';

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

const ExamInterface: React.FC<ExamInterfaceProps> = ({ exam, originalCommand, onClose }) => {
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [downloading, setDownloading] = useState(false);

  // Referências para os templates de PDF (invisíveis no ecrã)
  const examPdfRef = useRef<HTMLDivElement>(null);
  const evalPdfRef = useRef<HTMLDivElement>(null);

  const handleDownloadPDF = async () => {
    // Escolher qual template usar
    const element = evaluation ? evalPdfRef.current : examPdfRef.current;
    if (!element) return;

    setDownloading(true);

    const filename = evaluation
      ? `Relatorio_Avaliacao_${Date.now()}.pdf`
      : `Exame_${(exam.title || 'Enunciado').replace(/\s+/g, '_')}_${Date.now()}.pdf`;

    const options = {
      margin: 0,
      filename,
      image: { type: 'jpeg', quality: 0.98 },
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
      await html2pdf().from(element).set(options).save();
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Erro ao gerar o PDF. Tenta novamente.');
    } finally {
      setDownloading(false);
    }
  };

  const handleAnswerChange = (index: number, value: any) => {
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

  return (
    <>
      {/* ============ TEMPLATES INVISÍVEIS PARA PDF ============ */}
      <div style={{ position: 'absolute', left: '-99999px', top: 0 }}>
        {/* Template do enunciado (usado antes de submeter) */}
        <ExamPDFTemplate ref={examPdfRef} exam={exam} />

        {/* Template do relatório (usado depois de submeter) */}
        {evaluation && (
          <EvaluationPDFTemplate
            ref={evalPdfRef}
            evaluation={evaluation}
            examTitle={exam.title}
          />
        )}
      </div>

      {/* ============ RESULTADO (ecrã) ============ */}
      {evaluation ? (
        <div className="space-y-6 animate-fade-in">
          {/* Cartão principal */}
          <div className={`relative overflow-hidden rounded-3xl p-8 ${
            evaluation.percentage >= 50
              ? 'bg-gradient-to-br from-green-500 via-emerald-500 to-teal-600'
              : 'bg-gradient-to-br from-red-500 via-rose-500 to-pink-600'
          } shadow-2xl`}>
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white"></div>
              <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-white"></div>
            </div>

            <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
              <div className="flex-shrink-0">
                <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border-4 border-white/30 shadow-xl">
                  <TrophyIcon className="w-14 h-14 text-white" />
                </div>
              </div>

              <div className="flex-1 text-center md:text-left">
                <p className="text-white/80 text-sm font-medium uppercase tracking-wider mb-1">
                  Resultado do Exame
                </p>
                <h3 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {evaluation.percentage >= 50 ? '🎉 Aprovado!' : '❌ Não Aprovado'}
                </h3>
                <p className="text-white/90 text-sm">
                  {evaluation.correctCount} de {evaluation.totalQuestions} respostas corretas
                </p>
              </div>

              <div className="flex-shrink-0">
                <div className="relative w-32 h-32">
                  <svg className="transform -rotate-90 w-32 h-32">
                    <circle cx="64" cy="64" r="56" stroke="rgba(255,255,255,0.2)" strokeWidth="8" fill="transparent" />
                    <circle
                      cx="64" cy="64" r="56" stroke="white" strokeWidth="8" fill="transparent"
                      strokeDasharray={2 * Math.PI * 56}
                      strokeDashoffset={2 * Math.PI * 56 * (1 - (Number(evaluation.percentage) || 0) / 100)}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-white">
                      {Number(evaluation.score) || 0}
                    </span>
                    <span className="text-xs text-white/80">/ 20</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Estatísticas */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-center">
              <CheckCircleIcon className="w-6 h-6 text-green-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{evaluation.correctCount}</p>
              <p className="text-xs text-green-700 dark:text-green-500">Corretas</p>
            </div>
            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-center">
              <XCircleIcon className="w-6 h-6 text-red-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                {evaluation.totalQuestions - evaluation.correctCount}
              </p>
              <p className="text-xs text-red-700 dark:text-red-500">Erradas</p>
            </div>
            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-center">
              <DocumentCheckIcon className="w-6 h-6 text-blue-600 mx-auto mb-1" />
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{evaluation.totalQuestions}</p>
              <p className="text-xs text-blue-700 dark:text-blue-500">Total</p>
            </div>
          </div>

          {/* Feedback */}
          <div className="rounded-2xl border-2 border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 p-5">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center shadow-md">
                <SparklesIcon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-blue-900 dark:text-blue-300 mb-2">📋 Feedback Geral</h4>
                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                  {evaluation.feedback}
                </p>
              </div>
            </div>
          </div>


                    {/* Detalhes por Questão */}
          {evaluation.details && evaluation.details.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700"></div>
                <h4 className="font-bold text-gray-800 dark:text-gray-200 text-sm uppercase tracking-wider">
                  Detalhes por Questão
                </h4>
                <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700"></div>
              </div>

              {evaluation.details.map((detail, idx) => (
                <div
                  key={idx}
                  className={`relative overflow-hidden rounded-2xl border-2 p-5 transition-all hover:shadow-lg ${
                    detail.isCorrect
                      ? 'border-green-300 dark:border-green-800 bg-gradient-to-br from-green-50/80 to-emerald-50/80 dark:from-green-950/30 dark:to-emerald-950/30'
                      : 'border-red-300 dark:border-red-800 bg-gradient-to-br from-red-50/80 to-rose-50/80 dark:from-red-950/30 dark:to-rose-950/30'
                  }`}
                >
                  {/* Faixa lateral colorida */}
                  <div
                    className={`absolute left-0 top-0 bottom-0 w-1 ${
                      detail.isCorrect ? 'bg-green-500' : 'bg-red-500'
                    }`}
                  ></div>

                  <div className="flex items-start gap-4">
                    {/* Número + ícone */}
                    <div className="flex-shrink-0 flex flex-col items-center gap-2">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-md ${
                          detail.isCorrect ? 'bg-green-500' : 'bg-red-500'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      {detail.isCorrect ? (
                        <CheckCircleIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
                      ) : (
                        <XCircleIcon className="w-6 h-6 text-red-600 dark:text-red-400" />
                      )}
                    </div>

                    {/* Conteúdo */}
                    <div className="flex-1 min-w-0 space-y-3">
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        {detail.question}
                      </p>

                      {/* Resposta do aluno */}
                      <div className="flex items-start gap-2">
                        <span className="flex-shrink-0 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-0.5">
                          Tua resposta:
                        </span>
                        <span
                          className={`text-sm ${
                            detail.isCorrect
                              ? 'text-green-700 dark:text-green-400'
                              : 'text-red-700 dark:text-red-400'
                          }`}
                        >
                          {detail.studentAnswer || '(sem resposta)'}
                        </span>
                      </div>

                      {/* Resposta correta (só se errou) */}
                      {!detail.isCorrect && detail.correctAnswer && (
                        <div className="flex items-start gap-2">
                          <span className="flex-shrink-0 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-0.5">
                            Correta:
                          </span>
                          <span className="text-sm text-green-700 dark:text-green-400 font-medium">
                            {detail.correctAnswer}
                          </span>
                        </div>
                      )}

                      {/* Explicação */}
                      {detail.explanation && (
                        <div className="mt-3 p-3 rounded-lg bg-white/60 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700">
                          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                            <span className="font-bold text-blue-600 dark:text-blue-400">
                              💡 Explicação:{' '}
                            </span>
                            {detail.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Botões */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
            >
              <ArrowDownTrayIcon className="w-5 h-5" />
              {downloading ? 'A gerar PDF...' : 'Baixar Relatório em PDF'}
            </button>
            <button
              onClick={handleReset}
              className="flex-1 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 shadow-lg active:scale-95"
            >
              <ArrowPathIcon className="w-5 h-5" />
              Tentar novamente
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold rounded-2xl transition flex items-center justify-center gap-2 border-2 border-gray-200 dark:border-gray-700 active:scale-95"
            >
              <XMarkIcon className="w-5 h-5" />
              Fechar
            </button>
          </div>
        </div>
      ) : (
        /* ============ FORMULÁRIO (ecrã) ============ */
        <div className="space-y-6 animate-fade-in">
          <div className="p-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <h3 className="text-xl font-bold mb-1">{exam.title || 'Exame'}</h3>
            {exam.instructions && <p className="text-sm text-blue-100">{exam.instructions}</p>}
            <p className="text-xs text-blue-200 mt-2">{exam.questions.length} questões</p>
          </div>

          <div className="space-y-4">
            {exam.questions.map((q, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50">
                <div className="flex items-start gap-3 mb-3">
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200 flex-1">{q.question}</p>
                </div>

                {q.type === 'multiple_choice' && q.options && (
                  <div className="space-y-2 ml-10">
                    {q.options.map((opt, i) => (
                      <label key={i} className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition ${
                        answers[idx] === i
                          ? 'bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-500'
                          : 'bg-gray-50 dark:bg-gray-800/50 border-2 border-transparent hover:border-blue-300'
                      }`}>
                        <input
                          type="radio"
                          name={`question-${idx}`}
                          checked={answers[idx] === i}
                          onChange={() => handleAnswerChange(idx, i)}
                          className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          <span className="font-semibold mr-1">{String.fromCharCode(65 + i)})</span>
                          {opt}
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                {q.type === 'true_false' && (
                  <div className="flex gap-3 ml-10">
                    <label className={`flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer transition ${
                      answers[idx] === true
                        ? 'bg-green-100 dark:bg-green-900/30 border-2 border-green-500'
                        : 'bg-gray-50 dark:bg-gray-800/50 border-2 border-transparent hover:border-green-300'
                    }`}>
                      <input type="radio" name={`question-${idx}`} checked={answers[idx] === true}
                        onChange={() => handleAnswerChange(idx, true)}
                        className="w-4 h-4 text-green-600 focus:ring-green-500" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Verdadeiro</span>
                    </label>
                    <label className={`flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer transition ${
                      answers[idx] === false
                        ? 'bg-red-100 dark:bg-red-900/30 border-2 border-red-500'
                        : 'bg-gray-50 dark:bg-gray-800/50 border-2 border-transparent hover:border-red-300'
                    }`}>
                      <input type="radio" name={`question-${idx}`} checked={answers[idx] === false}
                        onChange={() => handleAnswerChange(idx, false)}
                        className="w-4 h-4 text-red-600 focus:ring-red-500" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Falso</span>
                    </label>
                  </div>
                )}

                {q.type === 'short_answer' && (
                  <div className="ml-10">
                    <textarea
                      value={answers[idx] || ''}
                      onChange={(e) => handleAnswerChange(idx, e.target.value)}
                      placeholder="Escreve a tua resposta aqui..."
                      rows={3}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="py-4 px-6 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-800 dark:text-gray-200 font-bold rounded-xl transition flex items-center justify-center gap-2 border disabled:opacity-50"
            >
              <ArrowDownTrayIcon className="w-5 h-5" />
              {downloading ? 'A gerar...' : 'Baixar Enunciado PDF'}
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-xl transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  A avaliar com Mudondice...
                </>
              ) : (
                <>
                  <DocumentCheckIcon className="w-5 h-5" />
                  Submeter para Avaliação
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ExamInterface;