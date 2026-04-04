import { useCallback, useRef, useState } from 'react';

const ACCEPTED_TYPE = '.txt';
const MAX_SIZE_MB = 50;

function FileUploader({ onFileLoad }) {
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const validateFile = useCallback((file) => {
    if (!file.name.endsWith(ACCEPTED_TYPE)) {
      setError(`Only ${ACCEPTED_TYPE} WhatsApp export files accepted`);
      return false;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File too large (max ${MAX_SIZE_MB}MB)`);
      return false;
    }
    setError(null);
    return true;
  }, []);

  const handleFile = useCallback((file) => {
    if (!validateFile(file)) return;

    setProgress(0);
    const reader = new FileReader();

    reader.onprogress = (e) => {
      if (e.lengthComputable) {
        setProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    reader.onload = (e) => {
      setProgress(100);
      setTimeout(() => {
        onFileLoad(e.target.result, file.name);
        setProgress(null);
      }, 400);
    };

    reader.onerror = () => {
      setError('Failed to read file');
      setProgress(null);
    };

    reader.readAsText(file);
  }, [onFileLoad, validateFile]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
  }, []);

  const handleInputChange = useCallback((e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div className="w-full max-w-xl mx-auto">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
        className={`
          relative cursor-pointer rounded-2xl border-2 border-dashed
          transition-all duration-300 ease-out
          btn-skeuomorphic
          ${dragging
            ? 'border-whatsapp-green bg-whatsapp-green/10 scale-[1.02]'
            : 'border-whatsapp-input hover:border-whatsapp-teal/60 hover:bg-white/[0.02]'}
          ${progress !== null ? 'pointer-events-none' : ''}
          p-10
          flex flex-col items-center gap-4
        `}
      >
        {/* Upload icon */}
        <div className={`
          w-14 h-14 rounded-full flex items-center justify-center
          transition-all duration-300
          ${dragging
            ? 'bg-whatsapp-green/20 text-whatsapp-green'
            : 'bg-white/5 text-whatsapp-text-secondary'}
        `}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>

        <div className="text-center">
          <p className="font-body text-sm text-whatsapp-text secondary leading-relaxed">
            {dragging ? (
              <span className="text-whatsapp-green font-medium">Drop your chat file here</span>
            ) : (
              <>
                <span className="text-whatsapp-text font-medium">Drop your chat file here, or </span>
                <span className="text-whatsapp-green underline underline-offset-2 decoration-whatsapp-green/30 hover:decoration-whatsapp-green">browse</span>
              </>
            )}
          </p>
          <p className="text-xs text-whatsapp-text-secondary mt-1">.txt WhatsApp export only</p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPE}
          onChange={handleInputChange}
          className="hidden"
        />

        {/* Progress bar */}
        {progress !== null && (
          <div className="w-full max-w-xs">
            <div className="w-full h-1 rounded-full bg-whatsapp-input overflow-hidden">
              <div
                className="h-full rounded-full bg-whatsapp-green transition-all duration-200 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-whatsapp-text-secondary mt-2 text-center">{progress}%</p>
          </div>
        )}

        {/* Success state */}
        {progress === null && onFileLoad && (
          <div className="w-full max-w-xs">
            <div className="w-full h-1 rounded-full bg-whatsapp-input overflow-hidden animate-shimmer" />
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 animate-fade-up">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 text-red-400">
            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
            <line x1="8" y1="5" x2="8" y2="8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="8" cy="11" r="0.75" fill="currentColor"/>
          </svg>
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}
    </div>
  );
}

export default FileUploader;
