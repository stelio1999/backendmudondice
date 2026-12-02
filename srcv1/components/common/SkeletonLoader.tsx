// CAMINHO: frontend/src/components/common/SkeletonLoader.tsx
import React from 'react';
import { DocumentTextIcon, DocumentIcon } from '@heroicons/react/24/outline';

interface SkeletonLoaderProps {
  count?: number;
  type?: 'card' | 'document' | 'chat' | 'dashboard';
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ 
  count = 1, 
  type = 'dashboard' 
}) => {
  // Skeleton para cards de documentos (horizontal)
  const DocumentSkeleton = () => (
    <div className="flex-shrink-0 w-24 p-2.5 rounded-lg border-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800/50 animate-pulse">
      <div className="flex flex-col items-center text-center">
        <div className="w-5 h-5 bg-gray-300 dark:bg-gray-700 rounded mb-1"></div>
        <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-16 mb-1"></div>
        <div className="h-2 bg-gray-300 dark:bg-gray-700 rounded w-12"></div>
      </div>
    </div>
  );

  // Skeleton para lista de documentos (vertical)
  const ListSkeleton = () => (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-100 dark:bg-gray-800/50 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-lg"></div>
            <div className="space-y-1">
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-32"></div>
              <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-20"></div>
            </div>
          </div>
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-8"></div>
        </div>
      ))}
    </div>
  );

  // Skeleton para chat
  const ChatSkeleton = () => (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`flex items-start gap-3 ${i % 2 === 0 ? '' : 'flex-row-reverse'} animate-pulse`}>
          <div className="flex-shrink-0">
            <div className={`w-8 h-8 rounded-full ${i % 2 === 0 ? 'bg-gray-300 dark:bg-gray-700' : 'bg-gradient-to-br from-blue-500/50 to-purple-600/50'}`}></div>
          </div>
          <div className="flex-1 max-w-[85%]">
            <div className="flex items-center gap-2 mb-1">
              <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-16"></div>
              <div className="h-2 bg-gray-300 dark:bg-gray-700 rounded w-8"></div>
            </div>
            <div className={`p-3 rounded-2xl ${i % 2 === 0 ? 'bg-gray-100 dark:bg-gray-800/50' : 'bg-blue-600/50'}`}>
              <div className="space-y-1">
                <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-48"></div>
                <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-40"></div>
                <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-32"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  // Skeleton para dashboard completo
  const DashboardSkeleton = () => (
    <div className="space-y-8">
      {/* Título */}
      <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-64 animate-pulse"></div>

      {/* Card de Documentos */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-6 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
        <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-48 mb-4 animate-pulse"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload skeleton */}
          <div className="lg:col-span-1 space-y-3">
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-32"></div>
            <div className="h-10 bg-gray-300 dark:bg-gray-700 rounded-xl"></div>
            <div className="h-10 bg-gray-300 dark:bg-gray-700 rounded-xl"></div>
            <div className="h-10 bg-gray-300 dark:bg-gray-700 rounded-xl"></div>
          </div>
          {/* Lista skeleton */}
          <div className="lg:col-span-2">
            <div className="flex gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <DocumentSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Card de Chat */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-6 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-32 animate-pulse"></div>
          <div className="ml-auto h-5 bg-gray-300 dark:bg-gray-700 rounded-full w-20 animate-pulse"></div>
        </div>
        <ChatSkeleton />
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="relative">
            <div className="h-12 bg-gray-300 dark:bg-gray-700 rounded-xl animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );

  // Renderizar baseado no tipo
  switch (type) {
    case 'document':
      return (
        <div className="flex gap-3">
          {Array.from({ length: count }).map((_, i) => (
            <DocumentSkeleton key={i} />
          ))}
        </div>
      );
    case 'list':
      return <ListSkeleton />;
    case 'chat':
      return <ChatSkeleton />;
    case 'dashboard':
    default:
      return <DashboardSkeleton />;
  }
};

export default SkeletonLoader;