import { useState } from 'react';
import useChatParser from './hooks/useChatParser';
import FileUploader from './FileUploader';
import ChatView from './components/ChatView';
export default function App() {
  const { groups, systemMessages, stats, pov, parse, changePov, reset, parsed } = useChatParser();
  const [fileName, setFileName] = useState(null);

  const handleFileLoad = (rawText, name) => {
    parse(rawText);
    setFileName(name);
  };

  const handleBack = () => {
    reset();
    setFileName(null);
  };

  if (parsed && groups.length > 0) {
    return (
      <ChatView
        groups={groups}
        systemMessages={systemMessages}
        stats={stats}
        pov={pov}
        onBack={handleBack}
        onPovChange={changePov}
      />
    );
  }

  return (
    <div className="h-screen flex flex-col bg-whatsapp-bg font-body text-whatsapp-text">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-xl animate-fade-up">
          {/* Header */}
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
              Upload an exported WhatsApp chat file (.txt) to view it in a clean, familiar interface
            </p>
          </div>

          {/* Upload area */}
          <FileUploader onFileLoad={handleFileLoad} />

          {/* Footer hint */}
          {!fileName && (
            <div className="mt-8 text-center animate-fade-up">
              <p className="text-xs text-whatsapp-text-secondary">
                How to export: Open WhatsApp chat &rarr; More options &rarr; Export chat &rarr; Without media
              </p>
            </div>
          )}

          {/* File info */}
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
