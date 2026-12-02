// CAMINHO: frontend/src/components/ai/MessageBubble.tsx
import React, { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { UserIcon, SparklesIcon, ClockIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import html2pdf from 'html2pdf.js';
import ContentPDFTemplate from './ContentPDFTemplate';

interface MessageBubbleProps {
  type: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
  isTyping?: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  type,
  content,
  timestamp = new Date(),
  isTyping = false,
}) => {
  const isUser = type === 'user';
  const [downloading, setDownloading] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-MZ', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Detetar tipo de conteúdo pelo conteúdo
  const detectContentType = (text: string): 'aula' | 'resumo' | 'analise' | 'generico' => {
    const lower = text.toLowerCase();
    if (lower.includes('aula') || lower.includes('lição') || lower.includes('licao')) return 'aula';
    if (lower.includes('resumo') || lower.includes('síntese') || lower.includes('sintese')) return 'resumo';
    if (lower.includes('análise') || lower.includes('analise') || lower.includes('análise')) return 'analise';
    return 'generico';
  };

  // Extrair título (primeira linha em heading ou primeira linha não vazia)
  const extractTitle = (text: string): string => {
    const lines = text.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (/^#+\s+/.test(trimmed)) {
        return trimmed.replace(/^#+\s+/, '').trim();
      }
    }
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed) return trimmed.substring(0, 80);
    }
    return 'Documento Mudondice';
  };

  const handleDownloadPDF = async () => {
    if (!pdfRef.current) return;
    setDownloading(true);

    const title = extractTitle(content);
    const filename = `Mudondice_${title.replace(/[^\w\s-]/g, '').replace(/\s+/g, '_').substring(0, 50)}_${Date.now()}.pdf`;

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
      await html2pdf().from(pdfRef.current).set(options).save();
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Erro ao gerar o PDF. Tenta novamente.');
    } finally {
      setDownloading(false);
    }
  };

  // Indicador de digitação
  if (isTyping && !isUser) {
    return (
      <div className="flex items-start gap-3 animate-fade-in">
        <div className="flex-shrink-0 mt-1">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
            <SparklesIcon className="w-4 h-4 text-white" />
          </div>
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Mudondice IA</span>
          </div>
          <div className="bg-gray-100 dark:bg-gray-800/50 backdrop-blur-sm px-4 py-3 rounded-2xl rounded-tl-sm border border-gray-200/50 dark:border-gray-700/50 shadow-sm">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              <span className="text-sm text-gray-400 dark:text-gray-500 ml-1">A pensar...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Template invisível para PDF */}
      {!isUser && (
        <div style={{ position: 'absolute', left: '-99999px', top: 0 }}>
          <ContentPDFTemplate
            ref={pdfRef}
            title={extractTitle(content)}
            content={content}
            contentType={detectContentType(content)}
          />
        </div>
      )}

      <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''} animate-slide-up`}>
        {/* Avatar */}
        <div className="flex-shrink-0 mt-1">
          {isUser ? (
            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center shadow-sm">
              <UserIcon className="w-4 h-4 text-gray-600 dark:text-gray-300" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
              <SparklesIcon className="w-4 h-4 text-white" />
            </div>
          )}
        </div>

        {/* Conteúdo */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-[85%]`}>
          <div className={`flex items-center gap-2 mb-1 ${isUser ? 'flex-row-reverse' : ''}`}>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {isUser ? 'Você' : 'Mudondice IA'}
            </span>
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <ClockIcon className="w-3 h-3" />
              {formatTime(timestamp)}
            </span>
          </div>

          <div className={`px-4 py-3 ${
            isUser
              ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm shadow-md'
              : 'bg-gray-100 dark:bg-gray-800/50 backdrop-blur-sm text-gray-800 dark:text-gray-100 rounded-2xl rounded-tl-sm border border-gray-200/50 dark:border-gray-700/50 shadow-sm'
          }`}>
            {isUser ? (
              <div className="whitespace-pre-wrap text-sm leading-relaxed">{content}</div>
            ) : (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw, rehypeSanitize]}
                components={{
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <SyntaxHighlighter
                        style={vscDarkPlus as any}
                        language={match[1]}
                        PreTag="div"
                        className="rounded-lg my-2 text-sm"
                        {...props}
                      >
                        {String(children).replace(/\n$/, '')}
                      </SyntaxHighlighter>
                    ) : (
                      <code className={`${className} bg-gray-200 dark:bg-gray-700/50 px-1.5 py-0.5 rounded text-sm font-mono`} {...props}>
                        {children}
                      </code>
                    );
                  },
                  p: ({ children }) => (
                    <p className="text-sm leading-relaxed mb-2 last:mb-0">{children}</p>
                  ),
                  h1: ({ children }) => (
                    <h1 className="text-xl font-bold mt-3 mb-2 text-blue-600 dark:text-blue-400">{children}</h1>
                  ),
                  h2: ({ children }) => (
                    <h2 className="text-lg font-bold mt-2 mb-1.5 text-blue-500 dark:text-blue-300">{children}</h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="text-base font-semibold mt-2 mb-1">{children}</h3>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc pl-4 my-2 space-y-0.5">{children}</ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal pl-4 my-2 space-y-0.5">{children}</ol>
                  ),
                  li: ({ children }) => <li className="my-0.5 text-sm">{children}</li>,
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-3 border-blue-500 pl-3 my-2 italic text-gray-600 dark:text-gray-400 text-sm">
                      {children}
                    </blockquote>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold text-blue-600 dark:text-blue-400">{children}</strong>
                  ),
                  table: ({ children }) => (
                    <div className="overflow-x-auto my-2">
                      <table className="min-w-full border border-gray-300 dark:border-gray-600 rounded-lg text-sm">
                        {children}
                      </table>
                    </div>
                  ),
                  th: ({ children }) => (
                    <th className="border border-gray-300 dark:border-gray-600 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 font-semibold text-left">
                      {children}
                    </th>
                  ),
                  td: ({ children }) => (
                    <td className="border border-gray-300 dark:border-gray-600 px-3 py-1.5">{children}</td>
                  ),
                  a: ({ href, children }) => (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                      {children}
                    </a>
                  ),
                }}
              >
                {content}
              </ReactMarkdown>
            )}
          </div>

          {/* Botão de download (só para IA e se o conteúdo for longo) */}
          {!isUser && content.length > 200 && (
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="mt-2 flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-gray-200/60 dark:border-gray-700/60 text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 dark:hover:border-blue-700 hover:text-blue-600 dark:hover:text-blue-400 transition-all disabled:opacity-50"
              title="Baixar este conteúdo em PDF"
            >
              <ArrowDownTrayIcon className="w-3.5 h-3.5" />
              {downloading ? 'A gerar PDF...' : 'Baixar PDF'}
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default MessageBubble;