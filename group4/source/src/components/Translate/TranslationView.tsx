import React, { useState } from 'react';
import {
  ArrowLeftRight,
  BookmarkPlus,
  CheckCheck,
  Mic,
  MicOff,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MEDICAL_GLOSSARY, translateLocallyWithGlossary } from '../../utils/i18n';
import { ApiStatusBanner, BiText } from '../Common/BilingualLabel';

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

export const TranslationView: React.FC = () => {
  const {
    selectedPatient,
    translations,
    savedPhrases,
    addTranslation,
    confirmTranslation,
    addSavedPhrase,
    removeSavedPhrase,
    settings,
    isAiApiConfigured,
  } = useApp();

  const [direction, setDirection] = useState<'ko-vi' | 'vi-ko'>('ko-vi');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isImportant, setIsImportant] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [newPhraseKo, setNewPhraseKo] = useState('');
  const [newPhraseVi, setNewPhraseVi] = useState('');

  const handleTranslate = async (inputOverride?: string) => {
    const text = (inputOverride ?? sourceText).trim();
    if (!text) return;
    setIsTranslating(true);

    let resultText = '';
    let usedMock = true;

    // Gemini API 키가 설정된 경우 실제 번역 호출 시도
    if (isAiApiConfigured && settings.geminiApiKey) {
      try {
        const targetLang = direction === 'ko-vi' ? '베트남어(Tiếng Việt)' : '한국어';
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
            settings.geminiApiKey.trim()
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `의료 통역사로서 다음 문장을 정확하고 정중한 ${targetLang}로만 번역하세요:\n${text}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const apiOut = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (apiOut) {
            resultText = apiOut.trim();
            usedMock = false;
          }
        }
      } catch {
        // Fallback to local dictionary
      }
    }

    if (!resultText) {
      const local = translateLocallyWithGlossary(text, direction, savedPhrases);
      resultText = local.translatedText;
      usedMock = !local.exactPhraseMatch;
    }

    setTranslatedText(resultText);
    addTranslation({
      id: `tr-${Date.now()}`,
      patientId: selectedPatient?.id,
      direction,
      sourceText: text,
      translatedText: resultText,
      category: 'medical',
      isImportantExplanation: isImportant,
      patientConfirmed: false,
      staffConfirmed: false,
      isMockTranslation: usedMock,
      createdAt: new Date().toISOString(),
    });
    setIsTranslating(false);
  };

  const handleVoiceInput = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: SpeechRecognitionEventLike) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: SpeechRecognitionEventLike) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechNotice('현재 브라우저에서 Web Speech 음성 인식을 지원하지 않습니다. Chrome/Edge에서 이용해 주세요.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = direction === 'ko-vi' ? 'ko-KR' : 'vi-VN';
    recognition.interimResults = false;
    setIsListening(true);
    setSpeechNotice(null);

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      setSourceText(transcript);
      void handleTranslate(transcript);
    };
    recognition.onerror = () => {
      setIsListening(false);
      setSpeechNotice('마이크 권한을 확인하거나 다시 시도해 주세요.');
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.start();
  };

  const handleSpeak = (text: string, lang: 'ko-KR' | 'vi-VN') => {
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechNotice('현재 브라우저에서 음성 출력(TTS)을 지원하지 않습니다.');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  const handleAddPhrase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhraseKo.trim() || !newPhraseVi.trim()) return;
    addSavedPhrase({
      id: `phrase-${Date.now()}`,
      category: 'symptom',
      ko: newPhraseKo.trim(),
      vi: newPhraseVi.trim(),
      isCustom: true,
    });
    setNewPhraseKo('');
    setNewPhraseVi('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">
          <BiText ko="한국어 ↔ 베트남어 의료 번역 시스템" vi="Hệ thống Phiên dịch Y tế Hàn ↔ Việt" />
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          음성 입·출력, 의료 전문용어 사전, 자주 쓰는 문장 저장 및 중요 설명 환자·의료진 양방향 확인을 지원합니다.
        </p>
      </div>

      {!isAiApiConfigured && (
        <ApiStatusBanner
          mode="demo"
          title="내장 의료용어 사전 & 예시 번역 모드"
          description="외부 번역 API 키가 설정되지 않아 내장 한·베 의료 문장 및 전문용어 치환 방식으로 동작합니다. 설정에서 Gemini API 키 입력 시 전체 문장 실시간 번역이 활성화됩니다."
        />
      )}

      {/* Main Translator Box */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-navy-700 px-3 py-1.5 text-xs font-bold text-white">
              {direction === 'ko-vi' ? '한국어 (KO)' : '베트남어 (VI)'}
            </span>
            <button
              type="button"
              onClick={() => setDirection((d) => (d === 'ko-vi' ? 'vi-ko' : 'ko-vi'))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>방향 전환</span>
            </button>
            <span className="rounded-xl bg-mint-600 px-3 py-1.5 text-xs font-bold text-white">
              {direction === 'ko-vi' ? '베트남어 (VI)' : '한국어 (KO)'}
            </span>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900">
            <input
              type="checkbox"
              checked={isImportant}
              onChange={(e) => setIsImportant(e.target.checked)}
              className="h-4 w-4 accent-amber-600"
            />
            <span>중요 의료 설명 (환자·의료진 확인 필수)</span>
          </label>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Source */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
            <textarea
              rows={4}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder={
                direction === 'ko-vi'
                  ? '의료진 또는 환자의 한국어 문장을 입력하거나 음성으로 말하세요...'
                  : 'Nhập câu tiếng Việt hoặc nhấn nút micro để nói...'
              }
              className="w-full resize-none bg-transparent text-sm text-navy-900 focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    isListening
                      ? 'bg-rose-600 text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  <span>{isListening ? '음성 듣는 중...' : '음성 입력'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSpeak(sourceText, direction === 'ko-vi' ? 'ko-KR' : 'vi-VN')}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>원문 듣기</span>
                </button>
              </div>
              <button
                type="button"
                disabled={isTranslating}
                onClick={() => void handleTranslate()}
                className="rounded-xl bg-navy-700 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-60"
              >
                {isTranslating ? '번역 중...' : '번역하기'}
              </button>
            </div>
          </div>

          {/* Target */}
          <div className="flex flex-col justify-between rounded-2xl border border-mint-200 bg-mint-50/40 p-4">
            <div className="min-h-[96px] whitespace-pre-wrap text-sm font-medium text-navy-900">
              {translatedText || '번역 결과가 여기에 표시됩니다. (Kết quả dịch sẽ hiển thị tại đây.)'}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-mint-200 pt-3">
              <span className="text-[11px] text-slate-500">음성 출력 지원 (Web Speech TTS)</span>
              <button
                type="button"
                onClick={() => handleSpeak(translatedText, direction === 'ko-vi' ? 'vi-VN' : 'ko-KR')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-mint-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-mint-700"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>번역 음성 출력</span>
              </button>
            </div>
          </div>
        </div>

        {speechNotice && <p className="mt-2 text-xs text-rose-600">{speechNotice}</p>}
      </div>

      {/* Saved Phrases & Medical Glossary */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Frequent Medical Phrases */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-navy-900">
            자주 사용하는 의료 문장 ({savedPhrases.length})
          </h2>
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {savedPhrases.map((phrase) => (
              <div
                key={phrase.id}
                className="flex items-start justify-between gap-2 rounded-2xl border border-slate-200 p-3 hover:bg-slate-50"
              >
                <button
                  type="button"
                  onClick={() => {
                    const text = direction === 'ko-vi' ? phrase.ko : phrase.vi;
                    setSourceText(text);
                    void handleTranslate(text);
                  }}
                  className="text-left"
                >
                  <div className="text-xs font-bold text-navy-900">{phrase.ko}</div>
                  <div className="mt-0.5 text-xs text-mint-700">{phrase.vi}</div>
                </button>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => handleSpeak(phrase.vi, 'vi-VN')}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-mint-50 hover:text-mint-700"
                    title="베트남어 듣기"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                  {phrase.isCustom && (
                    <button
                      type="button"
                      onClick={() => removeSavedPhrase(phrase.id)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                      title="삭제"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddPhrase} className="mt-4 space-y-2 border-t border-slate-100 pt-4">
            <div className="text-xs font-bold text-slate-700">새 의료 문장 저장</div>
            <input
              type="text"
              value={newPhraseKo}
              onChange={(e) => setNewPhraseKo(e.target.value)}
              placeholder="한국어 문장"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={newPhraseVi}
                onChange={(e) => setNewPhraseVi(e.target.value)}
                placeholder="베트남어 문장"
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-navy-700 px-3 py-2 text-xs font-semibold text-white"
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                <span>저장</span>
              </button>
            </div>
          </form>
        </div>

        {/* Medical Terminology Reference */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-navy-900">
            핵심 한·베 의료 전문용어 사전 ({MEDICAL_GLOSSARY.length}어)
          </h2>
          <div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {MEDICAL_GLOSSARY.map((term) => (
              <button
                key={term.ko}
                type="button"
                onClick={() => {
                  const text = direction === 'ko-vi' ? term.ko : term.vi;
                  setSourceText((prev) => (prev ? `${prev} ${text}` : text));
                }}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left text-xs hover:border-mint-400 hover:bg-mint-50/30"
              >
                <div>
                  <span className="font-bold text-navy-900">{term.ko}</span>
                  <span className="block text-[11px] text-mint-700">{term.vi}</span>
                </div>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                  {term.category}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Translation Log & Mutual Confirmation */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="mb-3 text-base font-bold text-navy-900">
          번역 기록 및 중요 설명 양방향 확인 ({translations.length}건)
        </h2>
        <div className="space-y-3">
          {translations.map((entry) => (
            <div key={entry.id} className="rounded-2xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-navy-50 px-2 py-0.5 font-bold text-navy-700">
                    {entry.direction === 'ko-vi' ? '한 → 베' : '베 → 한'}
                  </span>
                  {entry.isImportantExplanation && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                      중요 의료 설명
                    </span>
                  )}
                </div>
                <span className="text-slate-400">{new Date(entry.createdAt).toLocaleString('ko-KR')}</span>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-800">{entry.sourceText}</div>
                <div className="rounded-xl bg-mint-50 p-2.5 text-xs font-medium text-navy-900">
                  {entry.translatedText}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className={entry.staffConfirmed ? 'font-bold text-emerald-700' : 'text-slate-400'}>
                    의료진 확인 {entry.staffConfirmed ? '✓' : '대기'}
                  </span>
                  <span>·</span>
                  <span className={entry.patientConfirmed ? 'font-bold text-emerald-700' : 'text-slate-400'}>
                    환자 이해 확인 {entry.patientConfirmed ? '✓' : '대기'}
                  </span>
                </div>
                <div className="flex gap-2">
                  {!entry.staffConfirmed && (
                    <button
                      type="button"
                      onClick={() => confirmTranslation(entry.id, 'staff')}
                      className="inline-flex items-center gap-1 rounded-xl border border-navy-200 bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-800"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      <span>의료진 확인</span>
                    </button>
                  )}
                  {!entry.patientConfirmed && (
                    <button
                      type="button"
                      onClick={() => confirmTranslation(entry.id, 'patient')}
                      className="inline-flex items-center gap-1 rounded-xl bg-mint-600 px-3 py-1 text-xs font-semibold text-white"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      <span>환자 확인 (Đã hiểu)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
