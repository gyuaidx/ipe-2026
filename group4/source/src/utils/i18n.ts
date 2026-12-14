import type { LanguageMode, MenuId, RolePermission, SavedPhrase, UserRole } from '../types';

export interface BilingualText {
  ko: string;
  vi: string;
}

export function formatBilingual(text: BilingualText, lang: LanguageMode): string {
  if (lang === 'ko') return text.ko;
  if (lang === 'vi') return text.vi;
  return `${text.ko} / ${text.vi}`;
}

export const MENU_LABELS: Record<MenuId, BilingualText> = {
  dashboard: { ko: '대시보드', vi: 'Bảng điều khiển' },
  register: { ko: '환자 등록', vi: 'Đăng ký bệnh nhân' },
  patients: { ko: '환자 목록', vi: 'Danh sách bệnh nhân' },
  pain: { ko: '통증 분석', vi: 'Phân tích cơn đau' },
  visual: { ko: '시각적 상태 확인', vi: 'Kiểm tra trực quan' },
  translate: { ko: '번역 시스템', vi: 'Hệ thống phiên dịch' },
  financial: { ko: '의료비 지원', vi: 'Hỗ trợ viện phí' },
  'ai-analysis': { ko: 'AI 종합 분석', vi: 'Phân tích tổng hợp AI' },
  reports: { ko: '보고서 관리', vi: 'Quản lý báo cáo' },
  settings: { ko: '설정', vi: 'Cài đặt' },
};

export const ROLE_PERMISSIONS: Record<UserRole, RolePermission> = {
  doctor: {
    role: 'doctor',
    labelKo: '의료진 (의사)',
    labelVi: 'Bác sĩ',
    canViewUnmaskedPii: true,
    canEditPatient: true,
    canConfirmMedicalReview: true,
    canManageFinancial: true,
    canExportReport: true,
    canAccessSettings: true,
  },
  nurse: {
    role: 'nurse',
    labelKo: '간호사',
    labelVi: 'Điều dưỡng',
    canViewUnmaskedPii: true,
    canEditPatient: true,
    canConfirmMedicalReview: true,
    canManageFinancial: false,
    canExportReport: true,
    canAccessSettings: false,
  },
  social_worker: {
    role: 'social_worker',
    labelKo: '의료사회복지사',
    labelVi: 'Nhân viên công tác xã hội',
    canViewUnmaskedPii: true,
    canEditPatient: false,
    canConfirmMedicalReview: false,
    canManageFinancial: true,
    canExportReport: true,
    canAccessSettings: false,
  },
  interpreter: {
    role: 'interpreter',
    labelKo: '의료 통역사',
    labelVi: 'Phiên dịch viên y tế',
    canViewUnmaskedPii: false,
    canEditPatient: false,
    canConfirmMedicalReview: false,
    canManageFinancial: false,
    canExportReport: false,
    canAccessSettings: false,
  },
  patient: {
    role: 'patient',
    labelKo: '환자 (본인)',
    labelVi: 'Bệnh nhân',
    canViewUnmaskedPii: false,
    canEditPatient: false,
    canConfirmMedicalReview: false,
    canManageFinancial: false,
    canExportReport: false,
    canAccessSettings: false,
  },
};

export const PAIN_TYPES: Array<{ id: string; ko: string; vi: string }> = [
  { id: 'stabbing', ko: '찌르는 듯한 통증', vi: 'Đau nhói như kim châm' },
  { id: 'throbbing', ko: '욱신거리는 통증', vi: 'Đau nhức từng cơn' },
  { id: 'burning', ko: '타는 듯한 통증', vi: 'Đau rát bỏng' },
  { id: 'squeezing', ko: '쥐어짜는/조이는 통증', vi: 'Đau thắt / bóp nghẹt' },
  { id: 'dull', ko: '묵직하고 둔한 통증', vi: 'Đau âm ỉ, nặng nề' },
  { id: 'tingling', ko: '저리거나 찌릿한 통증', vi: 'Tê bì / châm chích' },
  { id: 'tearing', ko: '찢어지는 듯한 통증', vi: 'Đau như xé' },
];

