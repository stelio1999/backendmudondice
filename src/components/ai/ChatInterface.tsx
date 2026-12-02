import { useRef, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import MessageBubble from './MessageBubble';
import ExamInterface from './ExamInterface';

interface ChatMessage {
  type: 'user' | 'assistant';
  content: string;
}

interface ChatInterfaceProps {
  messages: ChatMessage[];
  isTyping?: boolean;
  firstName?: string;
  onPick?: (text: string) => void;
  focus?: { index: number; id: number } | null;
}

const tryParseExam = (text: string): any | null => {
  if (!text) return null;

  const codeBlockMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');

  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const jsonString = codeBlockMatch ? codeBlockMatch[1] : text.substring(firstBrace, lastBrace + 1);
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.questions && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        return parsed;
      }
    } catch {
    }
  }

  const hasExamMarkers =
    /exame|teste|simulado|prova|quiz/i.test(text) &&
    /\d+[\.\)]\s/.test(text) &&
    /\[(múltipla|multipla|verdadeiro|resposta|escolha)/i.test(text);

  if (hasExamMarkers) {
    const parsed = parseExamFromText(text);
    if (parsed) {
      return parsed;
    }
  }

  return null;
};

const parseExamFromText = (text: string): any | null => {
  const questions: any[] = [];
  const titleMatch = text.match(/(?:exame|teste|simulado|prova)[^:\n]*[:]\s*(.+)/i);
  const title = titleMatch ? titleMatch[1].trim().split('\n')[0] : 'Exame';

  const blocks = text.split(/\n\s*(?=\d+[\.\)]\s)/);

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed || !/^\d+[\.\)]/.test(trimmed)) continue;

    const content = trimmed.replace(/^\d+[\.\)]\s*/, '');

    const isMultipleChoice =
      /\[múltipla|\[multipla|\[escolha/i.test(content) ||
      /(?:^|\n)\s*[a-dA-D][\.\)]\s/i.test(content);

    const isTrueFalse = /\[verdadeiro|\[falso|\[V\/F\]/i.test(content);

    if (isMultipleChoice) {
      const options: string[] = [];
      const optionLines = content.split(/\n/);
      let questionText = '';
      for (const line of optionLines) {
        const optMatch = line.match(/^\s*([a-dA-D])[\.\)]\s*(.+)/);
        if (optMatch) {
          options.push(optMatch[2].trim());
        } else if (!questionText) {
          questionText = line.replace(/\[.*?\]/g, '').trim();
        }
      }
      if (options.length >= 2) {
        questions.push({
          type: 'multiple_choice',
          question: questionText || content.split('\n')[0].replace(/\[.*?\]/g, '').trim(),
          options,
          correctAnswer: 0,
        });
      }
    } else if (isTrueFalse) {
      questions.push({
        type: 'true_false',
        question: content.replace(/\[.*?\]/g, '').trim(),
        correctAnswer: true,
      });
    } else {
      questions.push({
        type: 'short_answer',
        question: content.replace(/\[.*?\]/g, '').trim().split('\n')[0],
        expectedAnswer: '',
      });
    }
  }

  if (questions.length === 0) return null;
  return { title, instructions: 'Responde a todas as questões.', questions };
};

const starters = [
  'Criar uma aula sobre redes de computadores',
  'Resumir o capítulo 3 do material',
  'Simular um exame de Matemática',
  'Explicar o tema da última aula',
];

const ChatInterface = ({ messages, isTyping = false, firstName, onPick, focus }: ChatInterfaceProps) => {
  const endRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const [closedExams, setClosedExams] = useState<Set<number>>(new Set());

  useEffect(() => {
    const target = focus ? itemRefs.current[focus.index] : null;
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, focus]);

  useEffect(() => {
    setClosedExams(new Set());
  }, [messages]);

  const closeExam = (idx: number) => setClosedExams((prev) => new Set(prev).add(idx));

  if (messages.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-2 text-center">
        <h2 className="text-2xl uppercase tracking-wide sm:text-3xl">
          {firstName ? `Olá, ${firstName}` : 'Olá'}. Em que posso ajudar?
        </h2>
        <div className="mt-8 grid w-full max-w-xl gap-2 sm:grid-cols-2">
          {starters.map((s) => (
            <button
              key={s}
              onClick={() => onPick?.(s)}
              className="rounded-2xl border border-line px-4 py-3 text-left text-sm text-muted transition hover:bg-surface-2 hover:text-fg"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="scrollbar-hide h-full overflow-y-auto">
      <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-end gap-7 py-6">
        {messages.map((msg, idx) => {
          let node: ReactNode = null;
          if (msg.type === 'assistant') {
            const exam = tryParseExam(msg.content);
            if (exam && !closedExams.has(idx)) {
              node = <ExamInterface exam={exam} originalCommand="" onClose={() => closeExam(idx)} />;
            } else if (exam) {
              node = <p className="text-center text-xs text-muted">Exame concluído</p>;
            }
          }
          if (!node) node = <MessageBubble type={msg.type} content={msg.content} />;
          return (
            <div key={idx} ref={(el) => { itemRefs.current[idx] = el; }}>
              {node}
            </div>
          );
        })}
        {isTyping && <MessageBubble type="assistant" content="" isTyping />}
        <div ref={endRef} />
      </div>
    </div>
  );
};

export default ChatInterface;
