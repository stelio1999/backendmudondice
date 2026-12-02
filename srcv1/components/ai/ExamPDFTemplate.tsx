// CAMINHO: frontend/src/components/ai/ExamPDFTemplate.tsx
import React, { forwardRef } from 'react';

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

interface ExamPDFTemplateProps {
  exam: ExamData;
}

/**
 * Template de PDF para impressão — estilo documento académico
 * Layout limpo, preto e branco, pronto para impressão A4
 */
const ExamPDFTemplate = forwardRef<HTMLDivElement, ExamPDFTemplateProps>(
  ({ exam }, ref) => {
    const today = new Date().toLocaleDateString('pt-MZ', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    return (
      <div
        ref={ref}
        style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          color: '#000',
          backgroundColor: '#fff',
          padding: '20mm 15mm',
          width: '210mm',      // A4 width
          minHeight: '297mm',  // A4 height
          boxSizing: 'border-box',
        }}
      >
        {/* ============ CABEÇALHO ============ */}
        <div style={{ borderBottom: '2px solid #000', paddingBottom: '10px', marginBottom: '20px' }}>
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
              <div>Total de questões: {exam.questions.length}</div>
            </div>
          </div>
        </div>

        {/* ============ TÍTULO ============ */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h1
            style={{
              fontSize: '22px',
              fontWeight: 'bold',
              margin: '0 0 5px 0',
              textTransform: 'uppercase',
              letterSpacing: '1px',
            }}
          >
            {exam.title || 'Exame'}
          </h1>
          <div style={{ fontSize: '11px', color: '#333', fontStyle: 'italic' }}>
            Documento gerado automaticamente pela Mudondice
          </div>
        </div>

        {/* ============ DADOS DO ALUNO ============ */}
        <div
          style={{
            border: '1px solid #000',
            padding: '10px',
            marginBottom: '20px',
            fontSize: '12px',
          }}
        >
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 200px' }}>
              <strong>Nome:</strong> _______________________________________
            </div>
            <div style={{ flex: '1 1 150px' }}>
              <strong>Nº:</strong> ____________
            </div>
            <div style={{ flex: '1 1 150px' }}>
              <strong>Turma:</strong> ____________
            </div>
          </div>
          <div style={{ marginTop: '8px' }}>
            <strong>Nota Final:</strong> ________ / 20 valores
          </div>
        </div>

        {/* ============ INSTRUÇÕES ============ */}
        {exam.instructions && (
          <div
            style={{
              backgroundColor: '#f5f5f5',
              borderLeft: '3px solid #333',
              padding: '10px 15px',
              marginBottom: '20px',
              fontSize: '11px',
              lineHeight: '1.5',
            }}
          >
            <strong style={{ display: 'block', marginBottom: '4px' }}>INSTRUÇÕES:</strong>
            {exam.instructions}
          </div>
        )}

        {/* ============ QUESTÕES ============ */}
        <div>
          {exam.questions.map((q, idx) => (
            <div
              key={idx}
              style={{
                marginBottom: '20px',
                pageBreakInside: 'avoid',
              }}
            >
              {/* Número + Pergunta */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <span style={{ fontWeight: 'bold', fontSize: '13px', minWidth: '25px' }}>
                  {idx + 1}.
                </span>
                <span style={{ fontSize: '12px', lineHeight: '1.5', flex: 1 }}>
                  {q.question}
                </span>
              </div>

              {/* Múltipla escolha */}
              {q.type === 'multiple_choice' && q.options && (
                <div style={{ marginLeft: '35px', marginTop: '5px' }}>
                  {q.options.map((opt, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '8px',
                        fontSize: '12px',
                        marginBottom: '4px',
                        lineHeight: '1.5',
                      }}
                    >
                      <span style={{ minWidth: '20px' }}>
                        {String.fromCharCode(65 + i)})
                      </span>
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Verdadeiro/Falso */}
              {q.type === 'true_false' && (
                <div style={{ marginLeft: '35px', marginTop: '5px', fontSize: '12px' }}>
                  <div style={{ display: 'flex', gap: '30px' }}>
                    <span>☐ Verdadeiro</span>
                    <span>☐ Falso</span>
                  </div>
                </div>
              )}

              {/* Resposta curta — linhas para escrever */}
              {q.type === 'short_answer' && (
                <div style={{ marginLeft: '35px', marginTop: '8px' }}>
                  {[1, 2, 3, 4, 5].map((line) => (
                    <div
                      key={line}
                      style={{
                        borderBottom: '1px dotted #999',
                        height: '22px',
                        marginBottom: '4px',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* ============ FIM DO EXAME ============ */}
        <div
          style={{
            textAlign: 'center',
            marginTop: '30px',
            paddingTop: '15px',
            borderTop: '2px solid #000',
            fontSize: '10px',
            color: '#555',
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>— FIM DO EXAME —</div>
          <div>Boa sorte! 🍀</div>
          <div style={{ marginTop: '10px', fontSize: '9px' }}>
            Mudondice · Sistema de Aprendizagem Padronizada com Inteligência Artificial
          </div>
        </div>
      </div>
    );
  }
);

ExamPDFTemplate.displayName = 'ExamPDFTemplate';

export default ExamPDFTemplate;