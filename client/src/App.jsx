import { useState } from 'react';
import useChatParser from './hooks/useChatParser';
import useChatAnalytics from './hooks/useChatAnalytics';
import FileUploader from './FileUploader';
import ChatView from './components/ChatView';
import Dashboard from './components/Dashboard';
import RAGPlayground from './components/RAGPlayground';
import { uploadFile } from './services/api';

export default function App() {
  const { groups, systemMessages, stats, pov, parse, changePov, reset, parsed, rawMessages, senders } = useChatParser();
  const analytics = useChatAnalytics(rawMessages);
  const [fileName, setFileName] = useState(null);
  const [view, setView] = useState('upload');
  const [uploadStatus, setUploadStatus] = useState(null);

  const handleFileLoad = async (rawText, name) => {
    // Parse client-side
    parse(rawText);
    setFileName(name);
    setView('dashboard'); // Show dashboard by default after upload

    // Upload to backend for RAG (this may take a while for indexing)
    const blob = new Blob([rawText], { type: 'text/plain' });
    const fileObj = new File([blob], name, { type: 'text/plain' });
    try {
      const result = await uploadFile(fileObj);
      setUploadStatus({ success: true, message: result.message, done: true });
    } catch (err) {
      setUploadStatus({ success: false, message: err.message });
    }
  };

  const handleBack = () => {
    reset();
    setFileName(null);
    setUploadStatus(null);
    setView('upload');
  };

  if (view === 'rag') {
    return (
      <div className="flex flex-col h-screen bg-whatsapp-bg font-body text-whatsapp-text">
        <RAGPlayground onBack={() => setView('dashboard')} uploadStatus={uploadStatus} />
      </div>
    );
  }

  if (parsed && groups.length > 0) {
    // Dashboard view with toggle to chat
    if (view === 'dashboard') {
      return (
        <div className="flex flex-col h-screen bg-whatsapp-bg font-body text-whatsapp-text">
          {/* Top bar */}
          <div className="px-4 py-2.5 bg-whatsapp-panel/80 backdrop-blur-xl border-b border-white/[0.06] flex items-center gap-3 shrink-0">
            <button
              onClick={handleBack}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-whatsapp-text-secondary/80 hover:bg-white/[0.06] hover:text-whatsapp-text transition-all duration-200 shrink-0"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-whatsapp-teal/30 to-whatsapp-green/20 flex items-center justify-center shrink-0">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#25D366" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-.9 3.8 2.5 2.5 0 0 1-7.6 4.7 2 2 0 0 1-3.8-.9L3 21l1.9-5.7a2 2 0 0 1-4.7-2.3A2.5 2.5 0 0 1 4.5 5.2a2 2 0 0 1 3.8-.9h.5a2.5 2.5 0 0 1 8 8v.5z" />
                </svg>
              </div>
              <div className="min-w-0">
                <h2 className="text-[14px] font-semibold text-whatsapp-text leading-tight">WhatsApp Analytics</h2>
                {fileName && <p className="text-[10.5px] text-whatsapp-text-secondary truncate">{fileName}</p>}
              </div>
            </div>
            <span className="text-[11px] text-whatsapp-text-secondary/70 tabular-nums hidden sm:flex items-center gap-1 bg-white/[0.03] px-2 py-0.5 rounded-lg">
              <span className="w-1.5 h-1.5 rounded-full bg-whatsapp-green/60" />
              {(stats.total || 0).toLocaleString()} msgs
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setView('rag')}
                className="text-[12px] px-3 py-1.5 rounded-xl bg-whatsapp-teal/10 text-whatsapp-teal font-medium border border-whatsapp-teal/10 hover:bg-whatsapp-teal/20 hover:border-whatsapp-teal/20 transition-all duration-200 flex items-center gap-1.5"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><circle cx="12" cy="17" r="0.5" /></svg>
                RAG Playground
              </button>
              <button
                onClick={() => setView('chat')}
                className="text-[12px] px-3 py-1.5 rounded-xl bg-whatsapp-green/10 text-whatsapp-green font-medium border border-whatsapp-green/10 hover:bg-whatsapp-green/20 hover:border-whatsapp-green/20 transition-all duration-200 flex items-center gap-1.5"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                Chat
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0">
            <Dashboard
              stats={{ ...stats, ...analytics }}
              rawMessages={rawMessages}
            />
          </div>
        </div>
      );
    }

    // Chat view with toggle back to dashboard
    return (
      <div className="flex flex-col h-screen bg-whatsapp-bg font-body text-whatsapp-text">
        {/* Toggle bar */}
        <div className="px-4 py-2.5 bg-whatsapp-panel/80 backdrop-blur-xl border-b border-white/[0.06] flex items-center gap-3 shrink-0">
          <button
            onClick={handleBack}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-whatsapp-text-secondary/80 hover:bg-white/[0.06] hover:text-whatsapp-text transition-all duration-200 shrink-0"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-whatsapp-green/30 to-whatsapp-teal/20 flex items-center justify-center shrink-0">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <div>
              <h2 className="text-[14px] font-semibold text-whatsapp-text leading-tight">Chat View</h2>
              <p className="text-[10.5px] text-whatsapp-text-secondary/70">Browse conversations</p>
            </div>
          </div>
          <div className="flex-1" />
          <button
            onClick={() => setView('dashboard')}
            className="text-[12px] px-3 py-1.5 rounded-xl bg-whatsapp-green/10 text-whatsapp-green font-medium border border-whatsapp-green/10 hover:bg-whatsapp-green/20 hover:border-whatsapp-green/20 transition-all duration-200 flex items-center gap-1.5"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
            </svg>
            Dashboard
          </button>
        </div>

        <div className="flex-1 min-h-0">
          <ChatView
            groups={groups}
            systemMessages={systemMessages}
            stats={stats}
            pov={pov}
            onPovChange={changePov}
          />
        </div>
      </div>
    );
  }

  // Upload page
  return (
    <div className="h-screen flex flex-col bg-whatsapp-bg font-body text-whatsapp-text">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-xl animate-fade-up">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-whatsapp-dark/60 mb-5">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" stroke="#25D366" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h1 className="font-heading text-3xl md:text-4xl text-white mb-2">
              WhatsApp Chat Viewer
            </h1>
            <p className="text-sm text-whatsapp-text-secondary max-w-xs mx-auto">
              Upload an exported WhatsApp chat file (.txt) to view analytics and messages
            </p>
          </div>

          <FileUploader onFileLoad={handleFileLoad} />

          {!fileName && (
            <div className="mt-8 text-center animate-fade-up">
              <p className="text-xs text-whatsapp-text-secondary">
                How to export: Open WhatsApp chat &rarr; More options &rarr; Export chat &rarr; Without media
              </p>
            </div>
          )}

          {fileName && (
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-whatsapp-text-secondary animate-fade-up">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <span>{fileName}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