export const ACCOMPANYING_SYMPTOMS: Array<{ id: string; ko: string; vi: string }> = [
  { id: 'fever', ko: '발열/오한', vi: 'Sốt / ớn lạnh' },
  { id: 'nausea', ko: '메스꺼움/구토', vi: 'Buồn nôn / nôn' },
  { id: 'dizziness', ko: '어지러움', vi: 'Chóng mặt' },
  { id: 'swelling', ko: '부기(부종)', vi: 'Sưng tấy' },
  { id: 'fatigue', ko: '극심한 피로감', vi: 'Mệt mỏi kiệt sức' },
  { id: 'cough', ko: '기침/가래', vi: 'Ho / có đờm' },
  { id: 'insomnia', ko: '통증으로 수면 불가', vi: 'Mất ngủ do đau' },
  { id: 'appetite_loss', ko: '식욕 저하', vi: 'Chán ăn' },
];

export const RED_FLAG_SYMPTOMS: Array<{ id: string; ko: string; vi: string }> = [
  { id: 'chest_pain', ko: '가슴 통증 또는 압박감', vi: 'Đau tức hoặc đè nặng vùng ngực' },
  { id: 'dyspnea', ko: '숨이 차거나 호흡 곤란', vi: 'Khó thở, hụt hơi' },
  { id: 'consciousness', ko: '의식 저하 또는 실신', vi: 'Lơ mơ, suy giảm ý thức hoặc ngất xỉu' },
  { id: 'high_fever', ko: '38.5도 이상 고열', vi: 'Sốt cao trên 38.5°C' },
  { id: 'heavy_bleeding', ko: '멈추지 않는 다량 출혈', vi: 'Chảy máu nhiều không cầm được' },
  { id: 'paralysis', ko: '팔다리 마비 또는 말 어눌함', vi: 'Yếu liệt tay chân hoặc nói ngọng' },
  { id: 'severe_trauma', ko: '작업 중 중대 외상/추락/압착', vi: 'Chấn thương nặng khi lao động / ngã / đè ép' },
];

export const OBSERVATION_TYPES: Array<{ id: string; ko: string; vi: string }> = [
  { id: 'wound', ko: '상처/열상', vi: 'Vết thương hở / vết rách' },
  { id: 'bruise', ko: '멍/혈종', vi: 'Vết bầm tím / tụ máu' },
  { id: 'swelling', ko: '부종/부어오름', vi: 'Sưng phù' },
  { id: 'rash', ko: '발진/두드러기', vi: 'Phát ban / nổi mề đay' },
  { id: 'burn', ko: '화상/물집', vi: 'Bỏng / phồng rộp' },
  { id: 'redness', ko: '발적/열감', vi: 'Đỏ da / nóng rát' },
  { id: 'discharge', ko: '고름/진물', vi: 'Chảy mủ / dịch tiết' },
];

export const BODY_PARTS: Array<{
  id: string;
  view: 'front' | 'back' | 'both';
  ko: string;
  vi: string;
}> = [
  { id: 'head', view: 'both', ko: '머리 / 안면', vi: 'Đầu / Mặt' },
  { id: 'neck', view: 'both', ko: '목 / 경추', vi: 'Cổ / Gáy' },
  { id: 'chest', view: 'front', ko: '가슴 (흉부)', vi: 'Ngực' },
  { id: 'upper_back', view: 'back', ko: '등 상부', vi: 'Lưng trên' },
  { id: 'abdomen', view: 'front', ko: '복부 (배)', vi: 'Bụng' },
  { id: 'lower_back', view: 'back', ko: '허리 (요추)', vi: 'Thắt lưng' },
  { id: 'left_shoulder_arm', view: 'both', ko: '왼팔 / 어깨', vi: 'Vai / Cánh tay trái' },
  { id: 'right_shoulder_arm', view: 'both', ko: '오른팔 / 어깨', vi: 'Vai / Cánh tay phải' },
  { id: 'left_hand', view: 'both', ko: '왼손 / 손목', vi: 'Bàn tay / Cổ tay trái' },
  { id: 'right_hand', view: 'both', ko: '오른손 / 손목', vi: 'Bàn tay / Cổ tay phải' },
  { id: 'pelvis', view: 'front', ko: '골반 / 하복부', vi: 'Vùng chậu / Bụng dưới' },
  { id: 'buttocks', view: 'back', ko: '둔부 (엉덩이)', vi: 'Vùng mông' },
  { id: 'left_leg', view: 'both', ko: '왼쪽 다리 / 무릎', vi: 'Chân / Đầu gối trái' },
  { id: 'right_leg', view: 'both', ko: '오른쪽 다리 / 무릎', vi: 'Chân / Đầu gối phải' },
  { id: 'left_foot', view: 'both', ko: '왼발 / 발목', vi: 'Bàn chân / Cổ chân trái' },
  { id: 'right_foot', view: 'both', ko: '오른발 / 발목', vi: 'Bàn chân / Cổ chân phải' },
];

