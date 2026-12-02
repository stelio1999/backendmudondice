import { useEffect, useState } from 'react';
import api from '../../services/api';
import SkeletonLoader from '../common/SkeletonLoader';
import { DocumentTextIcon } from '@heroicons/react/24/outline';

interface DocumentItem {
  id: string;
  title: string;
  subject?: string | null;
  file_url: string;
  file_type: string;
  created_at: string;
}

interface DocumentListProps {
  refreshTrigger?: number;
}

const extensionOf = (type: string) => type.split('/').pop()?.split('.').pop()?.toUpperCase() || 'DOC';

const DocumentList = ({ refreshTrigger = 0 }: DocumentListProps) => {
  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/documents')
      .then((res) => active && setDocs(res.data))
      .catch((error) => console.error('Erro ao carregar documentos:', error))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [refreshTrigger]);

  if (loading) return <SkeletonLoader count={3} />;

  if (docs.length === 0) {
    return <p className="px-2 py-4 text-sm text-muted">Ainda não enviou nenhum material.</p>;
  }

  return (
    <ul>
      {docs.map((doc) => (
        <li key={doc.id}>
          <button
            onClick={() => window.open(doc.file_url, '_blank', 'noopener')}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-surface-2"
          >
            <DocumentTextIcon className="h-5 w-5 shrink-0 text-muted" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm">{doc.title}</span>
              <span className="block text-xs text-muted">
                {doc.subject ? `${doc.subject} · ` : ''}{extensionOf(doc.file_type)} ·{' '}
                {new Date(doc.created_at).toLocaleDateString('pt-MZ', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default DocumentList;
