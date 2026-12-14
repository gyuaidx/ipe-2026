import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppSettings, Patient } from '../types';
import { decryptSensitiveText, encryptSensitiveText } from '../utils/crypto';

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

export function getSupabaseClient(settings: AppSettings): SupabaseClient | null {
  const url = settings.supabaseUrl || import.meta.env.VITE_SUPABASE_URL || '';
  const anonKey = settings.supabaseAnonKey || import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  if (!url || !anonKey) {
    return null;
  }
  const composite = `${url}::${anonKey}`;
  if (cachedClient && cachedKey === composite) {
    return cachedClient;
  }
  cachedClient = createClient(url, anonKey);
  cachedKey = composite;
  return cachedClient;
}

export async function testSupabaseConnection(settings: AppSettings): Promise<{ ok: boolean; message: string }> {
  const client = getSupabaseClient(settings);
  if (!client) {
    return {
      ok: false,
      message: 'Supabase URL 또는 Anon Key가 설정되지 않았습니다. 현재 로컬 암호화 저장소 모드로 동작 중입니다.',
    };
  }
  try {
    const { error } = await client.from('patients').select('id').limit(1);
    if (error) {
      return { ok: false, message: `연결 확인 실패: ${error.message}` };
    }
    return { ok: true, message: 'Supabase 데이터베이스 연결이 정상적으로 확인되었습니다.' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : '알 수 없는 연결 오류' };
  }
}

/**
 * Supabase patients 테이블 동기화 (민감정보는 클라이언트 암호화 후 저장)
 */
export async function syncPatientToSupabase(
  patient: Patient,
  settings: AppSettings
): Promise<{ synced: boolean; error?: string }> {
  const client = getSupabaseClient(settings);
  if (!client) return { synced: false };

  try {
    const phoneEncrypted = await encryptSensitiveText(patient.phone, settings.encryptionSecret);
    const addressEncrypted = await encryptSensitiveText(patient.address, settings.encryptionSecret);
    const workplaceEncrypted = await encryptSensitiveText(patient.workplace, settings.encryptionSecret);

    const { error } = await client.from('patients').upsert(
      {
        id: patient.id,
        patient_code: patient.patientCode,
        full_name: patient.fullName,
        birth_date: patient.birthDate,
        gender: patient.gender,
        nationality: patient.nationality,
        phone_encrypted: phoneEncrypted,
        address_encrypted: addressEncrypted,
        workplace_encrypted: workplaceEncrypted,
        occupation: patient.occupation,
        visa_type: patient.visaType,
        visa_expiry: patient.visaExpiry || null,
        has_health_insurance: patient.hasHealthInsurance,
        has_industrial_insurance: patient.hasIndustrialInsurance,
        past_medical_history: patient.pastMedicalHistory,
        current_medications: patient.currentMedications,
        allergies: patient.allergies,
        privacy_consent: patient.privacyConsent,
        privacy_consent_at: patient.privacyConsentAt || null,
        status: patient.status,
        needs_financial_consult: patient.needsFinancialConsult,
        is_demo_data: Boolean(patient.isDemoData),
        updated_at: patient.updatedAt,
      },
      { onConflict: 'patient_code' }
    );

    if (error) return { synced: false, error: error.message };
    return { synced: true };
  } catch (err) {
    return { synced: false, error: err instanceof Error ? err.message : 'Supabase 저장 오류' };
  }
}

export async function fetchPatientsFromSupabase(settings: AppSettings): Promise<Patient[] | null> {
  const client = getSupabaseClient(settings);
  if (!client) return null;

  const { data, error } = await client.from('patients').select('*').order('created_at', { ascending: false });
  if (error || !data) return null;

  const decryptedList = await Promise.all(
    data.map(async (row) => ({
      id: String(row.id),
      patientCode: String(row.patient_code),
      fullName: String(row.full_name),
      birthDate: String(row.birth_date),
      gender: row.gender as Patient['gender'],
      nationality: String(row.nationality || 'Vietnam'),
      phone: await decryptSensitiveText(String(row.phone_encrypted || ''), settings.encryptionSecret),
      address: await decryptSensitiveText(String(row.address_encrypted || ''), settings.encryptionSecret),
      workplace: await decryptSensitiveText(String(row.workplace_encrypted || ''), settings.encryptionSecret),
      occupation: String(row.occupation || ''),
      visaType: String(row.visa_type || ''),
      visaExpiry: String(row.visa_expiry || ''),
      hasHealthInsurance: Boolean(row.has_health_insurance),
      hasIndustrialInsurance: Boolean(row.has_industrial_insurance),
      pastMedicalHistory: String(row.past_medical_history || ''),
      currentMedications: String(row.current_medications || ''),
      allergies: String(row.allergies || ''),
      privacyConsent: Boolean(row.privacy_consent),
      privacyConsentAt: row.privacy_consent_at ? String(row.privacy_consent_at) : undefined,
      status: (row.status || 'waiting') as Patient['status'],
      needsFinancialConsult: Boolean(row.needs_financial_consult),
      isDemoData: Boolean(row.is_demo_data),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    }))
  );

  return decryptedList;
}
