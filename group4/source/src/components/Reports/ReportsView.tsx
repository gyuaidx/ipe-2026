import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Download, FileCheck2, Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CARE_LEVEL_META, COUNSELING_AGENCIES } from '../../utils/clinicalLogic';
import { maskPhone } from '../../utils/crypto';
import { BiText } from '../Common/BilingualLabel';
import { BrandLogo } from '../Common/BrandLogo';

export const ReportsView: React.FC = () => {
  const {
    selectedPatient,
    painAssessments,
    visualObservations,
    financialAssessments,
    aiAnalyses,
    reports,
    addReport,
    currentUserName,
    effectiveMaskPii,
  } = useApp();

  const reportRef = useRef<HTMLDivElement>(null);
  const [staffNote, setStaffNote] = useState(
    '환자 대면 평가 및 통역 안내 완료. 필요 시 사회사업팀 및 산재·긴급복지 상담 연계 권장.'
  );
  const [isExporting, setIsExporting] = useState(false);

  if (!selectedPatient) {
    return <div className="p-6 text-sm text-slate-500">먼저 환자를 선택해 주세요.</div>;
  }

  const latestPain = painAssessments.find((p) => p.patientId === selectedPatient.id);
  const pVisuals = visualObservations.filter((v) => v.patientId === selectedPatient.id);
  const latestFinancial = financialAssessments.find((f) => f.patientId === selectedPatient.id);
  const latestAi = aiAnalyses.find((a) => a.patientId === selectedPatient.id);

  const handleSaveReportRecord = () => {
    addReport({
      id: `rep-${Date.now()}`,
      patientId: selectedPatient.id,
      title: `${selectedPatient.patientCode} 통합 의료·경제 지원 보고서`,
      staffConfirmedBy: currentUserName,
      staffConfirmationNote: staffNote,
      includedObservationIds: pVisuals.map((v) => v.id),
      aiAnalysisId: latestAi?.id,
      createdAt: new Date().toISOString(),
    });
  };

  const handleDownloadPdf = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      handleSaveReportRecord();
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = pdfHeight;
      let position = 0;
      const pageHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`IPE_REPORT_${selectedPatient.patientCode}.pdf`);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    handleSaveReportRecord();
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            <BiText ko="통합 보고서 관리 및 PDF 출력" vi="Quản lý Báo cáo & Xuất PDF" />
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            한국어 의료진 보고서와 베트남어 환자 안내문을 통합하여 PDF 저장 및 인쇄할 수 있습니다.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-800 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            <span>인쇄하기</span>
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={() => void handleDownloadPdf()}
            className="inline-flex items-center gap-2 rounded-2xl bg-navy-700 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-navy-800 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            <span>{isExporting ? 'PDF 생성 중...' : 'PDF 보고서 저장'}</span>
          </button>
        </div>
      </div>

      {/* Staff Confirmation Input */}
      <div className="no-print rounded-2xl border border-slate-200 bg-white p-4">
        <label className="mb-1.5 block text-xs font-bold text-navy-900">
          의료진 최종 확인 내용 (보고서 하단 서명란에 반영)
        </label>
        <input
          type="text"
          value={staffNote}
          onChange={(e) => setStaffNote(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
        />
      </div>

      {/* Printable / PDF Report Sheet */}
      <div
        ref={reportRef}
        className="mx-auto max-w-4xl space-y-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-navy-800 pb-4">
          <BrandLogo size="md" theme="light" />
          <div className="text-right text-xs text-slate-500">
            <div className="font-bold text-navy-900">환자 고유번호: {selectedPatient.patientCode}</div>
            <div>발행일시: {new Date().toLocaleString('ko-KR')}</div>
          </div>
        </div>

        {/* 1. 환자 인적사항 */}
        <section>
          <h2 className="mb-2 border-l-4 border-navy-700 pl-2.5 text-sm font-bold text-navy-900">
            1. 환자 인적사항 / Thông tin bệnh nhân
          </h2>
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 p-4 text-xs sm:grid-cols-3">
            <div><span className="text-slate-500">성명:</span> <strong>{selectedPatient.fullName}</strong></div>
            <div><span className="text-slate-500">생년월일:</span> {selectedPatient.birthDate}</div>
            <div><span className="text-slate-500">국적/체류:</span> {selectedPatient.nationality} ({selectedPatient.visaType})</div>
            <div><span className="text-slate-500">연락처:</span> {maskPhone(selectedPatient.phone, effectiveMaskPii)}</div>
            <div><span className="text-slate-500">건강보험:</span> {selectedPatient.hasHealthInsurance ? '가입' : '미가입'}</div>
            <div><span className="text-slate-500">산재보험:</span> {selectedPatient.hasIndustrialInsurance ? '가입' : '미가입'}</div>
            <div className="col-span-2 sm:col-span-3">
              <span className="text-slate-500">알레르기/복용약:</span> {selectedPatient.allergies || '없음'} / {selectedPatient.currentMedications || '없음'}
            </div>
          </div>
        </section>

        {/* 2. 통증 및 증상 기록 */}
        <section>
          <h2 className="mb-2 border-l-4 border-mint-600 pl-2.5 text-sm font-bold text-navy-900">
            2. 통증 척도(NRS) 및 증상 기록 / Điểm đau & Triệu chứng
          </h2>
          {latestPain ? (
            <div className="rounded-2xl border border-slate-200 p-4 text-xs space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-navy-700 px-2 py-0.5 font-bold text-white">
                  NRS {latestPain.nrsScore}/10
                </span>
                <span className="font-bold text-navy-900">
                  권장 수준: {CARE_LEVEL_META[latestPain.recommendedLevel].ko}
                </span>
              </div>
              <div>{latestPain.patientSummary}</div>
              <div className="text-slate-500">발생시간: {latestPain.onsetTime} · 원인: {latestPain.painCause}</div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">기록된 통증 평가가 없습니다.</p>
          )}
        </section>

        {/* 3. 시각적 상태 및 사진 첨부 */}
        <section>
          <h2 className="mb-2 border-l-4 border-navy-700 pl-2.5 text-sm font-bold text-navy-900">
            3. 시각적 상태 관찰 및 환부 사진 ({pVisuals.length}건)
          </h2>
          {pVisuals.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {pVisuals.slice(0, 2).map((obs) => (
                <div key={obs.id} className="rounded-2xl border border-slate-200 p-3 text-xs">
                  <div className="font-bold text-navy-900">
                    {obs.bodyPartLabelKo} ({new Date(obs.observedAt).toLocaleDateString('ko-KR')})
                  </div>
                  {obs.photoDataUrl && (
                    <img
                      src={obs.photoDataUrl}
                      alt={obs.bodyPartLabelKo}
                      className="mt-2 h-36 w-full rounded-lg bg-slate-50 object-contain"
                    />
                  )}
                  <p className="mt-2 text-slate-600">{obs.observationNotes}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">첨부된 환부 관찰 기록이 없습니다.</p>
          )}
        </section>

        {/* 4. 경제적 지원 안내 */}
        <section>
          <h2 className="mb-2 border-l-4 border-mint-600 pl-2.5 text-sm font-bold text-navy-900">
            4. 경제적 지원 안내 및 연계 상담기관 / Hỗ trợ tài chính
          </h2>
          <div className="rounded-2xl border border-slate-200 p-4 text-xs space-y-2">
            {latestFinancial ? (
              <div>
                예상 의료비: <strong>{latestFinancial.estimatedMedicalCost.toLocaleString()}원</strong> · 월 소득:{' '}
                {latestFinancial.monthlyIncome.toLocaleString()}원 · 임금체불:{' '}
                {latestFinancial.unpaidWages ? '있음' : '없음'}
              </div>
            ) : (
              <div>기본 보험 정보 기준 참고 안내 (세부 경제 평가 미입력)</div>
            )}
            <div className="flex flex-wrap gap-3 text-[11px] font-semibold text-navy-800">
              {COUNSELING_AGENCIES.map((a) => (
                <span key={a.phone} className="rounded bg-navy-50 px-2.5 py-1">
                  {a.nameKo}: {a.phone}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              ※ 지원 가능성은 참고 정보이며 최종 자격은 해당 기관 및 병원 사회사업팀에서 확인합니다.
            </p>
          </div>
        </section>

        {/* 5. 한국어 및 베트남어 결과 요약 */}
        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-navy-50/60 p-4 text-xs">
            <div className="mb-1 font-bold text-navy-900">한국어 의료진 종합 확인</div>
            <p className="text-slate-700">{staffNote}</p>
            <div className="mt-3 text-[11px] text-slate-500">확인자: {currentUserName}</div>
          </div>
          <div className="rounded-2xl bg-mint-50/70 p-4 text-xs">
            <div className="mb-1 font-bold text-mint-800">베트남어 환자 안내문 (Bản tiếng Việt)</div>
            <p className="whitespace-pre-wrap text-slate-700">
              {latestAi?.patientGuideVietnamese ||
                `Xin chào ${selectedPatient.fullName}. Hồ sơ khám và hỗ trợ tài chính của bạn đã được ghi nhận. Tổng đài hỗ trợ tiếng Việt: 129 (Y tế khẩn cấp), 1345 (Cư trú), 1577-0071 (Lao động). Kết quả này chỉ mang tính tham khảo và hỗ trợ bác sĩ.`}
            </p>
          </div>
        </section>
      </div>

      {/* Saved Reports History */}
      {reports.length > 0 && (
        <div className="no-print rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-navy-900">
            <FileCheck2 className="h-4 w-4 text-mint-600" />
            <span>발행된 보고서 이력 ({reports.length}건)</span>
          </h2>
          <div className="space-y-2 text-xs">
            {reports.map((rep) => (
              <div key={rep.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                <span className="font-semibold text-navy-900">{rep.title}</span>
                <span className="text-slate-500">
                  {rep.staffConfirmedBy} · {new Date(rep.createdAt).toLocaleString('ko-KR')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