export const DEFAULT_SAVED_PHRASES: SavedPhrase[] = [
  {
    id: 'p-1',
    category: 'symptom',
    ko: '어디가 가장 아프신가요? 손으로 짚어 주세요.',
    vi: 'Bạn đau nhất ở đâu? Xin hãy chỉ tay vào vị trí đó.',
  },
  {
    id: 'p-2',
    category: 'symptom',
    ko: '통증은 언제부터 시작되었나요?',
    vi: 'Cơn đau bắt đầu từ khi nào?',
  },
  {
    id: 'p-3',
    category: 'triage',
    ko: '일하다가 다치셨나요? 산재보험 적용 여부를 확인하겠습니다.',
    vi: 'Bạn có bị thương khi đang làm việc không? Chúng tôi sẽ kiểm tra khả năng áp dụng bảo hiểm tai nạn lao động.',
  },
  {
    id: 'p-4',
    category: 'medication',
    ko: '현재 드시는 약이나 약물 알레르기가 있나요?',
    vi: 'Hiện tại bạn có đang uống thuốc gì hoặc bị dị ứng thuốc nào không?',
  },
  {
    id: 'p-5',
    category: 'consent',
    ko: '진료 기록과 환부 사진은 환자 동의하에 암호화되어 안전하게 보호됩니다.',
    vi: 'Hồ sơ khám bệnh và hình ảnh vùng tổn thương được mã hóa và bảo mật an toàn theo sự đồng ý của bạn.',
  },
  {
    id: 'p-6',
    category: 'financial',
    ko: '의료비 부담이 크시면 병원 사회사업팀 및 129·1345·1577-0071 상담을 연결해 드립니다.',
    vi: 'Nếu gặp khó khăn về viện phí, chúng tôi sẽ kết nối bạn với phòng công tác xã hội và tổng đài 129, 1345, 1577-0071.',
  },
  {
    id: 'p-7',
    category: 'triage',
    ko: '숨이 차거나 가슴이 아프면 즉시 의료진에게 말씀해 주세요.',
    vi: 'Nếu bạn cảm thấy khó thở hoặc đau ngực, xin hãy báo ngay cho nhân viên y tế.',
  },
  {
    id: 'p-8',
    category: 'medication',
    ko: '이 안내문은 참고용이며 최종 진단과 처방은 담당 의사의 진찰을 통해 결정됩니다.',
    vi: 'Hướng dẫn này chỉ mang tính tham khảo; chẩn đoán và đơn thuốc cuối cùng do bác sĩ phụ trách quyết định sau khi thăm khám.',
  },
];

/**
 * 한-베 의료 전문용어 사전 (로컬 번역기 및 용어 하이라이트 지원)
 */
