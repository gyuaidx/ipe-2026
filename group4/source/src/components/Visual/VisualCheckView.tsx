import React, { useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Camera,
  CheckCircle2,
  Columns2,
  Link2,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { BodyView } from '../../types';
import { generateVisualMockSummary } from '../../utils/clinicalLogic';
import { BODY_PARTS, OBSERVATION_TYPES } from '../../utils/i18n';
import { ApiStatusBanner, BiText } from '../Common/BilingualLabel';
import { BodyMapSvg } from './BodyMapSvg';

export const VisualCheckView: React.FC = () => {
  const {
    selectedPatient,
    medicalRecords,
    visualObservations,
    addVisualObservation,
    isAiApiConfigured,
  } = useApp();

  const [bodyView, setBodyView] = useState<BodyView>('front');
  const [selectedPartId, setSelectedPartId] = useState<string>('right_hand');
  const [observationTypes, setObservationTypes] = useState<string[]>(['wound']);
  const [observationNotes, setObservationNotes] = useState('');
  const [linkedRecordId, setLinkedRecordId] = useState<string>('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [photoConsent, setPhotoConsent] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  if (!selectedPatient) {
    return <div className="p-6 text-sm text-slate-500">먼저 환자를 선택해 주세요.</div>;
  }

  const patientRecords = medicalRecords.filter((r) => r.patientId === selectedPatient.id);
  const patientObservations = visualObservations.filter((v) => v.patientId === selectedPatient.id);
  const selectedPartMeta = BODY_PARTS.find((b) => b.id === selectedPartId) || BODY_PARTS[0];

  const toggleObsType = (id: string) => {
    setObservationTypes((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (photoDataUrl && !photoConsent) return;

    const aiSummary = generateVisualMockSummary({
      bodyPartLabelKo: selectedPartMeta.ko,
      bodyPartLabelVi: selectedPartMeta.vi,
      observationTypes,
      observationNotes,
      hasPhoto: Boolean(photoDataUrl),
    });

    addVisualObservation({
      id: `vis-${Date.now()}`,
      patientId: selectedPatient.id,
      medicalRecordId: linkedRecordId || patientRecords[0]?.id,
      bodyView,
      bodyPartId: selectedPartMeta.id,
      bodyPartLabelKo: selectedPartMeta.ko,
      bodyPartLabelVi: selectedPartMeta.vi,
      observationTypes,
      observationNotes: observationNotes.trim(),
      photoDataUrl: photoDataUrl || undefined,
      photoConsent,
      photoConsentAt: photoConsent ? new Date().toISOString() : undefined,
      aiVisualSummary: aiSummary,
      isMockAi: !isAiApiConfigured,
      observedAt: new Date().toISOString(),
    });

    setObservationNotes('');
    setPhotoDataUrl('');
    setSavedMsg('시각적 상태 관찰 기록 및 환부 이미지가 환자 의료기록과 연결되어 저장되었습니다.');
    setTimeout(() => setSavedMsg(null), 3000);
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparedItems = patientObservations.filter((o) => compareIds.includes(o.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">
          <BiText ko="시각적 상태 확인 및 환부 기록" vi="Kiểm tra trực quan & Hình ảnh tổn thương" />
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          대상 환자: <strong className="text-navy-800">{selectedPatient.fullName}</strong> ({selectedPatient.patientCode})
        </p>
      </div>

      {/* Crucial Medical Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <div>
          <strong>주의 안내:</strong> 사진과 AI 시각 요약만으로 질병을 확정하지 않습니다. 환부 사진은 반드시 환자 동의를 받은 후 저장하며, 의료진의 직접 진료 및 검사를 통해 최종 판단합니다.
        </div>
      </div>

      {!isAiApiConfigured && (
        <ApiStatusBanner
          mode="demo"
          title="AI 이미지 분석 예시 모드"
          description="실제 Vision AI API가 연결되지 않아, 기록된 관찰 유형·메모를 기반으로 구조화된 예시 요약을 제공합니다."
        />
      )}

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Interactive Body Map */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">1. 인체 부위 선택</h2>
            <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setBodyView('front')}
                className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                  bodyView === 'front' ? 'bg-navy-700 text-white' : 'text-slate-600'
                }`}
              >
                전면 (Front)
              </button>
              <button
                type="button"
                onClick={() => setBodyView('back')}
                className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                  bodyView === 'back' ? 'bg-navy-700 text-white' : 'text-slate-600'
                }`}
              >
                후면 (Back)
              </button>
            </div>
          </div>

          <BodyMapSvg
            view={bodyView}
            selectedParts={[selectedPartId]}
            onSelectPart={(partId) => setSelectedPartId(partId)}
          />

          <div className="mt-4 rounded-2xl bg-navy-50 p-3 text-center">
            <div className="text-[11px] font-semibold text-navy-600">선택된 신체 부위</div>
            <div className="text-sm font-bold text-navy-900">
              {selectedPartMeta.ko} ({selectedPartMeta.vi})
            </div>
          </div>
        </div>

        {/* Right: Photo Upload & Observation Form */}
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7"
        >
          <h2 className="text-base font-bold text-navy-900">2. 환부 관찰 정보 및 사진 기록</h2>

          {/* Observation Types */}
          <div>
            <label className="mb-2 block text-xs font-bold text-slate-700">
              관찰 소견 선택 (중복 선택 가능)
            </label>
            <div className="flex flex-wrap gap-2">
              {OBSERVATION_TYPES.map((obs) => {
                const active = observationTypes.includes(obs.id);
                return (
                  <button
                    key={obs.id}
                    type="button"
                    onClick={() => toggleObsType(obs.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-mint-600 bg-mint-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {obs.ko} ({obs.vi})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Link Medical Record */}
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Link2 className="h-3.5 w-3.5 text-navy-600" />
              <span>연결할 환자 진료기록</span>
            </label>
            <select
              value={linkedRecordId}
              onChange={(e) => setLinkedRecordId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-800"
            >
              <option value="">최신 진료기록 자동 연결 ({patientRecords[0]?.chiefComplaint || '기본 차트'})</option>
              {patientRecords.map((rec) => (
                <option key={rec.id} value={rec.id}>
                  {new Date(rec.visitDate).toLocaleDateString('ko-KR')} · {rec.chiefComplaint}
                </option>
              ))}
            </select>
          </div>

          {/* Observation Notes */}
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              증상 설명 및 의료진 관찰 메모
            </label>
            <textarea
              rows={3}
              value={observationNotes}
              onChange={(e) => setObservationNotes(e.target.value)}
              placeholder="크기, 색 변화, 열감, 출혈 여부, 발생 경위 등을 기록하세요..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-navy-600 focus:outline-none"
            />
          </div>

          {/* Photo Capture / Upload */}
          <div className="space-y-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-navy-900">환부 사진 촬영 / 파일 업로드</span>
              <div className="flex gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-navy-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800">
                  <Camera className="h-3.5 w-3.5" />
                  <span>카메라 촬영</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5" />
                  <span>사진 선택</span>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
              </div>
            </div>

            {photoDataUrl && (
              <div className="mt-2">
                <img
                  src={photoDataUrl}
                  alt="업로드된 환부 미리보기"
                  className="max-h-48 rounded-xl border border-slate-200 object-contain"
                />
              </div>
            )}

            <label className="flex cursor-pointer items-start gap-2 rounded-xl bg-white p-3 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={photoConsent}
                onChange={(e) => setPhotoConsent(e.target.checked)}
                required={Boolean(photoDataUrl)}
                className="mt-0.5 h-4 w-4 accent-mint-600"
              />
              <span>
                <strong className="text-navy-900">[사진 저장 동의 필수]</strong> 환자의 동의를 받아 환부 사진을 암호화 저장하며, 진료 및 경과 비교 외 목적으로 사용하지 않음에 동의합니다. (Tôi đồng ý lưu trữ hình ảnh bảo mật cho mục đích khám bệnh.)
              </span>
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-2xl bg-mint-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-mint-700"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>시각 관찰 및 사진 저장</span>
            </button>
          </div>
        </form>
      </div>

      {/* Date Comparison Panel */}
      {comparedItems.length === 2 && (
        <div className="rounded-3xl border-2 border-mint-400 bg-white p-6 shadow-md">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-navy-900">
              <Columns2 className="h-5 w-5 text-mint-600" />
              <span>날짜별 환부 사진 비교 (So sánh theo ngày)</span>
            </h2>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs font-semibold text-slate-500 hover:text-navy-700"
            >
              비교 닫기
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {comparedItems.map((item) => (
              <div key={item.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="mb-2 text-xs font-bold text-navy-800">
                  {new Date(item.observedAt).toLocaleString('ko-KR')} · {item.bodyPartLabelKo}
                </div>
                {item.photoDataUrl ? (
                  <img
                    src={item.photoDataUrl}
                    alt={item.bodyPartLabelKo}
                    className="h-52 w-full rounded-xl bg-slate-100 object-contain"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-400">
                    사진 없음
                  </div>
                )}
                <p className="mt-2 text-xs text-slate-600">{item.observationNotes || '관찰 메모 없음'}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Observation History */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-navy-900">
            저장된 시각 관찰 기록 ({patientObservations.length}건)
          </h2>
          <span className="text-xs text-slate-500">
            카드를 2개 선택하면 날짜별 사진을 나란히 비교할 수 있습니다.
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {patientObservations.map((obs) => {
            const isComparing = compareIds.includes(obs.id);
            return (
              <div
                key={obs.id}
                className={`rounded-2xl border p-4 transition ${
                  isComparing ? 'border-mint-500 bg-mint-50/30' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-navy-900">
                      {obs.bodyPartLabelKo} ({obs.bodyPartLabelVi})
                    </div>
                    <div className="text-xs text-slate-400">
                      {new Date(obs.observedAt).toLocaleString('ko-KR')} · {obs.bodyView === 'front' ? '전면' : '후면'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCompare(obs.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      isComparing
                        ? 'bg-mint-600 text-white'
                        : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {isComparing ? '비교 선택됨' : '날짜 비교'}
                  </button>
                </div>

                {obs.photoDataUrl && (
                  <img
                    src={obs.photoDataUrl}
                    alt={obs.bodyPartLabelKo}
                    className="mt-3 h-44 w-full rounded-xl border border-slate-100 bg-slate-50 object-contain"
                  />
                )}

                <p className="mt-2 text-xs text-slate-700">{obs.observationNotes}</p>

                <div className="mt-3 rounded-xl border border-navy-100 bg-navy-50/60 p-3 text-xs text-navy-900">
                  <div className="mb-1 flex items-center gap-1.5 font-bold">
                    <Bot className="h-3.5 w-3.5 text-mint-600" />
                    <span>AI 시각적 특징 요약 {obs.isMockAi ? '(예시)' : ''}</span>
                  </div>
                  <p className="leading-relaxed text-slate-700">{obs.aiVisualSummary}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
