import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  FileText,
  Mic,
  Paperclip,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  AiActionLink,
  ChatMessage,
  ChildProfile,
  LanguageCode,
  ProviderCategory,
} from '../types';
import { getTranslation, LANGUAGES } from '../i18n/translations';
import { SAMPLE_EHCP_TEXT } from '../data/content';
import { detectCrisisMessage } from '../utils/senbridgeLogic';
import { analyzeDocumentAi, sendAiChat, simplifyTextAi } from '../services/aiClient';
import { BackHeader, Button, Card } from '../components/ui';

interface AskAiScreenProps {
  lang: LanguageCode;
  profile: ChildProfile;
  easyRead: boolean;
  onTriggerSos: () => void;
  onActionLink: (link: AiActionLink) => void;
  onBackHome: () => void;
}

export function AskAiScreen({
  lang,
  profile,
  easyRead,
  onTriggerSos,
  onActionLink,
  onBackHome,
}: AskAiScreenProps) {
  const t = getTranslation(lang);
  const langOption = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [expandedMore, setExpandedMore] = useState<Record<string, boolean>>({});
  const [simplifyingId, setSimplifyingId] = useState<string | null>(null);

  const childContext = `${profile.nickname}, age ${profile.age}, needs: ${profile.needs.join(', ')}, borough: ${profile.borough}`;

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langOption.speechLang;
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (rawPrompt?: string) => {
    const text = (rawPrompt ?? input).trim();
    if (!text || loading) return;

    setInput('');
    setSpeechNotice(null);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };
    setMessages((prev) => [...prev, userMsg]);

    if (detectCrisisMessage(text)) {
      onTriggerSos();
    }

    setLoading(true);
    try {
      const reply = await sendAiChat({
        message: text,
        languageName: langOption.englishName,
        childContext,
        easyRead,
      });

      if (reply.crisisDetected) {
        onTriggerSos();
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        bullets: reply.bullets.slice(0, 5),
        tellMeMore: reply.tellMeMore,
        actionLinks: reply.actionLinks?.slice(0, 2),
        isDemo: reply.isDemo,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          error: t.errorGeneric,
          retryPrompt: text,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeSampleEhcp = async () => {
    if (loading) return;
    const userMsg: ChatMessage = {
      id: `u-ehcp-${Date.now()}`,
      role: 'user',
      text: t.trySampleEhcp,
      fileName: 'Leo_Draft_EHCP_TowerHamlets.pdf',
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    try {
      const { analysis, isDemo } = await analyzeDocumentAi({
        text: SAMPLE_EHCP_TEXT,
        languageName: langOption.englishName,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-ehcp-${Date.now()}`,
          role: 'assistant',
          ehcpAnalysis: analysis,
          actionLinks: [
            { label: t.categories.tutors, target: 'find', category: 'tutors' as ProviderCategory },
            { label: t.linkNewsRights, target: 'news' },
          ],
          isDemo,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-doc-${Date.now()}`,
          role: 'assistant',
          error: t.errorGeneric,
          retryPrompt: '__SAMPLE_EHCP__',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const userMsg: ChatMessage = {
      id: `u-file-${Date.now()}`,
      role: 'user',
      text: `${t.uploadDoc}: ${file.name}`,
      fileName: file.name,
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const dataUrl = String(reader.result || '');
          const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
          const { analysis, isDemo } = await analyzeDocumentAi({
            fileBase64: base64,
            mimeType: file.type || 'application/pdf',
            languageName: langOption.englishName,
          });
          setMessages((prev) => [
            ...prev,
            {
              id: `a-file-${Date.now()}`,
              role: 'assistant',
              ehcpAnalysis: analysis,
              actionLinks: [
                { label: t.tileBookHelp, target: 'book' },
                { label: t.linkNewsRights, target: 'news' },
              ],
              isDemo,
            },
          ]);
        } catch {
          setMessages((prev) => [
            ...prev,
            {
              id: `err-file-${Date.now()}`,
              role: 'assistant',
              error: t.errorGeneric,
              retryPrompt: '__SAMPLE_EHCP__',
            },
          ]);
        } finally {
          setLoading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setLoading(false);
    }
  };

  const handleSpeakInput = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechNotice('Voice input needs a browser with microphone support. You can type below.');
      return;
    }
    setSpeechNotice(null);
    const recognition = new SpeechRec();
    recognition.lang = langOption.speechLang;
    recognition.interimResults = false;
    setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const handleSimpler = async (msg: ChatMessage) => {
    if (!msg.bullets || simplifyingId) return;
    setSimplifyingId(msg.id);
    try {
      const { simplifiedBullets } = await simplifyTextAi({
        text: msg.bullets.join('\n'),
        languageName: langOption.englishName,
      });
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, simplifiedBullets } : m))
      );
    } catch {
      // keep existing bullets cleanly
    } finally {
      setSimplifyingId(null);
    }
  };

  return (
    <div className="px-5 pt-4 pb-5 flex flex-col gap-3.5 min-h-[calc(100vh-150px)]">
      <BackHeader title={t.tabAskAi} onBack={onBackHome} backLabel={t.back} />

      {/* Start State */}
      {messages.length === 0 && (
        <div className="flex flex-col gap-4 -mt-1">
          <Card className="flex flex-col items-center text-center gap-3 py-6">
            <div className="w-16 h-16 rounded-full bg-[#F4C95D]/35 flex items-center justify-center text-3xl">
              💛
            </div>
            <h2 className="text-[21px] font-extrabold text-[#1F2937]">{t.askAiGreeting}</h2>
            <div className="w-full flex flex-col gap-2.5 mt-1">
              {[t.chipExplainEhcp, t.chipFunding, t.chipRights].map((chipText) => (
                <button
                  key={chipText}
                  type="button"
                  onClick={() => handleSend(chipText)}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-[16px] bg-[#FAF8F3] border border-[#E5E0D5] text-[15px] font-bold text-[#1F2937] hover:border-[#2A9D8F] text-left flex items-center justify-between cursor-pointer"
                >
                  <span>{chipText}</span>
                  <Sparkles className="w-4 h-4 text-[#2A9D8F] shrink-0" />
                </button>
              ))}
            </div>
          </Card>

          <Button variant="secondary" onClick={handleAnalyzeSampleEhcp}>
            <FileText className="w-5 h-5" />
            <span>{t.trySampleEhcp}</span>
          </Button>
        </div>
      )}

      {/* Conversation Thread */}
      {messages.length > 0 && (
        <div className="flex-1 flex flex-col gap-3.5">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] bg-[#2A9D8F] text-white rounded-[20px] rounded-br-md px-4 py-3 text-[16px] font-semibold shadow-sm">
                    {msg.fileName && (
                      <div className="text-[13px] opacity-90 flex items-center gap-1.5 mb-1">
                        <FileText className="w-4 h-4" />
                        <span className="truncate">{msg.fileName}</span>
                      </div>
                    )}
                    <div>{msg.text}</div>
                  </div>
                </div>
              );
            }

            if (msg.error) {
              return (
                <Card key={msg.id} className="bg-[#FFF6F6] border border-[#E63946]/30 flex flex-col gap-3">
                  <p className="text-[15px] font-bold text-[#1F2937]">{msg.error}</p>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      msg.retryPrompt === '__SAMPLE_EHCP__'
                        ? handleAnalyzeSampleEhcp()
                        : handleSend(msg.retryPrompt)
                    }
                  >
                    {t.tryAgain}
                  </Button>
                </Card>
              );
            }

            // 4-Card EHCP Document Summary
            if (msg.ehcpAnalysis) {
              const a = msg.ehcpAnalysis;
              const speechSummary = [
                `${t.ehcpNeeds}: ${a.needs.join('. ')}`,
                `${t.ehcpSupport}: ${a.support.join('. ')}`,
                `${t.ehcpDates}: ${a.keyDates.join('. ')}`,
                `${t.ehcpNextSteps}: ${a.nextSteps.join('. ')}`,
              ].join(' ');

              return (
                <div key={msg.id} className="flex flex-col gap-2.5">
                  <div className="grid grid-cols-1 gap-2.5">
                    {[
                      { title: t.ehcpNeeds, icon: '🧩', items: a.needs },
                      { title: t.ehcpSupport, icon: '🤝', items: a.support },
                      { title: t.ehcpDates, icon: '📅', items: a.keyDates },
                      { title: t.ehcpNextSteps, icon: '✅', items: a.nextSteps },
                    ].map((card) => (
                      <Card key={card.title} className="p-4">
                        <div className="text-[16px] font-extrabold text-[#1E776C] mb-1.5 flex items-center gap-1.5">
                          <span aria-hidden="true">{card.icon}</span>
                          <span>{card.title}</span>
                        </div>
                        <ul className="space-y-1 text-[15px] text-[#1F2937] list-disc pl-5">
                          {card.items.map((pt, i) => (
                            <li key={i}>{pt}</li>
                          ))}
                        </ul>
                      </Card>
                    ))}
                  </div>

                  {a.unclearWarning && (
                    <Card className="p-4 bg-[#FFF9E6] border border-[#F4C95D]">
                      <div className="flex items-center gap-2 text-[16px] font-extrabold text-[#1F2937] mb-1">
                        <AlertTriangle className="w-5 h-5 text-[#B47B00] shrink-0" />
                        <span>{t.ehcpUnclear}</span>
                      </div>
                      <p className="text-[15px] text-[#1F2937] leading-snug">
                        {a.unclearWarning}
                      </p>
                    </Card>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => speakText(speechSummary)}
                      className="min-h-[44px] px-3.5 rounded-[14px] bg-white border border-[#E5E0D5] text-[14px] font-bold text-[#1F2937] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 text-[#1E776C]" />
                      <span>{t.readAloud}</span>
                    </button>
                    {msg.actionLinks?.map((link, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onActionLink(link)}
                        className="min-h-[44px] px-3.5 rounded-[14px] bg-[#2A9D8F]/12 text-[14px] font-bold text-[#1E776C] cursor-pointer"
                      >
                        {link.label} →
                      </button>
                    ))}
                  </div>
                </div>
              );
            }

            // Standard Bullet Reply
            const shownBullets = msg.simplifiedBullets ?? msg.bullets ?? [];
            const isExpanded = Boolean(expandedMore[msg.id]);

            return (
              <Card key={msg.id} className="p-4 flex flex-col gap-3">
                <ul className="space-y-2 text-[16px] text-[#1F2937] list-disc pl-5 leading-snug">
                  {shownBullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>

                {msg.tellMeMore && (
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMore((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))
                      }
                      aria-expanded={isExpanded}
                      className="text-[14px] font-extrabold text-[#1E776C] underline min-h-[44px] inline-flex items-center cursor-pointer"
                    >
                      {isExpanded ? t.seeLess : t.tellMeMore}
                    </button>
                    {isExpanded && (
                      <p className="mt-1 text-[15px] text-[#4B5563] leading-relaxed">
                        {msg.tellMeMore}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1 border-t border-[#F1EDE3]">
                  <button
                    type="button"
                    onClick={() => speakText(shownBullets.join('. '))}
                    className="min-h-[44px] px-3 rounded-[12px] bg-[#FAF8F3] text-[14px] font-bold text-[#1F2937] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-[#1E776C]" />
                    <span>{t.readAloud}</span>
                  </button>

                  {!msg.simplifiedBullets && (
                    <button
                      type="button"
                      onClick={() => handleSimpler(msg)}
                      disabled={simplifyingId === msg.id}
                      className="min-h-[44px] px-3 rounded-[12px] bg-[#FAF8F3] text-[14px] font-bold text-[#1F2937] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-[#2A9D8F]" />
                      <span>{simplifyingId === msg.id ? t.thinking : t.simpler}</span>
                    </button>
                  )}

                  {msg.actionLinks?.map((link, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onActionLink(link)}
                      className="min-h-[44px] px-3.5 rounded-[12px] bg-[#2A9D8F]/12 text-[14px] font-bold text-[#1E776C] cursor-pointer"
                    >
                      {link.label} →
                    </button>
                  ))}
                </div>
              </Card>
            );
          })}

          {loading && (
            <Card className="p-4 text-[16px] font-bold text-[#1E776C] flex items-center gap-2">
              <span>{t.thinking}</span>
            </Card>
          )}
        </div>
      )}

      {/* Fixed Input Dock */}
      <div className="mt-auto pt-2 flex flex-col gap-2">
        {speechNotice && (
          <p className="text-[13px] text-[#6B7280] px-1">{speechNotice}</p>
        )}

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,image/*,.txt"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-3.5 rounded-[14px] bg-white border border-[#E5E0D5] text-[14px] font-bold text-[#1F2937] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Paperclip className="w-4 h-4 text-[#1E776C]" />
            <span>{t.uploadDoc}</span>
          </button>

          <button
            type="button"
            onClick={handleSpeakInput}
            className={`min-h-[44px] px-3.5 rounded-[14px] border text-[14px] font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              listening
                ? 'bg-[#F4C95D]/35 border-[#F4C95D] text-[#1F2937]'
                : 'bg-white border-[#E5E0D5] text-[#1F2937]'
            }`}
          >
            <Mic className="w-4 h-4 text-[#1E776C]" />
            <span>{listening ? t.listening : t.speak}</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleAnalyzeSampleEhcp}
              className="min-h-[44px] px-3 rounded-[14px] bg-white border border-[#E5E0D5] text-[13px] font-bold text-[#1E776C] cursor-pointer ml-auto"
            >
              📄 Sample EHCP
            </button>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.askPlaceholder}
            aria-label={t.askPlaceholder}
            className="flex-1 h-[52px] px-4 rounded-[18px] bg-white border border-[#E5E0D5] text-[16px] text-[#1F2937]"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            aria-label={t.send}
            className="w-[52px] h-[52px] rounded-[18px] bg-[#2A9D8F] text-white flex items-center justify-center disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>

        <p className="text-[12px] text-center text-[#6B7280]">{t.generalInfoNote}</p>
      </div>
    </div>
  );
}
