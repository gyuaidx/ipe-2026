import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit3, Eye, Search, Trash2, UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { maskAddress, maskBirthDate, maskPhone } from '../../utils/crypto';
import { BiText } from '../Common/BilingualLabel';

export const PatientListView: React.FC = () => {
  const {
    patients,
    painAssessments,
    effectiveMaskPii,
    rolePermission,
    setSelectedPatientId,
    setEditingPatientId,
    deletePatient,
  } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = patients.filter((p) => {
    const matchesQuery =
      !query.trim() ||
      p.fullName.toLowerCase().includes(query.toLowerCase()) ||
      p.patientCode.toLowerCase().includes(query.toLowerCase()) ||
      p.occupation.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`환자 "${name}"의 인적사항 및 연결된 모든 진료·통증·사진 기록을 영구 삭제하시겠습니까?`)) {
      deletePatient(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            <BiText ko="환자 목록 관리" vi="Danh sách bệnh nhân" />
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            환자 고유번호(MB-YYYY-XXXX)를 기준으로 모든 진료·통증·사진·경제적 지원 기록을 통합 조회합니다.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingPatientId(null);
            navigate('/patients/register');
          }}
          className="inline-flex items-center gap-2 rounded-2xl bg-navy-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
        >
          <UserPlus className="h-4 w-4" />
          <span>환자 등록</span>
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="이름, 환자번호(MB-2026-...), 직종 검색..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm focus:border-navy-600 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 focus:border-navy-600 focus:outline-none"
        >
          <option value="all">전체 상태</option>
          <option value="emergency">응급 평가 필요</option>
          <option value="waiting">확인 대기</option>
          <option value="in_review">진료 검토중</option>
          <option value="completed">진료 완료</option>
        </select>
      </div>

      {/* Patient Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((patient) => {
          const latestPain = painAssessments.find((a) => a.patientId === patient.id);
          return (
            <div
              key={patient.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-navy-300"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-navy-50 px-2.5 py-1 font-mono text-xs font-bold text-navy-700">
                        {patient.patientCode}
                      </span>
                      {patient.isDemoData && (
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          예시 데이터
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-navy-900">{patient.fullName}</h3>
                    <p className="text-xs text-slate-500">
                      생년월일: {maskBirthDate(patient.birthDate, effectiveMaskPii)} ·{' '}
                      {patient.gender === 'male' ? '남성' : '여성'} · {patient.visaType}
                    </p>
                  </div>

                  {latestPain && (
                    <span
                      className={`rounded-xl px-3 py-1 text-xs font-bold ${
                        latestPain.nrsScore >= 7
                          ? 'bg-rose-100 text-rose-700'
                          : latestPain.nrsScore >= 4
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      NRS {latestPain.nrsScore}점
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-1.5 rounded-2xl bg-slate-50 p-3.5 text-xs text-slate-600">
                  <div>연락처: {maskPhone(patient.phone, effectiveMaskPii)}</div>
                  <div>거주지: {maskAddress(patient.address, effectiveMaskPii)}</div>
                  <div>직업/직종: {patient.occupation || '미입력'}</div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span
                      className={`rounded-md px-2 py-0.5 font-semibold ${
                        patient.hasHealthInsurance ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      건강보험 {patient.hasHealthInsurance ? '가입' : '미가입'}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-semibold ${
                        patient.hasIndustrialInsurance ? 'bg-sky-100 text-sky-700' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      산재보험 {patient.hasIndustrialInsurance ? '가입' : '미가입'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                {rolePermission.canEditPatient && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPatientId(patient.id);
                        navigate('/patients/register');
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>수정</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(patient.id, patient.fullName)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>삭제</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPatientId(patient.id);
                    navigate(`/patients/${patient.id}`);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>상세 및 진료기록</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          검색 조건에 해당하는 환자가 없습니다.
        </div>
      )}
    </div>
  );
};
