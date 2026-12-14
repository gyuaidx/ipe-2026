import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CalendarCheck,
  Camera,
  Clock,
  HandCoins,
  Languages,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { maskPhone } from '../../utils/crypto';
import { ApiStatusBanner, BiText } from '../Common/BilingualLabel';

export const DashboardView: React.FC = () => {
  const {
    patients,
    painAssessments,
    medicalRecords,
    effectiveMaskPii,
    isSupabaseConfigured,
    setSelectedPatientId,
  } = useApp();
  const navigate = useNavigate();

  const todayStr = new Date().toISOString().slice(0, 10);
  const totalPatients = patients.length;
  const todayRegistered = patients.filter((p) => p.createdAt.slice(0, 10) === todayStr).length;
  const waitingReview = patients.filter((p) => p.status === 'waiting' || p.status === 'in_review').length;
  const emergencyNeeded = patients.filter((p) => p.status === 'emergency').length;
  const financialConsultWaiting = patients.filter((p) => p.needsFinancialConsult).length;

  const kpiCards = [
    {
      labelKo: '전체 환자 수',
      labelVi: 'Tổng số bệnh nhân',
      value: totalPatients,
      unit: '명',
      icon: Users,
      tone: 'bg-navy-50 text-navy-700 border-navy-200',
      onClick: () => navigate('/patients'),
    },
    {
      labelKo: '오늘 등록된 환자',
      labelVi: 'Đăng ký hôm nay',
      value: todayRegistered,
      unit: '명',
      icon: CalendarCheck,
      tone: 'bg-mint-50 text-mint-700 border-mint-200',
      onClick: () => navigate('/patients/register'),
    },
    {
      labelKo: '진료 확인 대기 환자',
      labelVi: 'Chờ bác sĩ xác nhận',
      value: waitingReview,
      unit: '명',
      icon: Clock,
      tone: 'bg-sky-50 text-sky-700 border-sky-200',
      onClick: () => navigate('/pain'),
    },
    {
      labelKo: '응급 평가 필요 환자',
      labelVi: 'Cần đánh giá cấp cứu',
      value: emergencyNeeded,
      unit: '명',
      icon: AlertTriangle,
      tone: 'bg-rose-50 text-rose-700 border-rose-200',
      onClick: () => navigate('/pain'),
    },
    {
      labelKo: '의료비 지원 상담 대기',
      labelVi: 'Chờ tư vấn viện phí',
      value: financialConsultWaiting,
      unit: '명',
      icon: HandCoins,
      tone: 'bg-amber-50 text-amber-800 border-amber-200',
      onClick: () => navigate('/financial'),
    },
  ];

  const statusBadge = (status: string) => {
    switch (status) {
      case 'emergency':
        return <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">응급 평가 필요</span>;
      case 'waiting':
        return <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">확인 대기</span>;
      case 'in_review':
        return <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-700">진료 검토중</span>;
      default:
        return <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">완료</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            <BiText ko="의료진 통합 대시보드" vi="Bảng điều khiển Nhân viên Y tế" />
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            베트남 외국인 근로자 환자 현황, 통증·위험 증상 평가 및 경제적 지원 대기 상태를 한눈에 확인합니다.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/patients/register')}
          className="inline-flex items-center gap-2 rounded-2xl bg-navy-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-800"
        >
          <UserPlus className="h-4 w-4" />
          <span>신규 환자 등록</span>
        </button>
      </div>

      {!isSupabaseConfigured && (
        <ApiStatusBanner
          mode="demo"
          title="개발용 예시 환자 데이터 표시 중"
          description="현재 Supabase DB가 연결되지 않아 로컬 암호화 저장소와 예시 데이터로 실행 중입니다. 설정 메뉴에서 Supabase URL/Key를 연결할 수 있습니다."
        />
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.labelKo}
              type="button"
              onClick={card.onClick}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-navy-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl border p-2.5 ${card.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:text-navy-600" />
              </div>
              <div className="mt-4">
                <div className="text-3xl font-bold text-navy-900">
                  {card.value}
                  <span className="ml-1 text-sm font-medium text-slate-500">{card.unit}</span>
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-700">
                  <BiText ko={card.labelKo} vi={card.labelVi} />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Action Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: '통증 척도(NRS) 입력', sub: '증상 & 위험징후 평가', icon: Activity, path: '/pain', color: 'text-navy-700 bg-navy-50' },
          { label: '시각적 상태 확인', sub: '인체 그림 & 환부 사진', icon: Camera, path: '/visual', color: 'text-mint-700 bg-mint-50' },
          { label: '한·베 의료 번역', sub: '음성 입력 & 중요 설명 확인', icon: Languages, path: '/translate', color: 'text-sky-700 bg-sky-50' },
          { label: 'AI 종합 분석', sub: '9단계 판단 보조 보고서', icon: Bot, path: '/ai-analysis', color: 'text-emerald-700 bg-emerald-50' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-mint-400 hover:bg-mint-50/20"
            >
              <div className={`rounded-xl p-2.5 ${item.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-navy-900">{item.label}</div>
                <div className="text-xs text-slate-500">{item.sub}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Recent Patient Records */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-navy-900">
              <BiText ko="최근 환자 기록" vi="Hồ sơ bệnh nhân gần đây" />
            </h2>
            <p className="text-xs text-slate-500">환자를 클릭하면 상세정보 및 분리된 진료기록 화면으로 이동합니다.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/patients')}
            className="text-xs font-semibold text-navy-700 hover:underline"
          >
            전체 목록 보기 →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <th className="py-3 pr-4">환자번호</th>
                <th className="py-3 pr-4">이름 / 국적</th>
                <th className="py-3 pr-4">연락처 / 체류자격</th>
                <th className="py-3 pr-4">최근 통증(NRS)</th>
                <th className="py-3 pr-4">보험 / 지원</th>
                <th className="py-3 pr-4">상태</th>
                <th className="py-3 text-right">상세</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patients.map((patient) => {
                const latestPain = painAssessments.find((a) => a.patientId === patient.id);
                const latestRecord = medicalRecords.find((r) => r.patientId === patient.id);
                return (
                  <tr key={patient.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-navy-700">
                      {patient.patientCode}
                      {patient.isDemoData && (
                        <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                          예시
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="font-semibold text-navy-900">{patient.fullName}</div>
                      <div className="text-xs text-slate-500">
                        {latestRecord?.chiefComplaint || `${patient.nationality} · ${patient.occupation}`}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-600">
                      <div>{maskPhone(patient.phone, effectiveMaskPii)}</div>
                      <div className="text-slate-400">{patient.visaType || '미확인'}</div>
                    </td>
                    <td className="py-3.5 pr-4">
                      {latestPain ? (
                        <span
                          className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-bold ${
                            latestPain.nrsScore >= 7
                              ? 'bg-rose-100 text-rose-700'
                              : latestPain.nrsScore >= 4
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          NRS {latestPain.nrsScore}/10
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">미측정</span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-xs">
                      <div className="flex flex-wrap gap-1">
                        <span
                          className={`rounded px-1.5 py-0.5 ${
                            patient.hasHealthInsurance
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          건보 {patient.hasHealthInsurance ? 'O' : 'X'}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 ${
                            patient.hasIndustrialInsurance
                              ? 'bg-sky-50 text-sky-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          산재 {patient.hasIndustrialInsurance ? 'O' : 'X'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4">{statusBadge(patient.status)}</td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPatientId(patient.id);
                          navigate(`/patients/${patient.id}`);
                        }}
                        className="rounded-xl border border-navy-200 bg-navy-50 px-3 py-1.5 text-xs font-semibold text-navy-700 hover:bg-navy-100"
                      >
                        상세보기
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
