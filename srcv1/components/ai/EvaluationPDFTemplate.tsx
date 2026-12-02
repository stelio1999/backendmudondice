// CAMINHO: frontend/src/components/ai/EvaluationPDFTemplate.tsx
import React, { forwardRef } from 'react';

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

interface EvaluationPDFTemplateProps {
  evaluation: Evaluation;
  examTitle: string;
}

/**
 * Template de PDF para impressão — relatório de avaliação
 * Layout limpo, pronto para impressão A4
 */
const EvaluationPDFTemplate = forwardRef<HTMLDivElement, EvaluationPDFTemplateProps>(
  ({ evaluation, examTitle }, ref) => {
    const today = new Date().toLocaleDateString('pt-MZ', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    const isApproved = evaluation.percentage >= 50;

    return (
      <div
        ref={ref}
        style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          color: '#000',
          backgroundColor: '#fff',
          padding: '20mm 15mm',
          width: '210mm',
          minHeight: '297mm',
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
              <div>Tipo: Relatório de Avaliação</div>
            </div>
          </div>
        </div>

        {/* ============ TÍTULO ============ */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h1
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              margin: '0 0 5px 0',
              textTransform: 'uppercase',
              letterSpacing: '1px',
            }}
          >
            Relatório de Avaliação
          </h1>
          <div style={{ fontSize: '12px', color: '#333' }}>
            {examTitle || 'Exame'}
          </div>
        </div>

        {/* ============ RESULTADO FINAL ============ */}
        <div
          style={{
            border: '2px solid #000',
            padding: '15px',
            marginBottom: '20px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '11px', color: '#333', marginBottom: '5px' }}>
            RESULTADO FINAL
          </div>
          <div
            style={{
              fontSize: '36px',
              fontWeight: 'bold',
              margin: '5px 0',
            }}
          >
            {evaluation.score} / 20
          </div>
          <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }}>
            {isApproved ? '✓ APROVADO' : '✗ NÃO APROVADO'}
          </div>
          <div style={{ fontSize: '11px', color: '#555' }}>
            {evaluation.correctCount} de {evaluation.totalQuestions} respostas corretas · {evaluation.percentage}%
          </div>
        </div>

        {/* ============ RESUMO ESTATÍSTICO ============ */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-around',
            marginBottom: '20px',
            padding: '10px',
            border: '1px solid #ccc',
            fontSize: '11px',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
              {evaluation.correctCount}
            </div>
            <div>Corretas</div>
          </div>
          <div style={{ borderLeft: '1px solid #ccc' }}></div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
              {evaluation.totalQuestions - evaluation.correctCount}
            </div>
            <div>Erradas</div>
          </div>
          <div style={{ borderLeft: '1px solid #ccc' }}></div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
              {evaluation.totalQuestions}
            </div>
            <div>Total</div>
          </div>
        </div>

        {/* ============ FEEDBACK GERAL ============ */}
        {evaluation.feedback && (
          <div
            style={{
              backgroundColor: '#f5f5f5',
              borderLeft: '3px solid #333',
              padding: '12px 15px',
              marginBottom: '25px',
              fontSize: '11px',
              lineHeight: '1.6',
            }}
          >
            <strong style={{ display: 'block', marginBottom: '6px' }}>FEEDBACK GERAL:</strong>
            {evaluation.feedback}
          </div>
        )}

        {/* ============ DETALHES POR QUESTÃO ============ */}
        <div>
          <div
            style={{
              fontSize: '13px',
              fontWeight: 'bold',
              marginBottom: '10px',
              paddingBottom: '5px',
              borderBottom: '1px solid #000',
            }}
          >
            ANÁLISE DETALHADA
          </div>

          {evaluation.details.map((detail, idx) => (
            <div
              key={idx}
              style={{
                marginBottom: '15px',
                paddingBottom: '12px',
                borderBottom: '1px dotted #ccc',
                pageBreakInside: 'avoid',
              }}
            >
              {/* Cabeçalho da questão */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                <span
                  style={{
                    fontWeight: 'bold',
                    fontSize: '12px',
                    minWidth: '25px',
                  }}
                >
                  {idx + 1}.
                </span>
                <span style={{ fontSize: '11px', lineHeight: '1.5', flex: 1 }}>
                  {detail.question}
                </span>
                <span
                  style={{
                    fontWeight: 'bold',
                    fontSize: '11px',
                    color: detail.isCorrect ? '#0a6e0a' : '#a00',
                    minWidth: '50px',
                    textAlign: 'right',
                  }}
                >
                  {detail.isCorrect ? '✓ Correto' : '✗ Errado'}
                </span>
              </div>

              {/* Respostas */}
              <div style={{ marginLeft: '33px', fontSize: '11px', lineHeight: '1.6' }}>
                <div style={{ marginBottom: '3px' }}>
                  <strong>Resposta do aluno:</strong>{' '}
                  <span style={{ color: detail.isCorrect ? '#0a6e0a' : '#a00' }}>
                    {detail.studentAnswer || '(sem resposta)'}
                  </span>
                </div>

                {!detail.isCorrect && detail.correctAnswer && (
                  <div style={{ marginBottom: '3px' }}>
                    <strong>Resposta correta:</strong>{' '}
                    <span style={{ color: '#0a6e0a' }}>{detail.correctAnswer}</span>
                  </div>
                )}

                {detail.explanation && (
                  <div
                    style={{
                      marginTop: '6px',
                      padding: '6px 10px',
                      backgroundColor: '#fafafa',
                      borderLeft: '2px solid #999',
                      fontStyle: 'italic',
                      color: '#333',
                      fontSize: '10px',
                    }}
                  >
                    <strong>💡 Explicação:</strong> {detail.explanation}
                  </div>
                )}
              </div>
            </div>
          ))}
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
            Este relatório foi gerado automaticamente pela Mudondice
          </div>
          <div>
            Mudondice · Sistema de Aprendizagem Padronizada com Inteligência Artificial
          </div>
        </div>
      </div>
    );
  }
);

EvaluationPDFTemplate.displayName = 'EvaluationPDFTemplate';

export default EvaluationPDFTemplate;