// CAMINHO: frontend/src/pages/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import GlassCard from '../components/layout/GlassCard';
import DocumentUpload from '../components/documents/DocumentUpload';
import DocumentList from '../components/documents/DocumentList';
import CommandInput from '../components/ai/CommandInput';
import ChatInterface from '../components/ai/ChatInterface';
import HistoryPanel from '../components/ai/HistoryPanel';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { 
  ClockIcon, 
  ChatBubbleLeftRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XMarkIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';

interface ChatMessage {
  type: 'user' | 'assistant';
  content: string;
}

const Dashboard: React.FC = () => {
  const { user, profile, isTeacher } = useAuth(); 
  const [loading, setLoading] = useState(true);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [refreshDocuments, setRefreshDocuments] = useState(0);
  const [refreshHistory, setRefreshHistory] = useState(0);
  const [showHistoryMobile, setShowHistoryMobile] = useState(false);
  
  // Estados para a animação do histórico desktop
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [isWidthExpanded, setIsWidthExpanded] = useState(false);
  const [isHeightExpanded, setIsHeightExpanded] = useState(false);

  useEffect(() => {
    setTimeout(() => setLoading(false), 1500);
  }, []);

  // Efeito de expansão em duas fases (largura → altura)
  useEffect(() => {
    if (isHistoryExpanded) {
      setIsWidthExpanded(true);
      const timer = setTimeout(() => {
        setIsHeightExpanded(true);
      }, 400);
      return () => clearTimeout(timer);
    } else {
      setIsHeightExpanded(false);
      const timer = setTimeout(() => {
        setIsWidthExpanded(false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [isHistoryExpanded]);

  const toggleHistory = () => {
    setIsHistoryExpanded(prev => !prev);
  };

  const addMessage = (message: string) => {
    const isUser = message.startsWith('👤');
    const content = message.replace(/^[👤🤖]\s/, '');
    
    setChatMessages((prev) => [
      ...prev, 
      { type: isUser ? 'user' : 'assistant', content }
    ]);

    if (isUser) {
      setIsTyping(true);
    }
  };

  const handleAIResponse = (response: string) => {
    setIsTyping(false);
    setChatMessages((prev) => [
      ...prev,
      { type: 'assistant', content: response }
    ]);
    setRefreshHistory(prev => prev + 1);
  };

  const handleUploadSuccess = () => {
    setRefreshDocuments(prev => prev + 1);
  };

  const handleSelectHistory = (command: string, response: string) => {
    setChatMessages([
      { type: 'user', content: command },
      { type: 'assistant', content: response }
    ]);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <SkeletonLoader type="dashboard" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-blue-900 dark:text-blue-300">
          Bem-vindo, {profile?.full_name || user?.email}
        </h1>
        {isTeacher && (
          <span className="px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium flex items-center gap-1">
            <AcademicCapIcon className="w-4 h-4" />
            Professor
          </span>
        )}
      </div>

      {/* ✅ Secção Materiais - APENAS para professores */}
      {isTeacher && (
        <GlassCard>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span>📚</span> Meus Materiais
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <DocumentUpload onUploadSuccess={handleUploadSuccess} />
            </div>
            <div className="lg:col-span-2">
              <DocumentList refreshTrigger={refreshDocuments} />
            </div>
          </div>
        </GlassCard>
      )}

      {/* Chat + Histórico */}
      <div className="flex gap-6 relative">
        {/* Chat */}
        <div className="flex-1 transition-all duration-500 ease-in-out">
          <GlassCard>
            <div className="flex items-center gap-2 mb-4">
              <ChatBubbleLeftRightIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-xl font-semibold">Conversar com a Mudondice</h2>
              <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                Mudondice
              </span>
              
              {/* Botão de toggle do histórico (desktop) */}
              <button
                onClick={toggleHistory}
                className={`hidden lg:flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-300 ${
                  isHistoryExpanded
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
                title={isHistoryExpanded ? 'Recolher histórico' : 'Expandir histórico'}
              >
                <ClockIcon className="w-4 h-4" />
                <span className="text-xs font-medium">
                  {isHistoryExpanded ? 'Recolher' : 'Histórico'}
                </span>
                {isHistoryExpanded ? (
                  <ChevronRightIcon className="w-3.5 h-3.5" />
                ) : (
                  <ChevronLeftIcon className="w-3.5 h-3.5" />
                )}
              </button>

              {/* Botão de histórico (mobile) */}
              <button
                onClick={() => setShowHistoryMobile(!showHistoryMobile)}
                className="lg:hidden p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                title="Ver histórico"
              >
                <ClockIcon className="w-5 h-5" />
              </button>
            </div>
            
            <ChatInterface messages={chatMessages} isTyping={isTyping} />
            
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <CommandInput 
                onNewResponse={addMessage} 
                onTyping={setIsTyping}
                onResponseComplete={handleAIResponse}
              />
            </div>
          </GlassCard>
        </div>

        {/* Histórico Desktop */}
        <div
          className="hidden lg:block relative"
          style={{
            width: isWidthExpanded ? '360px' : '0px',
            opacity: isWidthExpanded ? 1 : 0,
            transform: isWidthExpanded 
              ? 'perspective(1000px) rotateY(0deg) translateX(0)' 
              : 'perspective(1000px) rotateY(-15deg) translateX(20px)',
            transformOrigin: 'right center',
            transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s ease, transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            overflow: 'hidden',
          }}
        >
          <div
            className="h-full"
            style={{
              maxHeight: isHeightExpanded ? '600px' : '0px',
              opacity: isHeightExpanded ? 1 : 0,
              transform: isHeightExpanded 
                ? 'translateY(0) scaleY(1)' 
                : 'translateY(-10px) scaleY(0.95)',
              transformOrigin: 'top center',
              transition: 'max-height 0.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.4s ease 0.1s, transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            <GlassCard className="h-full overflow-hidden">
              <div className="flex items-center gap-2 mb-4">
                <ClockIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h2 className="text-base font-semibold">Histórico</h2>
                <button
                  onClick={toggleHistory}
                  className="ml-auto p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition text-gray-500 dark:text-gray-400"
                  title="Recolher"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </div>
              <div className="overflow-y-auto max-h-[500px]">
                <HistoryPanel 
                  onSelectHistory={handleSelectHistory}
                  refreshTrigger={refreshHistory}
                />
              </div>
            </GlassCard>
          </div>
        </div>
      </div>

      {/* Histórico em mobile (modal) */}
      {showHistoryMobile && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end animate-fade-in">
          <div className="w-full bg-white dark:bg-gray-900 rounded-t-2xl p-4 max-h-[70vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <ClockIcon className="w-5 h-5" /> Histórico
              </h3>
              <button
                onClick={() => setShowHistoryMobile(false)}
                className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <HistoryPanel 
              onSelectHistory={(cmd, res) => {
                handleSelectHistory(cmd, res);
                setShowHistoryMobile(false);
              }}
              refreshTrigger={refreshHistory}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;