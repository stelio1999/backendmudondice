// CAMINHO: frontend/src/components/ai/ContentPDFTemplate.tsx
import React, { forwardRef } from 'react';

interface ContentPDFTemplateProps {
  title: string;
  content: string; // markdown da IA
  contentType?: 'aula' | 'resumo' | 'analise' | 'generico';
}

/**
 * Template de PDF para aulas, resumos e conteúdos gerais.
 * Layout vertical (A4 retrato), otimizado para impressão e apresentação.
 */
const ContentPDFTemplate = forwardRef<HTMLDivElement, ContentPDFTemplateProps>(
  ({ title, content, contentType = 'generico' }, ref) => {
    const today = new Date().toLocaleDateString('pt-MZ', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    const typeLabels: Record<string, string> = {
      aula: 'AULA',
      resumo: 'RESUMO',
      analise: 'ANÁLISE',
      generico: 'DOCUMENTO',
    };

    // -------- PARSER SIMPLES DE MARKDOWN --------
    // Converte markdown básico em elementos HTML estilizados
    const renderMarkdown = (text: string) => {
      const lines = text.split('\n');
      const elements: React.ReactNode[] = [];
      let listBuffer: string[] = [];
      let listType: 'ul' | 'ol' | null = null;

      const flushList = () => {
        if (listBuffer.length > 0 && listType) {
          if (listType === 'ul') {
            elements.push(
              <ul
                key={`ul-${elements.length}`}
                style={{
                  margin: '6px 0 10px 0',
                  paddingLeft: '22px',
                  fontSize: '12px',
                  lineHeight: '1.6',
                }}
              >
                {listBuffer.map((item, i) => (
                  <li key={i} style={{ marginBottom: '3px' }}>
                    <span dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
                  </li>
                ))}
              </ul>
            );
          } else {
            elements.push(
              <ol
                key={`ol-${elements.length}`}
                style={{
                  margin: '6px 0 10px 0',
                  paddingLeft: '22px',
                  fontSize: '12px',
                  lineHeight: '1.6',
                }}
              >
                {listBuffer.map((item, i) => (
                  <li key={i} style={{ marginBottom: '3px' }}>
                    <span dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
                  </li>
                ))}
              </ol>
            );
          }
          listBuffer = [];
          listType = null;
        }
      };

      const inlineFormat = (str: string): string => {
        return str
          .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.+?)\*/g, '<em>$1</em>')
          .replace(/`(.+?)`/g, '<code style="background:#f0f0f0;padding:1px 5px;border-radius:3px;font-family:monospace;font-size:11px;">$1</code>');
      };

      lines.forEach((line, idx) => {
        const trimmed = line.trim();

        // Lista com bullets
        if (/^[-*]\s+/.test(trimmed)) {
          if (listType !== 'ul') flushList();
          listType = 'ul';
          listBuffer.push(trimmed.replace(/^[-*]\s+/, ''));
          return;
        }

        // Lista numerada
        if (/^\d+\.\s+/.test(trimmed)) {
          if (listType !== 'ol') flushList();
          listType = 'ol';
          listBuffer.push(trimmed.replace(/^\d+\.\s+/, ''));
          return;
        }

        // Se não for lista, fechar buffer
        flushList();

        // Headings
        if (/^###\s+/.test(trimmed)) {
          elements.push(
            <h3
              key={idx}
              style={{
                fontSize: '14px',
                fontWeight: 'bold',
                marginTop: '14px',
                marginBottom: '6px',
                color: '#1a1a1a',
                fontFamily: 'Georgia, serif',
              }}
            >
              {trimmed.replace(/^###\s+/, '')}
            </h3>
          );
          return;
        }

        if (/^##\s+/.test(trimmed)) {
          elements.push(
            <h2
              key={idx}
              style={{
                fontSize: '16px',
                fontWeight: 'bold',
                marginTop: '16px',
                marginBottom: '8px',
                paddingBottom: '4px',
                borderBottom: '1px solid #333',
                color: '#000',
                fontFamily: 'Georgia, serif',
              }}
            >
              {trimmed.replace(/^##\s+/, '')}
            </h2>
          );
          return;
        }

        if (/^#\s+/.test(trimmed)) {
          elements.push(
            <h1
              key={idx}
              style={{
                fontSize: '18px',
                fontWeight: 'bold',
                marginTop: '18px',
                marginBottom: '10px',
                color: '#000',
                fontFamily: 'Georgia, serif',
              }}
            >
              {trimmed.replace(/^#\s+/, '')}
            </h1>
          );
          return;
        }

        // Blockquote
        if (/^>\s+/.test(trimmed)) {
          elements.push(
            <blockquote
              key={idx}
              style={{
                borderLeft: '3px solid #333',
                backgroundColor: '#f5f5f5',
                padding: '8px 12px',
                margin: '8px 0',
                fontStyle: 'italic',
                fontSize: '11px',
                color: '#333',
              }}
            >
              {trimmed.replace(/^>\s+/, '')}
            </blockquote>
          );
          return;
        }

        // Linha horizontal
        if (/^---+$/.test(trimmed)) {
          elements.push(
            <hr
              key={idx}
              style={{
                border: 'none',
                borderTop: '1px solid #ccc',
                margin: '15px 0',
              }}
            />
          );
          return;
        }

        // Linha vazia
        if (trimmed === '') {
          elements.push(<div key={idx} style={{ height: '6px' }} />);
          return;
        }

        // Parágrafo normal
        elements.push(
          <p
            key={idx}
            style={{
              fontSize: '12px',
              lineHeight: '1.7',
              marginBottom: '8px',
              textAlign: 'justify',
            }}
            dangerouslySetInnerHTML={{ __html: inlineFormat(trimmed) }}
          />
        );
      });

      flushList();
      return elements;
    };

    return (
      <div
        ref={ref}
        style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          color: '#000',
          backgroundColor: '#fff',
          padding: '20mm 18mm',
          width: '210mm',      // A4 width
          minHeight: '297mm',  // A4 height
          boxSizing: 'border-box',
        }}
      >
        {/* ============ CABEÇALHO ============ */}
        <div
          style={{
            borderBottom: '2px solid #000',
            paddingBottom: '10px',
            marginBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', letterSpacing: '1px' }}>
                MUDONDICE
              </div>
              <div style={{ fontSize: '10px', color: '#555', marginTop: '2px' }}>
                Plataforma Educativa Inteligente
              </div>
            </div>
            <div style={{ textAlign: 'right', fontSize: '10px', color: '#555' }}>
              <div>Data: {today}</div>
              <div>Tipo: {typeLabels[contentType]}</div>
            </div>
          </div>
        </div>

        {/* ============ TÍTULO ============ */}
        <div style={{ textAlign: 'center', marginBottom: '25px' }}>
          <div
            style={{
              display: 'inline-block',
              fontSize: '10px',
              fontWeight: 'bold',
              letterSpacing: '2px',
              color: '#555',
              padding: '4px 12px',
              border: '1px solid #999',
              borderRadius: '12px',
              marginBottom: '10px',
            }}
          >
            {typeLabels[contentType]}
          </div>
          <h1
            style={{
              fontSize: '22px',
              fontWeight: 'bold',
              margin: '8px 0 5px 0',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              lineHeight: '1.3',
            }}
          >
            {title || 'Documento'}
          </h1>
          <div style={{ fontSize: '11px', color: '#666', fontStyle: 'italic' }}>
            Documento gerado automaticamente pela Mudondice
          </div>
        </div>

        {/* ============ CONTEÚDO ============ */}
        <div
          style={{
            fontSize: '12px',
            lineHeight: '1.7',
            color: '#1a1a1a',
          }}
        >
          {renderMarkdown(content)}
        </div>

        {/* ============ RODAPÉ ============ */}
        <div
          style={{
            marginTop: '30px',
            paddingTop: '15px',
            borderTop: '2px solid #000',
            textAlign: 'center',
            fontSize: '9px',
            color: '#555',
          }}
        >
          <div style={{ marginBottom: '4px' }}>
            Fim do documento · Mudondice · {today}
          </div>
          <div>
            Sistema de Aprendizagem Padronizada com Inteligência Artificial
          </div>
        </div>
      </div>
    );
  }
);

ContentPDFTemplate.displayName = 'ContentPDFTemplate';

export default ContentPDFTemplate;