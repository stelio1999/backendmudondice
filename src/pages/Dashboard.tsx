import { useState } from 'react';
import { ClockIcon, FolderOpenIcon, Bars3BottomLeftIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../hooks/useAuth';
import DocumentUpload from '../components/documents/DocumentUpload';
import DocumentList from '../components/documents/DocumentList';
import CommandInput from '../components/ai/CommandInput';
import ChatInterface from '../components/ai/ChatInterface';
import HistoryPanel from '../components/ai/HistoryPanel';
import type { HistoryItem } from '../components/ai/HistoryPanel';

interface ChatMessage {
  type: 'user' | 'assistant';
  content: string;
}

type Tab = 'history' | 'materials';

const Dashboard = () => {
  const { user, profile, isTeacher } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [refreshDocs, setRefreshDocs] = useState(0);
  const [refreshHistory, setRefreshHistory] = useState(0);
  const [tab, setTab] = useState<Tab>('history');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ index: number; id: number } | null>(null);
  const [prefill, setPrefill] = useState<{ text: string; id: number } | null>(null);

  const firstName = (profile?.full_name || user?.email || '').split(/[\s@]/)[0];

  const handleUserMessage = (text: string) => {
    setFocus(null);
    setMessages((prev) => [...prev, { type: 'user', content: text }]);
    setIsTyping(true);
  };

  const handleResponse = (text: string, convId?: string) => {
    setIsTyping(false);
    if (convId) setConversationId(convId);
    setMessages((prev) => [...prev, { type: 'assistant', content: text }]);
    setRefreshHistory((n) => n + 1);
  };

  const handleFailure = (text: string) => {
    setIsTyping(false);
    setMessages((prev) => [...prev, { type: 'assistant', content: text }]);
  };

  const newChat = () => {
    setMessages([]);
    setConversationId(null);
    setFocus(null);
    setDrawerOpen(false);
  };

  const openConversation = (id: string, items: HistoryItem[], index?: number) => {
    setMessages(
      items.flatMap((i) => [
        { type: 'user' as const, content: i.command },
        { type: 'assistant' as const, content: i.response },
      ])
    );
    setConversationId(id);
    setFocus(index !== undefined ? { index: index * 2, id: Date.now() } : null);
    setDrawerOpen(false);
  };

  const tabs: { id: Tab; label: string; icon: typeof ClockIcon }[] = [
    { id: 'history', label: 'Histórico', icon: ClockIcon },
    ...(isTeacher ? [{ id: 'materials' as Tab, label: 'Materiais', icon: FolderOpenIcon }] : []),
  ];

  const sidePanel = (
    <div className="flex min-h-0 flex-1 flex-col">
      <button onClick={newChat} className="btn-secondary mb-4 w-full shrink-0 !justify-start">
        Nova conversa
      </button>

      {tabs.length > 1 && (
        <div className="mb-3 flex shrink-0 gap-1 border-b border-line">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm transition ${
                tab === id ? 'border-fg text-fg' : 'border-transparent text-muted hover:text-fg'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto">
        {tab === 'history' && (
          <HistoryPanel
            activeConversationId={conversationId}
            onOpen={openConversation}
            onRemoved={(id) => id === conversationId && newChat()}
            refreshTrigger={refreshHistory}
          />
        )}
        {tab === 'materials' && isTeacher && (
          <div className="space-y-6">
            <DocumentUpload onUploadSuccess={() => setRefreshDocs((n) => n + 1)} />
            <div>
              <h3 className="eyebrow mb-2 !font-sans">Os meus documentos</h3>
              <DocumentList refreshTrigger={refreshDocs} />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 gap-0 px-0 lg:px-6">
      <aside className="hidden min-h-0 w-72 shrink-0 flex-col overflow-hidden border-r border-line py-5 pr-5 lg:flex">{sidePanel}</aside>

      <section className="flex min-h-0 min-w-0 flex-1 flex-col px-4 sm:px-6">
        <div className="flex shrink-0 items-center justify-between py-3 lg:hidden">
          <button onClick={() => setDrawerOpen(true)} className="btn-ghost !px-3 !py-2" aria-label="Abrir menu">
            <Bars3BottomLeftIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1">
          <ChatInterface
            messages={messages}
            isTyping={isTyping}
            firstName={firstName}
            onPick={(text) => setPrefill({ text, id: Date.now() })}
            focus={focus}
          />
        </div>

        <div className="mx-auto w-full max-w-3xl shrink-0 pb-4 pt-2">
          <CommandInput
            history={messages}
            onUserMessage={handleUserMessage}
            onResponse={handleResponse}
            onFailure={handleFailure}
            prefill={prefill}
            conversationId={conversationId}
          />
        </div>
      </section>

      {drawerOpen && (
        <div className="animate-fade-in fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={() => setDrawerOpen(false)}>
          <div
            className="animate-slide-up h-full w-80 max-w-[85%] bg-bg p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex justify-end">
              <button onClick={() => setDrawerOpen(false)} className="btn-ghost !p-2" aria-label="Fechar">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="flex h-[calc(100%-3rem)] flex-col">{sidePanel}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
