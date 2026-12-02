// CAMINHO: frontend/src/components/documents/DocumentList.tsx
import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import SkeletonLoader from '../common/SkeletonLoader';
import { DocumentIcon, DocumentTextIcon, PhotoIcon, PresentationChartBarIcon } from '@heroicons/react/24/outline';

interface Document {
  id: string;
  title: string;
  file_url: string;
  file_type: string;
  created_at: string;
}

interface DocumentListProps {
  refreshTrigger?: number;
}

const DocumentList: React.FC<DocumentListProps> = ({ refreshTrigger = 0 }) => {
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        setLoading(true);
        const res = await api.get('/documents');
        setDocs(res.data);
      } catch (error) {
        console.error('Erro ao carregar documentos:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
  }, [refreshTrigger]);

  // Função para abrir o documento numa nova aba ao clicar
  const handleDocumentClick = (fileUrl: string) => {
    window.open(fileUrl, '_blank');
  };

  // Função para obter o ícone correto baseado no tipo de ficheiro
  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return <DocumentTextIcon className="w-5 h-5 text-red-500" />;
    if (fileType.includes('word') || fileType.includes('document')) return <DocumentIcon className="w-5 h-5 text-blue-500" />;
    if (fileType.includes('powerpoint') || fileType.includes('presentation')) return <PresentationChartBarIcon className="w-5 h-5 text-orange-500" />;
    if (fileType.includes('image')) return <PhotoIcon className="w-5 h-5 text-purple-500" />;
    return <DocumentIcon className="w-5 h-5 text-gray-500" />;
  };

  // Função para obter a cor de fundo baseado no tipo
  const getFileColor = (fileType: string) => {
    if (fileType.includes('pdf')) return 'border-red-500/20 bg-red-500/5';
    if (fileType.includes('word') || fileType.includes('document')) return 'border-blue-500/20 bg-blue-500/5';
    if (fileType.includes('powerpoint') || fileType.includes('presentation')) return 'border-orange-500/20 bg-orange-500/5';
    if (fileType.includes('image')) return 'border-purple-500/20 bg-purple-500/5';
    return 'border-gray-500/20 bg-gray-500/5';
  };

  if (loading) return <SkeletonLoader count={3} />;

  if (docs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-center">
        <DocumentIcon className="w-8 h-8 text-gray-400 dark:text-gray-600 mb-1.5" />
        <p className="text-xs text-gray-500 dark:text-gray-400">Nenhum documento enviado</p>
        <p className="text-[10px] text-gray-400 dark:text-gray-500">Faça upload do seu primeiro documento</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Container com scroll horizontal invisível */}
      <div className="overflow-x-auto scrollbar-hide pb-2">
        <div className="flex gap-3 min-w-max py-1">
          {docs.map((doc) => (
            <div
              key={doc.id}
              onClick={() => handleDocumentClick(doc.file_url)}
              className={`flex-shrink-0 w-24 p-2.5 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg ${getFileColor(doc.file_type)} backdrop-blur-sm`}
            >
              <div className="flex flex-col items-center text-center">
                {/* Ícone - reduzido */}
                <div className="mb-1">
                  {getFileIcon(doc.file_type)}
                </div>
                
                {/* Título - reduzido */}
                <h4 className="text-[10px] font-medium text-gray-800 dark:text-gray-200 line-clamp-2 min-h-[1.8rem] leading-tight">
                  {doc.title}
                </h4>
                
                {/* Data - reduzida */}
                <p className="text-[8px] text-gray-400 dark:text-gray-500 mt-0.5">
                  {new Date(doc.created_at).toLocaleDateString('pt-MZ', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  })}
                </p>
                
                {/* Tipo - reduzido */}
                <span className="text-[7px] uppercase tracking-wider text-gray-400 dark:text-gray-500 mt-0.5">
                  {doc.file_type.split('/').pop()?.split('.').pop() || 'doc'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      
    </div>
  );
};

export default DocumentList;