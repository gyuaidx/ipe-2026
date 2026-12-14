-- MEDI BRIDGE: Supabase PostgreSQL Schema
-- 환자 개인정보 테이블과 의료·통증·시각관찰·번역·경제지원·보고서 테이블을 분리하여 관리합니다.

-- 1. 환자 인적사항 테이블 (민감 개인정보)
CREATE TABLE IF NOT EXISTS public.patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_code TEXT UNIQUE NOT NULL, -- 예: MB-2026-0001
  full_name TEXT NOT NULL,
  birth_date DATE NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'other')),
  nationality TEXT NOT NULL DEFAULT 'Vietnam',
  phone_encrypted TEXT NOT NULL, -- 클라이언트/서버 암호화된 연락처
  address_encrypted TEXT NOT NULL, -- 암호화된 거주지
  workplace_encrypted TEXT, -- 암호화된 직장명
  occupation TEXT,
  visa_type TEXT, -- E-9, H-2, E-7, F-2, 미등록 등
  visa_expiry DATE,
  has_health_insurance BOOLEAN NOT NULL DEFAULT false,
  has_industrial_insurance BOOLEAN NOT NULL DEFAULT false,
  past_medical_history TEXT,
  current_medications TEXT,
  allergies TEXT,
  privacy_consent BOOLEAN NOT NULL DEFAULT false,
  privacy_consent_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'in_review', 'emergency', 'completed')),
  needs_financial_consult BOOLEAN NOT NULL DEFAULT false,
  is_demo_data BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. 진료 기록 테이블 (환자 인적사항과 분리 관리)
CREATE TABLE IF NOT EXISTS public.medical_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  visit_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  chief_complaint TEXT NOT NULL,
  staff_notes TEXT,
  recommended_care_level TEXT CHECK (recommended_care_level IN ('self_care', 'outpatient', 'urgent', 'emergency')),
  reviewed_by_role TEXT,
  reviewed_by_name TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. 통증 척도(NRS) 및 증상 평가 테이블
CREATE TABLE IF NOT EXISTS public.pain_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  medical_record_id UUID REFERENCES public.medical_records(id) ON DELETE SET NULL,
  nrs_score INTEGER NOT NULL CHECK (nrs_score >= 0 AND nrs_score <= 10),
  body_parts JSONB NOT NULL DEFAULT '[]',
  onset_time TEXT,
  pain_cause TEXT,
  pain_types JSONB NOT NULL DEFAULT '[]',
  accompanying_symptoms JSONB NOT NULL DEFAULT '[]',
  red_flag_symptoms JSONB NOT NULL DEFAULT '[]',
  patient_summary TEXT,
  recommended_level TEXT NOT NULL,
  staff_review_required BOOLEAN NOT NULL DEFAULT true,
  staff_confirmed BOOLEAN NOT NULL DEFAULT false,
  staff_evaluation_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. 시각적 상태 확인 및 환부 사진 테이블 (동의 필수)
CREATE TABLE IF NOT EXISTS public.visual_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  medical_record_id UUID REFERENCES public.medical_records(id) ON DELETE SET NULL,
  body_view TEXT NOT NULL CHECK (body_view IN ('front', 'back')),
  body_part_id TEXT NOT NULL,
  body_part_label_ko TEXT NOT NULL,
  body_part_label_vi TEXT NOT NULL,
  observation_types JSONB NOT NULL DEFAULT '[]', -- 상처, 멍, 부종, 발진 등
  observation_notes TEXT,
  photo_url TEXT, -- Supabase Storage Private Bucket 경로
  photo_consent BOOLEAN NOT NULL DEFAULT false,
  photo_consent_at TIMESTAMPTZ,
  ai_visual_summary TEXT,
  is_mock_ai BOOLEAN NOT NULL DEFAULT true,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. 한-베 번역 및 양방향 확인 기록 테이블
CREATE TABLE IF NOT EXISTS public.translation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES public.patients(id) ON DELETE SET NULL,
  direction TEXT NOT NULL CHECK (direction IN ('ko-vi', 'vi-ko')),
  source_text TEXT NOT NULL,
  translated_text TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  is_important_explanation BOOLEAN NOT NULL DEFAULT false,
  patient_confirmed BOOLEAN NOT NULL DEFAULT false,
  staff_confirmed BOOLEAN NOT NULL DEFAULT false,
  confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. 의료비 및 경제적 지원 평가 테이블
CREATE TABLE IF NOT EXISTS public.financial_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  estimated_medical_cost BIGINT DEFAULT 0,
  monthly_income BIGINT DEFAULT 0,
  household_size INTEGER DEFAULT 1,
  unpaid_wages BOOLEAN NOT NULL DEFAULT false,
  unpaid_wages_amount BIGINT DEFAULT 0,
  work_related_injury BOOLEAN NOT NULL DEFAULT false,
  eligible_programs JSONB NOT NULL DEFAULT '[]',
  required_documents JSONB NOT NULL DEFAULT '[]',
  social_work_consult_requested BOOLEAN NOT NULL DEFAULT false,
  counseling_center_contacted TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. AI 종합 분석 및 보고서 테이블
CREATE TABLE IF NOT EXISTS public.ai_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  analysis_payload JSONB NOT NULL,
  staff_confirmation_note TEXT,
  staff_confirmed_by TEXT,
  is_mock_ai BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Row Level Security (RLS) 활성화
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pain_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visual_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.translation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_reports ENABLE ROW LEVEL SECURITY;

-- 역할 기반 접근 정책 예시 (인증된 의료진/복지사/통역사 및 본인 환자만 접근)
-- 실제 운영 환경에서는 auth.jwt() -> user_metadata -> role 클레임에 따라 세분화 적용 권장
CREATE POLICY "Authenticated users access patients" ON public.patients
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users access medical_records" ON public.medical_records
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users access pain_assessments" ON public.pain_assessments
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users access visual_observations" ON public.visual_observations
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users access translation_logs" ON public.translation_logs
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users access financial_assessments" ON public.financial_assessments
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users access ai_reports" ON public.ai_reports
  FOR ALL USING (auth.role() = 'authenticated');