export const MEDICAL_GLOSSARY: Array<{ ko: string; vi: string; category: string }> = [
  { ko: '통증', vi: 'cơn đau / đau', category: '증상' },
  { ko: '두통', vi: 'đau đầu', category: '증상' },
  { ko: '복통', vi: 'đau bụng', category: '증상' },
  { ko: '흉통', vi: 'đau ngực', category: '증상' },
  { ko: '요통', vi: 'đau thắt lưng', category: '증상' },
  { ko: '호흡곤란', vi: 'khó thở', category: '응급' },
  { ko: '발열', vi: 'sốt', category: '증상' },
  { ko: '고열', vi: 'sốt cao', category: '응급' },
  { ko: '어지러움', vi: 'chóng mặt', category: '증상' },
  { ko: '구토', vi: 'nôn mửa', category: '증상' },
  { ko: '부종', vi: 'sưng phù', category: '시각' },
  { ko: '출혈', vi: 'chảy máu', category: '응급' },
  { ko: '상처', vi: 'vết thương', category: '시각' },
  { ko: '골절', vi: 'gãy xương', category: '진료' },
  { ko: '염좌', vi: 'bong gân', category: '진료' },
  { ko: '화상', vi: 'bỏng', category: '시각' },
  { ko: '발진', vi: 'phát ban', category: '시각' },
  { ko: '알레르기', vi: 'dị ứng', category: '문진' },
  { ko: '고혈압', vi: 'tăng huyết áp', category: '병력' },
  { ko: '당뇨병', vi: 'bệnh tiểu đường', category: '병력' },
  { ko: '혈압', vi: 'huyết áp', category: '검사' },
  { ko: '혈액검사', vi: 'xét nghiệm máu', category: '검사' },
  { ko: '엑스레이', vi: 'chụp X-quang', category: '검사' },
  { ko: '응급실', vi: 'phòng cấp cứu', category: '진료' },
  { ko: '외래진료', vi: 'khám ngoại trú', category: '진료' },
  { ko: '입원', vi: 'nhập viện', category: '진료' },
  { ko: '수술', vi: 'phẫu thuật', category: '진료' },
  { ko: '처방전', vi: 'đơn thuốc', category: '약물' },
  { ko: '진통제', vi: 'thuốc giảm đau', category: '약물' },
  { ko: '항생제', vi: 'thuốc kháng sinh', category: '약물' },
  { ko: '건강보험', vi: 'bảo hiểm y tế', category: '지원' },
  { ko: '산재보험', vi: 'bảo hiểm tai nạn lao động', category: '지원' },
  { ko: '임금체불', vi: 'nợ lương / chậm trả lương', category: '지원' },
  { ko: '사회사업팀', vi: 'phòng công tác xã hội', category: '지원' },
  { ko: '진단서', vi: 'giấy chẩn đoán y khoa', category: '서류' },
  { ko: '소견서', vi: 'giấy nhận xét của bác sĩ', category: '서류' },
  { ko: '영수증', vi: 'hóa đơn viện phí', category: '서류' },
  { ko: '외국인등록증', vi: 'thẻ cư trú người nước ngoài (ARC)', category: '서류' },
];

/**
 * 로컬 내장 한-베 의료 번역 보조 엔진 (실제 API 미연동 시 개발용 예시 번역임을 명시)
 */
export function translateLocallyWithGlossary(
  text: string,
  direction: 'ko-vi' | 'vi-ko',
  customPhrases: SavedPhrase[] = []
): { translatedText: string; matchedTerms: Array<{ ko: string; vi: string }>; exactPhraseMatch: boolean } {
  const trimmed = text.trim();
  if (!trimmed) {
    return { translatedText: '', matchedTerms: [], exactPhraseMatch: false };
  }

  const allPhrases = [...DEFAULT_SAVED_PHRASES, ...customPhrases];
  const exact = allPhrases.find((p) =>
    direction === 'ko-vi'
      ? p.ko.toLowerCase() === trimmed.toLowerCase()
      : p.vi.toLowerCase() === trimmed.toLowerCase()
  );

  if (exact) {
    return {
      translatedText: direction === 'ko-vi' ? exact.vi : exact.ko,
      matchedTerms: [],
      exactPhraseMatch: true,
    };
  }

  const matchedTerms: Array<{ ko: string; vi: string }> = [];
  let working = trimmed;

  for (const term of MEDICAL_GLOSSARY) {
    if (direction === 'ko-vi' && trimmed.includes(term.ko)) {
      matchedTerms.push({ ko: term.ko, vi: term.vi });
      working = working.replaceAll(term.ko, `[${term.vi}]`);
    } else if (direction === 'vi-ko') {
      const viVariants = term.vi.split('/').map((s) => s.trim().toLowerCase());
      const foundVariant = viVariants.find((v) => v.length >= 2 && trimmed.toLowerCase().includes(v));
      if (foundVariant) {
        matchedTerms.push({ ko: term.ko, vi: term.vi });
        const regex = new RegExp(foundVariant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        working = working.replace(regex, `[${term.ko}]`);
      }
    }
  }

  if (matchedTerms.length > 0) {
    const header =
      direction === 'ko-vi'
        ? '[의료용어 치환 예시 번역 — 실API 미연동]'
        : '[Bản dịch mẫu theo thuật ngữ y tế — Chưa kết nối API thực]';
    return {
      translatedText: `${header}\n${working}`,
      matchedTerms,
      exactPhraseMatch: false,
    };
  }

  const fallbackPrefix =
    direction === 'ko-vi'
      ? '[개발용 예시 번역 — Gemini API 키 설정 시 전체 문장 실시간 번역 지원]\n원문(KO): '
      : '[Bản dịch mẫu phát triển — Nhập API Key trong Cài đặt để dịch toàn câu]\nNguyên văn(VI): ';

  return {
    translatedText: `${fallbackPrefix}${trimmed}`,
    matchedTerms: [],
    exactPhraseMatch: false,
  };
}
