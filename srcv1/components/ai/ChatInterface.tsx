// CAMINHO: frontend/src/components/ai/ChatInterface.tsx
import React, { useRef, useEffect, useState } from 'react';
import MessageBubble from './MessageBubble';
import ExamInterface from './ExamInterface';
import logoGif from '../../assets/logoa.gif';

interface ChatMessage {
  type: 'user' | 'assistant';
  content: string;
}

interface ChatInterfaceProps {
  messages: ChatMessage[];
  isTyping?: boolean;
}

/**
 * Tenta extrair um exame de várias formas:
 * 1. JSON puro ou em code block
 * 2. Texto com padrões de exame (para fallback)
 */
const tryParseExam = (text: string): any | null => {
  if (!text) return null;

  // Tentar 1: JSON puro ou code block
  const codeBlockMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');

  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const jsonString = codeBlockMatch ? codeBlockMatch[1] : text.substring(firstBrace, lastBrace + 1);
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.questions && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        console.log('✅ Exame (JSON) detetado:', parsed.title, `(${parsed.questions.length} questões)`);
        return parsed;
      }
    } catch {
      // Ignorar, tentar próximo método
    }
  }

  // Tentar 2: Fallback — detetar exame em texto estruturado
  const hasExamMarkers =
    /exame|teste|simulado|prova|quiz/i.test(text) &&
    /\d+[\.\)]\s/.test(text) &&
    /\[(múltipla|multipla|verdadeiro|resposta|escolha)/i.test(text);

  if (hasExamMarkers) {
    console.log('⚠️ Exame detetado em TEXTO — a tentar parse manual...');
    const parsed = parseExamFromText(text);
    if (parsed) {
      console.log('✅ Exame (texto→JSON) parseado:', parsed.questions.length, 'questões');
      return parsed;
    }
  }

  return null;
};

/**
 * Converte texto estruturado de exame em JSON
 */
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

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, isTyping = false }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [closedExams, setClosedExams] = useState<Set<number>>(new Set());

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

useEffect(() => {
  setClosedExams(new Set());
}, [messages]);

  const handleCloseExam = (idx: number) => {
    setClosedExams(prev => new Set(prev).add(idx));
  };

  return (
<div className="space-y-4 mt-4 h-[500px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-blue-400 scrollbar-track-transparent">
        {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="relative">
            <div className="w-50 h-50 rounded-full from-blue-500/20 to-purple-600/20 flex items-center justify-center backdrop-blur-sm border border-blue-500/20 overflow-hidden shadow-lg">
              <img
                src={logoGif}
                alt="Robô GIF"
                className="w-full h-full object-cover scale-[2] transform"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-4">
            <span className="text-xs px-3 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700">📚 Criar aula</span>
            <span className="text-xs px-3 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700">📝 Resumir aula</span>
            <span className="text-xs px-3 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700">📝 Simular Exames</span>
            <span className="text-xs px-3 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700">📝 Simular Testes</span>
            <span className="text-xs px-3 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700">📊 Analisar</span>
          </div>
        </div>
      ) : (
        <>
          {messages.map((msg, idx) => {
            // Se for mensagem do assistente, verificar se é um exame
            if (msg.type === 'assistant') {
              const exam = tryParseExam(msg.content);

              // Se for exame e não foi fechado pelo utilizador, renderizar ExamInterface
              if (exam && !closedExams.has(idx)) {
                return (
                  <div key={idx} className="my-4">
                    <ExamInterface
                      exam={exam}
                      originalCommand=""
                      onClose={() => handleCloseExam(idx)}
                    />
                  </div>
                );
              }

              // Se foi fechado, renderizar como mensagem normal (markdown)
              // (opcional: mostrar apenas "Exame fechado")
              if (exam && closedExams.has(idx)) {
                return (
                  <div key={idx} className="my-2 text-center text-xs text-gray-400 italic">
                    ✓ Exame concluído
                  </div>
                );
              }
            }

            // Mensagem normal
            return (
              <MessageBubble
                key={idx}
                type={msg.type}
                content={msg.content}
                timestamp={new Date()}
              />
            );
          })}
          {isTyping && <MessageBubble type="assistant" content="" isTyping={true} />}
        </>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatInterface;