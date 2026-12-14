import React, { useState } from 'react';
import { HashRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AiAnalysisView } from './components/AI/AiAnalysisView';
import { LoginSelectView } from './components/Auth/LoginSelectView';
import { DashboardView } from './components/Dashboard/DashboardView';
import { FinancialSupportView } from './components/Financial/FinancialSupportView';
import { Header } from './components/Layout/Header';
import { Sidebar } from './components/Layout/Sidebar';
import { PainAnalysisView } from './components/Pain/PainAnalysisView';
import { PatientPortalView } from './components/PatientPortal/PatientPortalView';
import { PatientDetailView } from './components/Patients/PatientDetailView';
import { PatientListView } from './components/Patients/PatientListView';
import { PatientRegisterView } from './components/Patients/PatientRegisterView';
import { ReportsView } from './components/Reports/ReportsView';
import { SettingsView } from './components/Settings/SettingsView';
import { TranslationView } from './components/Translate/TranslationView';
import { VisualCheckView } from './components/Visual/VisualCheckView';

const StaffLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          {/* 1. 로그인 및 사용자 선택 */}
          <Route path="/login" element={<LoginSelectView />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* 3. 환자용 메인 화면 */}
          <Route path="/patient-portal" element={<PatientPortalView />} />

          {/* 의료진 모드 (사이드바 + 상단 헤더 레이아웃) */}
          <Route element={<StaffLayout />}>
            <Route path="/dashboard" element={<DashboardView />} />
            <Route path="/patients/register" element={<PatientRegisterView />} />
            <Route path="/patients" element={<PatientListView />} />
            <Route path="/patients/:id" element={<PatientDetailView />} />
            <Route path="/pain" element={<PainAnalysisView />} />
            <Route path="/visual" element={<VisualCheckView />} />
            <Route path="/translate" element={<TranslationView />} />
            <Route path="/financial" element={<FinancialSupportView />} />
            <Route path="/ai-analysis" element={<AiAnalysisView />} />
            <Route path="/reports" element={<ReportsView />} />
            <Route path="/settings" element={<SettingsView />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </HashRouter>
    </AppProvider>
  );
}

export default App;
