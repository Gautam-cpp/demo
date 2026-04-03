import { useState, useCallback, useMemo } from 'react';
import { parseChat, groupByDate } from '../utils/chatParser';

export default function useChatParser() {
  const [rawResult, setRawResult] = useState(null);
  const [pov, setPov] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [parsed, setParsed] = useState(false);

  const parse = useCallback((rawText) => {
    setLoading(true);
    setError(null);

    try {
      const result = parseChat(rawText);
      setRawResult(result);
      setParsed(true);
      // Auto-detect POV as the sender with the most messages (isMine flag from parser)
      const topSender = result.messages.find(m => m.isMine)?.sender;
      if (topSender) {
        setPov(topSender);
      }
    } catch (err) {
      setError(err.message || 'Failed to parse chat file');
      setParsed(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const changePov = useCallback((sender) => {
    setPov(sender);
  }, []);

  const reset = useCallback(() => {
    setRawResult(null);
    setPov('');
    setLoading(false);
    setError(null);
    setParsed(false);
  }, []);

  // Re-derive messages and groups whenever POV changes (no re-parse needed)
  const { messages, groups, systemMessages } = useMemo(() => {
    if (!rawResult) {
      return { messages: [], groups: [], systemMessages: [] };
    }

    // Deep clone to avoid mutating raw data across POV changes
    const msgs = rawResult.messages.map((m) => ({
      ...m,
      isMine: m.sender === pov,
    }));

    const grouped = groupByDate(msgs, rawResult.dates);

    return {
      messages: msgs,
      groups: grouped,
      systemMessages: rawResult.systemMessages,
    };
  }, [rawResult, pov]);

  const stats = useMemo(() => {
    if (!rawResult) {
      return { total: 0, senders: [], firstMessage: null, lastMessage: null };
    }
    return {
      total: rawResult.messages.length,
      senders: rawResult.senders,
      firstMessage: rawResult.messages[0] || null,
      lastMessage: rawResult.messages[rawResult.messages.length - 1] || null,
    };
  }, [rawResult]);

  return {
    messages,
    groups,
    systemMessages,
    rawMessages: rawResult?.messages || [],
    stats,
    pov,
    loading,
    error,
    parsed,
    senders: rawResult?.senders || [],
    parse,
    changePov,
    reset,
  };
}
