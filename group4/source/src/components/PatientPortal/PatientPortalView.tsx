import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Camera,
  CheckCircle2,
  FileCheck,
  HandCoins,
  Languages,
  LogOut,
  Mic,
  PhoneCall,
  User,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { BodyView } from '../../types';
import { CARE_LEVEL_META, COUNSELING_AGENCIES, evaluatePainAndTriage, generateVisualMockSummary } from '../../utils/clinicalLogic';
import { ACCOMPANYING_SYMPTOMS, BODY_PARTS, PAIN_TYPES, translateLocallyWithGlossary } from '../../utils/i18n';
import { BrandLogo } from '../Common/BrandLogo';
import { BodyMapSvg } from '../Visual/BodyMapSvg';

type PatientTab = 'home' | 'info' | 'pain' | 'body' | 'photo' | 'translate' | 'financial' | 'guide';

export const PatientPortalView: React.FC = () => {
  const {
    patients,
    selectedPatient,
    setSelectedPatientId,
    painAssessments,
    addPainAssessment,
    addVisualObservation,
    savedPhrases,
    addTranslation,
    aiAnalyses,
    setAppMode,
  } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<PatientTab>('home');
  const [nrsScore, setNrsScore] = useState(5);
  const [selectedParts, setSelectedParts] = useState<string[]>(['lower_back']);
  const [painCause, setPainCause] = useState('');
  const [selectedPainTypes, setSelectedPainTypes] = useState<string[]>(['throbbing']);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [bodyView, setBodyView] = useState<BodyView>('front');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoConsent, setPhotoConsent] = useState(false);
  const [photoNotes, setPhotoNotes] = useState('');
  const [viInput, setViInput] = useState('');
  const [koOutput, setKoOutput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const showSuccess = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleSubmitPain = () => {
    if (!selectedPatient) return;
    const triage = evaluatePainAndTriage({
      nrsScore,
      redFlagSymptoms: [],
      accompanyingSymptoms: selectedSymptoms,
    });
    addPainAssessment({
      id: `pain-pat-${Date.now()}`,
      patientId: selectedPatient.id,
      nrsScore,
      bodyParts: selectedParts,
      onsetTime: '환자 직접 입력 (방금)',
      painCause: painCause.trim() || '환자 자가 보고',
      painTypes: selectedPainTypes,
      accompanyingSymptoms: selectedSymptoms,
      redFlagSymptoms: [],
      patientSummary: `${triage.summaryKo} / ${triage.summaryVi}`,
      recommendedLevel: triage.recommendedLevel,
      staffReviewRequired: true,
      staffConfirmed: false,
      staffEvaluationNote: '',
      createdAt: new Date().toISOString(),
    });
    showSuccess('통증 점수와 증상이 의료진에게 전달되었습니다! (Đã gửi thông tin cho bác sĩ!)');
    setTab('home');
  };

  const handleUploadPhoto = () => {
    if (!selectedPatient || !photoConsent) return;
    const partId = selectedParts[0] || 'right_hand';
    const partMeta = BODY_PARTS.find((b) => b.id === partId) || BODY_PARTS[0];
    addVisualObservation({
      id: `vis-pat-${Date.now()}`,
      patientId: selectedPatient.id,
      bodyView,
      bodyPartId: partMeta.id,
      bodyPartLabelKo: partMeta.ko,
      bodyPartLabelVi: partMeta.vi,
      observationTypes: ['wound'],
      observationNotes: photoNotes.trim() || '환자 직접 업로드 사진',
      photoDataUrl: photoDataUrl || undefined,
      photoConsent,
      photoConsentAt: new Date().toISOString(),
      aiVisualSummary: generateVisualMockSummary({
        bodyPartLabelKo: partMeta.ko,
        bodyPartLabelVi: partMeta.vi,
        observationTypes: ['wound'],
        observationNotes: photoNotes,
        hasPhoto: Boolean(photoDataUrl),
      }),
      isMockAi: true,
      observedAt: new Date().toISOString(),
    });
    setPhotoDataUrl('');
    setPhotoNotes('');
    showSuccess('환부 사진이 안전하게 저장되어 의료진에게 전송되었습니다!');
    setTab('home');
  };

  const handlePatientTranslate = (text?: string) => {
    const src = (text ?? viInput).trim();
    if (!src) return;
    const res = translateLocallyWithGlossary(src, 'vi-ko', savedPhrases);
    setKoOutput(res.translatedText);
    addTranslation({
      id: `tr-pat-${Date.now()}`,
      patientId: selectedPatient?.id,
      direction: 'vi-ko',
      sourceText: src,
      translatedText: res.translatedText,
      category: 'patient_chat',
      isImportantExplanation: false,
      patientConfirmed: true,
      staffConfirmed: false,
      isMockTranslation: !res.exactPhraseMatch,
      createdAt: new Date().toISOString(),
    });
  };

  const speak = (text: string, lang: 'ko-KR' | 'vi-VN') => {
    if (!text || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    window.speechSynthesis.speak(u);
  };

  const latestPain = selectedPatient
    ? painAssessments.find((p) => p.patientId === selectedPatient.id)
    : undefined;
  const latestAi = selectedPatient
    ? aiAnalyses.find((a) => a.patientId === selectedPatient.id)
    : undefined;

  return (
    <div className="min-h-screen bg-gradient-to-b from-navy-50 to-white">
      {/* Patient Top Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <BrandLogo size="sm" theme="light" />
          <div className="flex items-center gap-2">
            <select
              value={selectedPatient?.id || ''}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="rounded-xl border border-mint-300 bg-mint-50 px-3 py-1.5 text-xs font-bold text-navy-900"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.patientCode})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setAppMode('staff');
                navigate('/dashboard');
              }}
              className="rounded-xl border border-navy-200 bg-navy-50 px-3 py-1.5 text-xs font-bold text-navy-800 hover:bg-navy-100"
            >
              의료진 화면
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              title="로그인 화면"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6">
        {feedback && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-bold text-emerald-800 shadow-xs">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <span>{feedback}</span>
          </div>
        )}

        {tab !== 'home' && (
          <button
            type="button"
            onClick={() => setTab('home')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-navy-800 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>환자 홈으로 돌아가기 / Quay lại trang chính</span>
          </button>
        )}

        {/* 1. Patient Home: Big Friendly Cards */}
        {tab === 'home' && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-gradient-to-r from-navy-800 to-navy-700 p-6 text-white shadow-lg">
              <div className="text-xs font-semibold text-mint-300">
                안녕하세요 / Xin chào · {selectedPatient?.patientCode}
              </div>
              <h1 className="mt-1 text-2xl font-bold">{selectedPatient?.fullName} 님</h1>
              <p className="mt-1 text-sm text-slate-200">
                아래 큰 버튼을 눌러 아픈 곳과 증상을 선택하시면 한국인 의료진에게 바로 전달됩니다.
                <br />
                <span className="text-mint-200">
                  Hãy chọn các nút lớn bên dưới để gửi triệu chứng cho bác sĩ Hàn Quốc.
                </span>
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  id: 'pain' as const,
                  titleKo: '통증 점수 · 증상 입력',
                  titleVi: 'Chọn điểm đau (0-10) & Triệu chứng',
                  icon: Activity,
                  color: 'bg-rose-50 text-rose-600 border-rose-200',
                },
                {
                  id: 'body' as const,
                  titleKo: '아픈 신체 부위 선택',
                  titleVi: 'Chọn vị trí đau trên cơ thể',
                  icon: User,
                  color: 'bg-navy-50 text-navy-700 border-navy-200',
                },
                {
                  id: 'photo' as const,
                  titleKo: '환부 사진 찍어 보내기',
                  titleVi: 'Chụp & gửi ảnh vùng bị đau',
                  icon: Camera,
                  color: 'bg-mint-50 text-mint-700 border-mint-200',
                },
                {
                  id: 'translate' as const,
                  titleKo: '의료진과 한·베 번역 소통',
                  titleVi: 'Phiên dịch Việt ↔ Hàn với bác sĩ',
                  icon: Languages,
                  color: 'bg-sky-50 text-sky-700 border-sky-200',
                },
                {
                  id: 'financial' as const,
                  titleKo: '의료비 지원 · 상담기관',
                  titleVi: 'Hỗ trợ viện phí (129 · 1345 · 1577-0071)',
                  icon: HandCoins,
                  color: 'bg-amber-50 text-amber-700 border-amber-200',
                },
                {
                  id: 'guide' as const,
                  titleKo: '내 정보 & 진료 안내 확인',
                  titleVi: 'Hồ sơ & Hướng dẫn khám bệnh',
                  icon: FileCheck,
                  color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setTab(card.id)}
                    className="flex flex-col items-start gap-3 rounded-3xl border-2 border-slate-200 bg-white p-6 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-mint-500 hover:shadow-md"
                  >
                    <div className={`rounded-2xl border p-3.5 ${card.color}`}>
                      <Icon className="h-7 w-7" />
                    </div>
                    <div>
                      <div className="text-lg font-bold text-navy-900">{card.titleKo}</div>
                      <div className="mt-0.5 text-sm font-medium text-mint-700">{card.titleVi}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Pain & Symptom Self-Input */}
        {tab === 'pain' && (
          <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-xl font-bold text-navy-900">
              얼마나 아프신가요? / Mức độ đau của bạn (0-10)
            </h2>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-11">
              {Array.from({ length: 11 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setNrsScore(i)}
                  className={`rounded-2xl border py-4 text-xl font-extrabold transition ${
                    nrsScore === i
                      ? 'border-navy-800 bg-navy-700 text-white shadow-md scale-105'
                      : 'border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  {i}
                </button>
              ))}
            </div>

            <div>
              <div className="mb-2 text-sm font-bold text-navy-900">어떻게 아픈가요? / Kiểu đau</div>
              <div className="flex flex-wrap gap-2">
                {PAIN_TYPES.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() =>
                      setSelectedPainTypes((prev) =>
                        prev.includes(pt.id) ? prev.filter((x) => x !== pt.id) : [...prev, pt.id]
                      )
                    }
                    className={`rounded-2xl border px-4 py-2.5 text-sm font-semibold ${
                      selectedPainTypes.includes(pt.id)
                        ? 'border-mint-600 bg-mint-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {pt.vi} ({pt.ko})
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 text-sm font-bold text-navy-900">다른 증상이 있나요? / Triệu chứng khác</div>
              <div className="grid gap-2 sm:grid-cols-2">
                {ACCOMPANYING_SYMPTOMS.map((s) => (
                  <label
                    key={s.id}
                    className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 p-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSymptoms.includes(s.id)}
                      onChange={() =>
                        setSelectedSymptoms((prev) =>
                          prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id]
                        )
                      }
                      className="h-5 w-5 accent-mint-600"
                    />
                    <span>
                      <strong>{s.vi}</strong> · {s.ko}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={painCause}
              onChange={(e) => setPainCause(e.target.value)}
              placeholder="언제/왜 아팠는지 간단히 적어주세요 (Nguyên nhân / thời gian đau)"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
            />

            <button
              type="button"
              onClick={handleSubmitPain}
              className="w-full rounded-2xl bg-mint-600 py-4 text-base font-bold text-white shadow-md hover:bg-mint-700"
            >
              의료진에게 통증·증상 보내기 / Gửi cho bác sĩ
            </button>
          </div>
        )}

        {/* Body Map Selection */}
        {tab === 'body' && (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-navy-900">
                아픈 곳을 눌러주세요 / Chạm vào vị trí đau
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setBodyView('front')}
                  className={`rounded-xl px-4 py-2 text-xs font-bold ${
                    bodyView === 'front' ? 'bg-navy-700 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  앞면 / Mặt trước
                </button>
                <button
                  type="button"
                  onClick={() => setBodyView('back')}
                  className={`rounded-xl px-4 py-2 text-xs font-bold ${
                    bodyView === 'back' ? 'bg-navy-700 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  뒷면 / Mặt sau
                </button>
              </div>
            </div>

            <BodyMapSvg
              view={bodyView}
              selectedParts={selectedParts}
              onSelectPart={(id) =>
                setSelectedParts((prev) =>
                  prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                )
              }
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setTab('pain')}
                className="rounded-2xl bg-navy-700 px-6 py-3 text-sm font-bold text-white"
              >
                선택한 부위로 통증 점수 입력하기 →
              </button>
            </div>
          </div>
        )}

        {/* Photo Upload */}
        {tab === 'photo' && (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-xl font-bold text-navy-900">
              아픈 부위 사진 올리기 / Tải lên hình ảnh vùng tổn thương
            </h2>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const r = new FileReader();
                r.onload = () => typeof r.result === 'string' && setPhotoDataUrl(r.result);
                r.readAsDataURL(f);
              }}
              className="w-full rounded-2xl border border-dashed border-navy-300 bg-navy-50/40 p-4 text-sm"
            />
            {photoDataUrl && (
              <img src={photoDataUrl} alt="미리보기" className="max-h-56 rounded-2xl border object-contain" />
            )}
            <textarea
              rows={2}
              value={photoNotes}
              onChange={(e) => setPhotoNotes(e.target.value)}
              placeholder="증상 설명 (Mô tả triệu chứng)..."
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
            />
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-mint-50 p-4 text-sm">
              <input
                type="checkbox"
                checked={photoConsent}
                onChange={(e) => setPhotoConsent(e.target.checked)}
                className="mt-1 h-5 w-5 accent-mint-600"
              />
              <span>
                <strong>[필수 동의]</strong> 진료 확인을 위해 사진 저장에 동의합니다. (Tôi đồng ý lưu ảnh bảo mật để bác sĩ kiểm tra.)
              </span>
            </label>
            <button
              type="button"
              disabled={!photoConsent}
              onClick={handleUploadPhoto}
              className="w-full rounded-2xl bg-mint-600 py-4 text-base font-bold text-white disabled:opacity-50"
            >
              사진 전송하기 / Gửi hình ảnh
            </button>
          </div>
        )}

        {/* Patient Translator */}
        {tab === 'translate' && (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-xl font-bold text-navy-900">
              의료진에게 말하기 / Nói chuyện với bác sĩ (Việt → Hàn)
            </h2>
            <div className="flex flex-wrap gap-2">
              {savedPhrases.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setViInput(p.vi);
                    handlePatientTranslate(p.vi);
                  }}
                  className="rounded-xl border border-mint-200 bg-mint-50 px-3 py-2 text-left text-xs font-semibold text-navy-900"
                >
                  {p.vi}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={viInput}
              onChange={(e) => setViInput(e.target.value)}
              placeholder="베트남어로 입력하세요 (Nhập tiếng Việt)..."
              className="w-full rounded-2xl border border-slate-200 p-4 text-base"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handlePatientTranslate()}
                className="flex-1 rounded-2xl bg-navy-700 py-3.5 text-sm font-bold text-white"
              >
                한국어로 번역하기 / Dịch sang tiếng Hàn
              </button>
              <button
                type="button"
                onClick={() => speak(koOutput, 'ko-KR')}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-mint-600 px-4 py-3.5 text-sm font-bold text-white"
              >
                <Volume2 className="h-4 w-4" />
                <span>한국어 듣기</span>
              </button>
            </div>
            {koOutput && (
              <div className="rounded-2xl border border-navy-200 bg-navy-50 p-4 text-base font-bold text-navy-900">
                {koOutput}
              </div>
            )}
          </div>
        )}

        {/* Financial Help */}
        {tab === 'financial' && (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-xl font-bold text-navy-900">
              의료비 지원 &amp; 무료 상담 전화 / Hỗ trợ viện phí &amp; Tổng đài
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {COUNSELING_AGENCIES.map((a) => (
                <div key={a.phone} className="rounded-2xl border border-navy-200 bg-navy-50 p-4">
                  <div className="text-xs font-bold text-navy-700">{a.nameKo}</div>
                  <div className="text-xs text-mint-700">{a.nameVi}</div>
                  <div className="mt-2 text-3xl font-extrabold text-navy-900">{a.phone}</div>
                  <p className="mt-1 text-xs text-slate-600">{a.roleVi}</p>
                  <a
                    href={`tel:${a.phone}`}
                    className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-mint-600 py-2.5 text-xs font-bold text-white"
                  >
                    <PhoneCall className="h-4 w-4" />
                    <span>전화하기 / Gọi ngay</span>
                  </a>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              * 최종 지원 자격은 상담기관 및 병원 사회사업팀 확인을 통해 결정됩니다.
            </p>
          </div>
        )}

        {/* Patient Info & Guidance */}
        {tab === 'guide' && selectedPatient && (
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-xl font-bold text-navy-900">
              내 정보 및 진료 안내 / Hồ sơ &amp; Hướng dẫn của tôi
            </h2>
            <div className="grid gap-2 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
              <div><strong>이름:</strong> {selectedPatient.fullName}</div>
              <div><strong>관리번호:</strong> {selectedPatient.patientCode}</div>
              <div><strong>체류자격:</strong> {selectedPatient.visaType}</div>
              <div>
                <strong>보험:</strong> 건강보험({selectedPatient.hasHealthInsurance ? 'O' : 'X'}) · 산재보험(
                {selectedPatient.hasIndustrialInsurance ? 'O' : 'X'})
              </div>
            </div>

            {latestPain && (
              <div className="rounded-2xl border border-navy-200 bg-navy-50 p-4 text-sm">
                <div className="font-bold text-navy-900">
                  최근 통증 평가: NRS {latestPain.nrsScore}/10 · {CARE_LEVEL_META[latestPain.recommendedLevel].vi}
                </div>
                <p className="mt-1 text-xs text-slate-700">
                  {CARE_LEVEL_META[latestPain.recommendedLevel].guidanceVi}
                </p>
              </div>
            )}

            <div className="rounded-2xl border border-mint-200 bg-mint-50 p-4 text-sm">
              <div className="mb-2 flex items-center justify-between">
                <strong className="text-navy-900">베트남어 진료 안내문 / Hướng dẫn khám bệnh</strong>
                <button
                  type="button"
                  onClick={() =>
                    speak(
                      latestAi?.patientGuideVietnamese ||
                        `Xin chào ${selectedPatient.fullName}. Vui lòng chờ bác sĩ kiểm tra trực tiếp.`,
                      'vi-VN'
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-mint-600 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Mic className="h-3.5 w-3.5" />
                  <span>음성 듣기</span>
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-navy-900">
                {latestAi?.patientGuideVietnamese ||
                  `Xin chào ${selectedPatient.fullName} (${selectedPatient.patientCode}).\nThông tin triệu chứng của bạn đã được lưu. Nhân viên y tế sẽ kiểm tra và hỗ trợ bạn sớm nhất.`}
              </pre>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
