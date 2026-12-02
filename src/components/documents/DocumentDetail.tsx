import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeftIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';
import api from '../../services/api';

interface DocumentData {
  id: string;
  title: string;
  file_url: string;
  file_type: string;
  created_at: string;
}

const DocumentDetail = () => {
  const { id } = useParams();
  const [doc, setDoc] = useState<DocumentData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/documents/${id}`)
      .then((res) => setDoc(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Documento não encontrado.'));
  }, [id]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeftIcon className="h-4 w-4" />
        Voltar ao painel
      </Link>

      {error && <p className="mt-8 text-sm text-red-600 dark:text-red-400">{error}</p>}

      {doc && (
        <div className="mt-8">
          <h1 className="text-3xl font-medium">{doc.title}</h1>
          <p className="mt-2 text-sm text-muted">
            Enviado a {new Date(doc.created_at).toLocaleDateString('pt-MZ', { day: '2-digit', month: 'long', year: 'numeric' })}
          </p>
          <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="btn-primary mt-6">
            Abrir ficheiro
            <ArrowTopRightOnSquareIcon className="h-4 w-4" />
          </a>
        </div>
      )}
    </div>
  );
};

export default DocumentDetail;
