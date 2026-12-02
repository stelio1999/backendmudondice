import { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { ArrowDownTrayIcon, ClipboardDocumentIcon, CheckIcon } from '@heroicons/react/24/outline';
import html2pdf from 'html2pdf.js';
import ContentPDFTemplate from './ContentPDFTemplate';

interface MessageBubbleProps {
  type: 'user' | 'assistant';
  content: string;
  isTyping?: boolean;
}

const MessageBubble = ({ type, content, isTyping = false }: MessageBubbleProps) => {
  const isUser = type === 'user';
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);

  const copy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const detectContentType = (text: string): 'aula' | 'resumo' | 'analise' | 'generico' => {
    const lower = text.toLowerCase();
    if (lower.includes('aula') || lower.includes('lição') || lower.includes('licao')) return 'aula';
    if (lower.includes('resumo') || lower.includes('síntese') || lower.includes('sintese')) return 'resumo';
    if (lower.includes('análise') || lower.includes('analise') || lower.includes('análise')) return 'analise';
    return 'generico';
  };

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
      await html2pdf().from(pdfRef.current).set(options as Parameters<ReturnType<typeof html2pdf>['set']>[0]).save();
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Erro ao gerar o PDF. Tenta novamente.');
    } finally {
      setDownloading(false);
    }
  };

  if (isTyping && !isUser) {
    return (
      <div className="flex items-center gap-1.5 py-2" aria-label="A responder">
        <span className="dot h-2 w-2 rounded-full bg-muted" />
        <span className="dot h-2 w-2 rounded-full bg-muted" />
        <span className="dot h-2 w-2 rounded-full bg-muted" />
      </div>
    );
  }

  if (isUser) {
    return (
      <div className="animate-slide-up flex justify-end">
        <div className="max-w-[82%] whitespace-pre-wrap rounded-3xl bg-surface-2 px-5 py-3 text-lg font-medium leading-7">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-slide-up">
      <div style={{ position: 'absolute', left: '-99999px', top: 0 }}>
        <ContentPDFTemplate
          ref={pdfRef}
          title={extractTitle(content)}
          content={content}
          contentType={detectContentType(content)}
        />
      </div>

      <div className="text-lg font-medium leading-7">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw, rehypeSanitize]}
          components={{
            code({ className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '');
              return match ? (
                <SyntaxHighlighter
                  style={vscDarkPlus as never}
                  language={match[1]}
                  PreTag="div"
                  className="!my-3 !rounded-2xl !text-sm"
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              ) : (
                <code className="rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[13px]" {...props}>
                  {children}
                </code>
              );
            },
            p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
            h1: ({ children }) => <h1 className="mb-3 mt-6 text-xl uppercase tracking-wide">{children}</h1>,
            h2: ({ children }) => <h2 className="mb-2 mt-5 text-lg uppercase tracking-wide">{children}</h2>,
            h3: ({ children }) => <h3 className="mb-1.5 mt-4 text-base tracking-wide">{children}</h3>,
            ul: ({ children }) => <ul className="my-3 list-disc space-y-1.5 pl-6 marker:text-muted">{children}</ul>,
            ol: ({ children }) => <ol className="my-3 list-decimal space-y-1.5 pl-6 marker:text-muted">{children}</ol>,
            blockquote: ({ children }) => (
              <blockquote className="my-3 border-l-2 border-line pl-4 text-muted">{children}</blockquote>
            ),
            strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
            table: ({ children }) => (
              <div className="scrollbar-thin my-4 overflow-x-auto rounded-xl border border-line">
                <table className="min-w-full text-sm">{children}</table>
              </div>
            ),
            th: ({ children }) => (
              <th className="border-b border-line bg-surface-2 px-3 py-2 text-left font-semibold">{children}</th>
            ),
            td: ({ children }) => <td className="border-b border-line px-3 py-2 last:border-b-0">{children}</td>,
            a: ({ href, children }) => (
              <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-70">
                {children}
              </a>
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      </div>

      <div className="mt-2 flex items-center gap-1 text-muted">
        <button onClick={copy} className="composer-tool !h-8 !w-8" aria-label="Copiar resposta" title="Copiar">
          {copied ? <CheckIcon className="h-4 w-4" /> : <ClipboardDocumentIcon className="h-4 w-4" />}
        </button>
        {content.length > 200 && (
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="composer-tool !h-8 !w-8"
            aria-label="Baixar em PDF"
            title={downloading ? 'A gerar PDF' : 'Baixar em PDF'}
          >
            <ArrowDownTrayIcon className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
