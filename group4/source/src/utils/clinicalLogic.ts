import type {
  AiComprehensiveAnalysis,
  CareLevel,
  FinancialAssessment,
  PainAssessment,
  Patient,
  SupportProgramItem,
  TranslationEntry,
  VisualObservation,
} from '../types';
import { ACCOMPANYING_SYMPTOMS, BODY_PARTS, PAIN_TYPES, RED_FLAG_SYMPTOMS } from './i18n';

export function generatePatientCode(existingPatients: Patient[]): string {
  const year = new Date().getFullYear();
  const prefix = `MB-${year}-`;
  let maxSeq = 0;
  for (const p of existingPatients) {
    if (p.patientCode.startsWith(prefix)) {
      const num = parseInt(p.patientCode.slice(prefix.length), 10);
      if (!Number.isNaN(num) && num > maxSeq) maxSeq = num;
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

export const CARE_LEVEL_META: Record<
  CareLevel,
  { ko: string; vi: string; badgeClass: string; guidanceKo: string; guidanceVi: string }
> = {
  self_care: {
    ko: '경과 관찰 및 기본 상담',
    vi: 'Theo dõi và tư vấn cơ bản',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    guidanceKo: '경미한 증상이나, 의료진 확인 후 경과 관찰 및 필요시 외래 진료를 안내합니다.',
    guidanceVi: 'Triệu chứng nhẹ, theo dõi sau khi nhân viên y tế kiểm tra và khám ngoại trú nếu cần.',
  },
  outpatient: {
    ko: '외래 진료 권장',
    vi: 'Khuyến nghị khám ngoại trú',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    guidanceKo: '전문의 외래 진료 및 필요 검사(영상·혈액 등) 확인이 권장됩니다.',
    guidanceVi: 'Khuyến nghị khám bác sĩ chuyên khoa ngoại trú và kiểm tra cận lâm sàng cần thiết.',
  },
  urgent: {
    ko: '신속 진료 및 의료진 우선 평가 필요',
    vi: 'Cần khám sớm và nhân viên y tế đánh giá ưu tiên',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
    guidanceKo: '통증 강도 또는 동반 증상으로 인해 당일 신속 진료 및 의료진 대면 평가가 필요합니다.',
    guidanceVi: 'Cần khám sớm trong ngày và nhân viên y tế đánh giá trực tiếp.',
  },
  emergency: {
    ko: '응급 평가 필요 (위험 증상 동반/의료진 즉시 확인)',
    vi: 'Cần đánh giá cấp cứu (Có dấu hiệu nguy hiểm)',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-300',
    guidanceKo:
      '위험 증상 또는 중증 소견이 확인되었습니다. 점수만으로 판단하지 않고 즉시 의료진 응급 평가 및 응급실 연계를 진행하세요.',
    guidanceVi:
      'Phát hiện dấu hiệu nguy hiểm. Không chỉ dựa vào điểm đau, cần nhân viên y tế đánh giá cấp cứu ngay lập tức.',
  },
};

/**
 * 통증 점수(NRS)만으로 응급도를 결정하지 않고,
 * 위험 증상(Red Flag) 및 동반 증상·의료진 평가를 함께 고려해 권장 진료 수준을 산정한다.
 */
export function evaluatePainAndTriage(input: {
  nrsScore: number;
  redFlagSymptoms: string[];
  accompanyingSymptoms: string[];
  staffConfirmedEmergency?: boolean;
}): { recommendedLevel: CareLevel; summaryKo: string; summaryVi: string; staffReviewRequired: boolean } {
  const { nrsScore, redFlagSymptoms, accompanyingSymptoms, staffConfirmedEmergency } = input;

  if (staffConfirmedEmergency || redFlagSymptoms.length > 0) {
    return {
      recommendedLevel: 'emergency',
      staffReviewRequired: true,
      summaryKo: `NRS ${nrsScore}점 + 위험 증상 ${redFlagSymptoms.length}건 동반: 통증 점수와 무관하게 즉각적인 의료진 응급 평가가 필요합니다.`,
      summaryVi: `Điểm đau NRS ${nrsScore}/10 kèm ${redFlagSymptoms.length} dấu hiệu nguy hiểm: Cần đánh giá cấp cứu ngay bất kể điểm số.`,
    };
  }

  if (nrsScore >= 7 || (nrsScore >= 5 && accompanyingSymptoms.length >= 2)) {
    return {
      recommendedLevel: 'urgent',
      staffReviewRequired: true,
      summaryKo: `NRS ${nrsScore}점, 동반 증상 ${accompanyingSymptoms.length}건: 통증 점수 단독 판정을 지양하고 의료진 우선 대면 평가를 권장합니다.`,
      summaryVi: `NRS ${nrsScore}/10, ${accompanyingSymptoms.length} triệu chứng kèm theo: Cần nhân viên y tế đánh giá trực tiếp sớm.`,
    };
  }

  if (nrsScore >= 4 || accompanyingSymptoms.length >= 1) {
    return {
      recommendedLevel: 'outpatient',
      staffReviewRequired: true,
      summaryKo: `NRS ${nrsScore}점, 동반 증상 ${accompanyingSymptoms.length}건: 외래 진료를 통해 원인 파악 및 의료진 확인이 필요합니다.`,
      summaryVi: `NRS ${nrsScore}/10, ${accompanyingSymptoms.length} triệu chứng kèm: Khuyến nghị khám ngoại trú để bác sĩ kiểm tra.`,
    };
  }

  return {
    recommendedLevel: 'self_care',
    staffReviewRequired: true,
    summaryKo: `NRS ${nrsScore}점(경미), 위험 증상 없음: 기본 상담 후 의료진 확인을 거쳐 경과 관찰합니다.`,
    summaryVi: `NRS ${nrsScore}/10 (nhẹ), không có dấu hiệu nguy hiểm: Theo dõi và xác nhận bởi nhân viên y tế.`,
  };
}

export const COUNSELING_AGENCIES = [
  {
    nameKo: '보건복지상담센터',
    nameVi: 'Trung tâm Tư vấn Y tế & Phúc lợi',
    phone: '129',
    roleKo: '긴급복지 의료비 지원, 기초생활·의료급여 제도 상담',
    roleVi: 'Tư vấn hỗ trợ y tế khẩn cấp và chế độ phúc lợi y tế',
    hoursKo: '평일 09:00~18:00 (긴급복지·위기대응 24시간)',
  },
  {
    nameKo: '외국인종합안내센터',
    nameVi: 'Trung tâm Thông tin Tổng hợp cho Người nước ngoài',
    phone: '1345',
    roleKo: '체류자격, 비자 연장, 의료통역·행정 다국어(베트남어) 안내',
    roleVi: 'Hướng dẫn thị thực, cư trú, thông dịch hành chính tiếng Việt',
    hoursKo: '평일 09:00~22:00 (베트남어 상담 지원)',
  },
  {
    nameKo: '외국인력상담센터',
    nameVi: 'Trung tâm Tư vấn Lao động Nước ngoài',
    phone: '1577-0071',
    roleKo: '산재보험 신청, 임금체불, 근로조건 및 사업장 고충 상담',
    roleVi: 'Tư vấn bảo hiểm tai nạn lao động, nợ lương, tranh chấp lao động',
    hoursKo: '평일 09:00~18:00 (베트남어 전문 상담원 연결)',
  },
];

export const REQUIRED_SUPPORT_DOCUMENTS: Array<{ id: string; ko: string; vi: string }> = [
  { id: 'arc_passport', ko: '외국인등록증 또는 여권 사본', vi: 'Thẻ cư trú (ARC) hoặc bản sao Hộ chiếu' },
  { id: 'medical_bill', ko: '진료비 계산서·영수증 및 진료비 세부내역서', vi: 'Hóa đơn và bảng kê chi tiết viện phí' },
  { id: 'medical_cert', ko: '진단서 또는 의사 소견서 (상병코드 포함)', vi: 'Giấy chẩn đoán hoặc nhận xét của bác sĩ' },
  { id: 'income_proof', ko: '근로계약서, 급여명세서 또는 통장 거래내역(소득 확인)', vi: 'Hợp đồng lao động, bảng lương hoặc sao kê thu nhập' },
  { id: 'unpaid_wage_doc', ko: '임금체불 확인원 / 체불 진정 접수증 (해당 시)', vi: 'Giấy xác nhận nợ lương / đơn khiếu nại (nếu có)' },
  { id: 'industrial_form', ko: '산재 요양급여 신청서 및 재해발생 경위서 (업무상 재해 시)', vi: 'Đơn yêu cầu bảo hiểm tai nạn lao động (nếu tai nạn khi làm việc)' },
];

export function matchFinancialPrograms(params: {
  patient: Patient;
  estimatedMedicalCost: number;
  monthlyIncome: number;
  householdSize: number;
  unpaidWages: boolean;
  workRelatedInjury: boolean;
}): SupportProgramItem[] {
  const { patient, estimatedMedicalCost, monthlyIncome, unpaidWages, workRelatedInjury } = params;
  const programs: SupportProgramItem[] = [];

  if (workRelatedInjury || patient.hasIndustrialInsurance) {
    programs.push({
      id: 'industrial_accident',
      titleKo: '산재보험 요양급여 및 휴업급여 안내',
      titleVi: 'Bảo hiểm Tai nạn Lao động (Chi phí điều trị & trợ cấp nghỉ việc)',
      descriptionKo:
        '업무 중 부상 또는 작업 환경 관련 질병인 경우 체류자격과 무관하게 근로복지공단 산재보험 신청 가능성을 검토할 수 있습니다.',
      descriptionVi:
        'Nếu bị thương hoặc mắc bệnh do công việc, có thể xem xét đăng ký bảo hiểm tai nạn lao động bất kể tình trạng thị thực.',
      eligibilityReasonKo: workRelatedInjury
        ? '작업 관련 손상/증상이 체크되어 우선 검토 대상입니다.'
        : '산재보험 가입 상태로 확인되었습니다.',
      eligibilityReasonVi: workRelatedInjury
        ? 'Đã đánh dấu liên quan đến tai nạn/bệnh nghề nghiệp.'
        : 'Đã đăng ký bảo hiểm tai nạn lao động.',
      priority: 'high',
      requiredDocs: ['arc_passport', 'medical_cert', 'industrial_form'],
    });
  }

  if (patient.hasHealthInsurance) {
    programs.push({
      id: 'nhis_coverage',
      titleKo: '국민건강보험 본인부담금 경감 및 재난적 의료비 지원',
      titleVi: 'Giảm đồng chi trả BHYT & Hỗ trợ chi phí y tế thảm họa',
      descriptionKo:
        '건강보험 적용 진료에 더해 과도한 의료비 발생 시 재난적 의료비 지원(기준 중위소득 및 의료비 부담 비율 기준)을 검토할 수 있습니다.',
      descriptionVi:
        'Áp dụng giảm trừ BHYT và xem xét hỗ trợ chi phí y tế lớn vượt khả năng chi trả.',
      eligibilityReasonKo:
        estimatedMedicalCost >= 1000000
          ? `예상 의료비(${estimatedMedicalCost.toLocaleString()}원)가 커서 재난적 의료비 지원 검토 권장`
          : '건강보험 가입자로 급여 항목 보장 가능',
      eligibilityReasonVi: 'Người tham gia BHYT Hàn Quốc, có thể xem xét hỗ trợ bổ sung nếu viện phí cao.',
      priority: estimatedMedicalCost >= 1000000 ? 'high' : 'medium',
      requiredDocs: ['arc_passport', 'medical_bill', 'income_proof'],
    });
  } else {
    programs.push({
      id: 'foreign_vulnerable_medical',
      titleKo: '외국인근로자 등 소외계층 의료서비스 지원사업',
      titleVi: 'Chương trình Hỗ trợ Y tế cho Lao động Nước ngoài không có BHYT',
      descriptionKo:
        '건강보험 미가입 또는 사각지대 외국인 노동자를 대상으로 지정 의료기관 입원·수술비 일부를 지원하는 사업입니다.',
      descriptionVi:
        'Hỗ trợ một phần chi phí nhập viện và phẫu thuật tại cơ sở y tế chỉ định cho lao động nước ngoài chưa có BHYT.',
      eligibilityReasonKo: '건강보험 미가입 상태로 확인되어 공공의료 지원사업 연계 검토가 필요합니다.',
      eligibilityReasonVi: 'Chưa tham gia BHYT, cần xem xét kết nối chương trình hỗ trợ y tế công.',
      priority: 'high',
      requiredDocs: ['arc_passport', 'medical_cert', 'medical_bill', 'income_proof'],
    });
  }

  if (unpaidWages || monthlyIncome <= 2200000 || estimatedMedicalCost >= 500000) {
    programs.push({
      id: 'emergency_welfare',
      titleKo: '긴급복지 의료지원 (보건복지부 129) 및 지자체·병원 사회사업팀 연계',
      titleVi: 'Hỗ trợ Y tế Khẩn cấp (129) & Phòng Công tác Xã hội Bệnh viện',
      descriptionKo:
        '임금체불이나 갑작스러운 질병·부상으로 생계 및 의료비 감당이 어려운 경우 긴급의료비 및 민간·종교단체 의료비 후원을 연계합니다.',
      descriptionVi:
        'Hỗ trợ viện phí khẩn cấp khi gặp khó khăn tài chính đột xuất hoặc bị nợ lương.',
      eligibilityReasonKo: unpaidWages
        ? '임금체불 사실이 확인되어 긴급 지원 및 1577-0071 노동 상담 병행 권장'
        : `월 소득(${monthlyIncome.toLocaleString()}원) 대비 의료비 부담 고려 필요`,
      eligibilityReasonVi: unpaidWages
        ? 'Có tình trạng nợ lương, khuyến nghị liên hệ 129 và 1577-0071.'
        : 'Thu nhập hàng tháng thấp so với chi phí điều trị dự kiến.',
      priority: 'high',
      requiredDocs: ['arc_passport', 'medical_bill', 'income_proof', ...(unpaidWages ? ['unpaid_wage_doc'] : [])],
    });
  }

  programs.push({
    id: 'ngo_free_clinic',
    titleKo: '외국인노동자 지원센터·무료진료소 및 병원 사회사업팀 자선기금',
    titleVi: 'Trung tâm Hỗ trợ Lao động Nước ngoài & Quỹ từ thiện Bệnh viện',
    descriptionKo:
      '체류 자격과 무관하게 통역 지원, 외래 약제비, 사회복지 상담을 연계받을 수 있습니다.',
    descriptionVi:
      'Hỗ trợ thông dịch, thuốc ngoại trú và tư vấn xã hội bất kể tình trạng cư trú.',
    eligibilityReasonKo: '모든 베트남 국적 근로자 대상 참고 안내 항목입니다.',
    eligibilityReasonVi: 'Thông tin tham khảo cho tất cả lao động Việt Nam.',
    priority: 'reference',
    requiredDocs: ['arc_passport', 'medical_bill'],
  });

  return programs;
}

export function generateVisualMockSummary(obs: {
  bodyPartLabelKo: string;
  bodyPartLabelVi: string;
  observationTypes: string[];
  observationNotes: string;
  hasPhoto: boolean;
}): string {
  const typeLabels = obs.observationTypes
    .map((id) => {
      const found = [
        { id: 'wound', ko: '상처/열상' },
        { id: 'bruise', ko: '멍/혈종' },
        { id: 'swelling', ko: '부종/부어오름' },
        { id: 'rash', ko: '발진/두드러기' },
        { id: 'burn', ko: '화상/물집' },
        { id: 'redness', ko: '발적/열감' },
        { id: 'discharge', ko: '고름/진물' },
      ].find((t) => t.id === id);
      return found ? found.ko : id;
    })
    .join(', ');

  return `[개발용 예시 AI 시각 요약 — 실API 미연동] 선택 부위(${obs.bodyPartLabelKo} / ${obs.bodyPartLabelVi})에서 ${
    typeLabels || '특이 소견 미선택'
  } 관찰이 기록되었습니다. ${obs.hasPhoto ? '환부 사진이 첨부되어 날짜별 경과 비교가 가능합니다.' : '사진은 아직 첨부되지 않았습니다.'} ${
    obs.observationNotes ? `관찰 메모: "${obs.observationNotes}".` : ''
  } ※ 주의: 사진과 시각 요약만으로 질병을 확정할 수 없으며, 반드시 의료진의 직접 시진·촉진 평가가 필요합니다.`;
}

function mapPainTypeLabels(ids: string[]): string[] {
  return ids.map((id) => {
    const found = PAIN_TYPES.find((p) => p.id === id);
    return found ? `${found.ko}(${found.vi})` : id;
  });
}

function mapBodyPartLabels(ids: string[]): string[] {
  return ids.map((id) => {
    const found = BODY_PARTS.find((b) => b.id === id);
    return found ? `${found.ko}(${found.vi})` : id;
  });
}

function mapAccompanyingLabels(ids: string[]): string[] {
  return ids.map((id) => {
    const found = ACCOMPANYING_SYMPTOMS.find((s) => s.id === id);
    return found ? `${found.ko}(${found.vi})` : id;
  });
}

function mapRedFlagLabels(ids: string[]): string[] {
  return ids.map((id) => {
    const found = RED_FLAG_SYMPTOMS.find((r) => r.id === id);
    return found ? `${found.ko}(${found.vi})` : id;
  });
}

export async function generateAiComprehensiveAnalysis(params: {
  patient: Patient;
  painAssessments: PainAssessment[];
  visualObservations: VisualObservation[];
  translations: TranslationEntry[];
  financialAssessments: FinancialAssessment[];
  geminiApiKey?: string;
}): Promise<AiComprehensiveAnalysis> {
  const { patient, painAssessments, visualObservations, translations, financialAssessments, geminiApiKey } = params;

  const latestPain = painAssessments[0];
  const latestVisual = visualObservations[0];
  const latestFinancial = financialAssessments[0];

  const triage = latestPain
    ? evaluatePainAndTriage({
        nrsScore: latestPain.nrsScore,
        redFlagSymptoms: latestPain.redFlagSymptoms,
        accompanyingSymptoms: latestPain.accompanyingSymptoms,
      })
    : {
        recommendedLevel: 'outpatient' as CareLevel,
        summaryKo: '등록된 통증 평가가 아직 없습니다. 초기 문진 및 의료진 확인이 필요합니다.',
        summaryVi: 'Chưa có đánh giá đau. Cần thăm hỏi ban đầu và xác nhận của nhân viên y tế.',
        staffReviewRequired: true,
      };

  const basePrograms = latestFinancial
    ? latestFinancial.eligiblePrograms.map((p) => `${p.titleKo} (${p.eligibilityReasonKo})`)
    : [
        patient.hasIndustrialInsurance
          ? '산재보험 가입 확인 — 작업 관련 여부 확인 시 요양급여 검토 가능'
          : '업무 중 부상 시 산재보험 적용 가능성 확인 필요',
        patient.hasHealthInsurance
          ? '국민건강보험 적용 확인 — 과다 의료비 시 재난적 의료비 지원 검토'
          : '건강보험 미가입 — 외국인근로자 등 소외계층 의료지원 및 긴급복지(129) 검토',
      ];

  const symptomsList: string[] = [];
  if (latestPain) {
    symptomsList.push(`통증 강도(NRS): ${latestPain.nrsScore} / 10점`);
    if (latestPain.bodyParts.length > 0) {
      symptomsList.push(`통증 부위: ${mapBodyPartLabels(latestPain.bodyParts).join(', ')}`);
    }
    if (latestPain.painTypes.length > 0) {
      symptomsList.push(`통증 양상: ${mapPainTypeLabels(latestPain.painTypes).join(', ')}`);
    }
    if (latestPain.accompanyingSymptoms.length > 0) {
      symptomsList.push(`동반 증상: ${mapAccompanyingLabels(latestPain.accompanyingSymptoms).join(', ')}`);
    }
    if (latestPain.redFlagSymptoms.length > 0) {
      symptomsList.push(`⚠ 위험 증상: ${mapRedFlagLabels(latestPain.redFlagSymptoms).join(', ')}`);
    }
  } else {
    symptomsList.push('아직 통증 척도(NRS) 평가가 입력되지 않았습니다.');
  }

  if (latestVisual) {
    symptomsList.push(
      `시각적 관찰(${latestVisual.bodyPartLabelKo}): ${latestVisual.observationTypes.join(', ') || '기록됨'} / ${
        latestVisual.observationNotes || '메모 없음'
      }`
    );
  }

  const unconfirmedTranslations = translations.filter((t) => t.isImportantExplanation && (!t.patientConfirmed || !t.staffConfirmed));

  const staffCheckpoints = [
    '통증 점수(NRS) 단독 판단 금지: 위험 증상 유무 및 활력징후(혈압·맥박·체온·산소포화도)를 직접 측정해 주세요.',
    `복용 약물(${patient.currentMedications || '미입력'}) 및 알레르기(${patient.allergies || '미입력'}) 재확인 필요.`,
    latestVisual
      ? '첨부된 환부 사진은 참고 자료일 뿐이므로 의료진이 직접 환부를 시진·촉진해 주세요.'
      : '필요시 인체 그림 및 환부 사진 촬영 동의 여부를 확인하세요.',
    unconfirmedTranslations.length > 0
      ? `중요 의료 설명 중 양방향 확인 미완료 건이 ${unconfirmedTranslations.length}건 있습니다.`
      : '중요 의료 설명에 대한 환자-의료진 이해도 확인을 유지해 주세요.',
    latestFinancial?.workRelatedInjury
      ? '작업 중 발생 손상 가능성이 있으므로 초진 차트에 재해 경위를 명확히 기록해 주세요.'
      : '근무 중 증상 악화 또는 산업재해 연관성 여부를 문진 시 재확인해 주세요.',
  ];

  const additionalQuestions = [
    {
      ko: '현재 증상이 일하시는 작업 환경(화학물질, 중량물, 기계 등)과 관련이 있나요?',
      vi: 'Triệu chứng hiện tại có liên quan đến môi trường làm việc (hóa chất, vật nặng, máy móc) không?',
    },
    {
      ko: '어지러움, 호흡곤란, 가슴 통증 등 갑작스럽게 악화되는 증상이 있나요?',
      vi: 'Bạn có triệu chứng nào nặng lên đột ngột như chóng mặt, khó thở hoặc đau ngực không?',
    },
    {
      ko: '비자 체류 기간이나 사업장 문제로 병원 방문을 미루고 계신 부분은 없나요?',
      vi: 'Bạn có gặp khó khăn về thời hạn thị thực hay nơi làm việc khiến việc đi khám bị trì hoãn không?',
    },
  ];

  const careMeta = CARE_LEVEL_META[triage.recommendedLevel];

  const patientGuideVietnamese = [
    `Xin chào ${patient.fullName} (Mã bệnh nhân: ${patient.patientCode}).`,
    `1. Tình trạng hiện tại: ${triage.summaryVi}`,
    `2. Mức độ khám khuyến nghị: ${careMeta.vi} — ${careMeta.guidanceVi}`,
    `3. Lưu ý quan trọng: Kết quả AI chỉ mang tính hỗ trợ, KHÔNG phải chẩn đoán hay đơn thuốc. Bác sĩ sẽ kiểm tra trực tiếp cho bạn.`,
    `4. Hỗ trợ viện phí & tư vấn: ${basePrograms.join(' / ')}`,
    `5. Tổng đài hỗ trợ tiếng Việt: Y tế khẩn cấp (129), Cư trú/Thủ tục (1345), Lao động/Tai nạn lao động (1577-0071).`,
  ].join('\n');

  const staffComprehensiveReport = [
    `[MEDI BRIDGE 의료진 종합 판단 보조 보고서]`,
    `- 환자: ${patient.fullName} (${patient.patientCode}) / ${patient.gender === 'male' ? '남' : '여'} / ${patient.birthDate}`,
    `- 체류/직종: ${patient.visaType || '미확인'} (만료: ${patient.visaExpiry || '미입력'}) / ${patient.occupation || '미입력'}`,
    `- 보험 현황: 건강보험(${patient.hasHealthInsurance ? '가입' : '미가입'}), 산재보험(${patient.hasIndustrialInsurance ? '가입' : '미가입'})`,
    `- 임상 평가 요약: ${triage.summaryKo}`,
    `- 권장 진료 수준: ${careMeta.ko}`,
    `- 과거병력/약물/알레르기: ${patient.pastMedicalHistory || '없음'} / ${patient.currentMedications || '없음'} / ${patient.allergies || '없음'}`,
    `- 사회·경제적 지원 검토: ${basePrograms.join('; ')}`,
    `- AI 보조 고지: 본 분석은 의료진의 판단을 보조하기 위한 참고 자료이며 진단 및 처방 행위를 대신하지 않습니다.`,
  ].join('\n');

  // 실제 Gemini API 키가 설정된 경우 실시간 호출 시도 (실패 시 안전하게 로컬 구조화 분석으로 폴백)
  if (geminiApiKey && geminiApiKey.trim().length > 10) {
    try {
      const prompt = `당신은 한국의 의료기관에서 베트남 국적 외국인 노동자의 진료를 돕는 의료 AI 보조 시스템입니다.
절대로 진단이나 처방을 내리지 말고, 의료진의 판단을 보조하는 정보만 작성하세요.
환자 정보: ${staffComprehensiveReport}
주요 증상: ${symptomsList.join('; ')}
다음 JSON 형식으로만 응답하세요:
{
  "currentStatusSummary": "한국어 요약",
  "patientGuideVietnamese": "베트남어 환자 안내문",
  "staffComprehensiveReport": "의료진용 종합 보고서"
}`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          geminiApiKey.trim()
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );

      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          return {
            id: `ai-${Date.now()}`,
            patientId: patient.id,
            isMockAi: false,
            disclaimerKo:
              'AI는 의학적 진단 및 처방을 수행하지 않으며, 의료진의 종합 판단을 보조하는 참고 자료만 제공합니다.',
            disclaimerVi:
              'AI không chẩn đoán hoặc kê đơn; thông tin chỉ hỗ trợ nhân viên y tế tham khảo.',
            currentStatusSummary: parsed.currentStatusSummary || triage.summaryKo,
            mainSymptomsSummary: symptomsList,
            staffCheckpoints,
            recommendedCareGuidance: {
              level: triage.recommendedLevel,
              reason: careMeta.guidanceKo,
            },
            additionalQuestions,
            eligibleFinancialPrograms: basePrograms,
            counselingContacts: COUNSELING_AGENCIES.map((c) => ({
              name: `${c.nameKo} (${c.nameVi})`,
              phone: c.phone,
              note: c.roleKo,
            })),
            patientGuideVietnamese: parsed.patientGuideVietnamese || patientGuideVietnamese,
            staffComprehensiveReport: parsed.staffComprehensiveReport || staffComprehensiveReport,
            createdAt: new Date().toISOString(),
          };
        }
      }
    } catch {
      // Fall through to structured local analysis with explicit mock badge
    }
  }

  return {
    id: `ai-${Date.now()}`,
    patientId: patient.id,
    isMockAi: true,
    disclaimerKo:
      'AI는 진단 및 처방을 하지 않고 의료진의 판단을 보조하는 역할만 수행합니다. (현재 외부 AI API 미연동 상태로 환자 기록 기반 구조화 예시 분석이 표시됩니다.)',
    disclaimerVi:
      'AI không đưa ra chẩn đoán hoặc đơn thuốc mà chỉ hỗ trợ bác sĩ tham khảo. (Chế độ phân tích mẫu cục bộ do chưa kết nối API bên ngoài.)',
    currentStatusSummary: `${patient.fullName}(${patient.patientCode}) 환자는 현재 ${
      latestPain ? `NRS ${latestPain.nrsScore}점의 통증` : '통증 미입력 상태'
    } 및 ${latestVisual ? `${latestVisual.bodyPartLabelKo} 시각적 소견` : '시각 기록 대기'}가 확인되며, ${careMeta.ko} 단계로 분류되었습니다.`,
    mainSymptomsSummary: symptomsList,
    staffCheckpoints,
    recommendedCareGuidance: {
      level: triage.recommendedLevel,
      reason: careMeta.guidanceKo,
    },
    additionalQuestions,
    eligibleFinancialPrograms: basePrograms,
    counselingContacts: COUNSELING_AGENCIES.map((c) => ({
      name: `${c.nameKo} (${c.nameVi})`,
      phone: c.phone,
      note: `${c.roleKo} | ${c.hoursKo}`,
    })),
    patientGuideVietnamese,
    staffComprehensiveReport,
    createdAt: new Date().toISOString(),
  };
}
