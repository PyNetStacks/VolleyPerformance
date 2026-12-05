import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import { Loader, EmptyState } from './components/ui.jsx'
import Layout from './components/Layout.jsx'

import Landing from './pages/Landing.jsx'
import Login from './pages/auth/Login.jsx'
import Register from './pages/auth/Register.jsx'
import Confirm from './pages/auth/Confirm.jsx'
import Forgot from './pages/auth/Forgot.jsx'
import Reset from './pages/auth/Reset.jsx'
import Onboarding from './pages/Onboarding.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Training from './pages/Training.jsx'
import CalendarPage from './pages/Calendar.jsx'
import ExercisesPage from './pages/Exercises.jsx'
import Evolution from './pages/Evolution.jsx'
import EvaluationsPage from './pages/Evaluations.jsx'
import Profile from './pages/Profile.jsx'
import Settings from './pages/Settings.jsx'
import Questionnaire from './pages/Questionnaire.jsx'
import TeacherDashboard from './pages/TeacherDashboard.jsx'
import TeacherClasses from './pages/TeacherClasses.jsx'
import TeacherStudents from './pages/TeacherStudents.jsx'
import StudentDetail from './pages/StudentDetail.jsx'
import TeacherPlans from './pages/TeacherPlans.jsx'
import Admin from './pages/Admin.jsx'
import { ShieldAlert } from 'lucide-react'

function RequireAuth({ children }) {
  const { user, profile, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <div className="min-vh-100 d-flex align-items-center justify-content-center"><Loader label="Verificando sua sessão…" /></div>
  if (!user) return <Navigate to="/entrar" replace state={{ from: loc.pathname }} />
  if (profile && !profile.account_type && loc.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />
  }
  return children
}

function RequireRole({ role, children }) {
  const { profile } = useAuth()
  if (role === 'teacher' && !['professor', 'admin'].includes(profile?.account_type) && profile?.role !== 'admin') {
    return <Navigate to="/app" replace />
  }
  if (role === 'admin' && profile?.role !== 'admin') {
    return <Navigate to="/app" replace />
  }
  return children
}

function NotFound() {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-4">
      <EmptyState icon={ShieldAlert} title="Página não encontrada" description="O endereço acessado não existe ou você não tem permissão para vê-lo."
        action={<a className="btn btn-vp" href="/app">Voltar ao início</a>} />
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/entrar" element={<Login />} />
      <Route path="/criar-conta" element={<Register />} />
      <Route path="/confirmar" element={<Confirm />} />
      <Route path="/esqueci-senha" element={<Forgot />} />
      <Route path="/redefinir-senha" element={<Reset />} />
      <Route path="/onboarding" element={<RequireAuth><Onboarding /></RequireAuth>} />

      <Route path="/app" element={<RequireAuth><Layout /></RequireAuth>}>
        <Route index element={<Dashboard />} />
        <Route path="treino" element={<Training />} />
        <Route path="treino/:planId" element={<Training />} />
        <Route path="calendario" element={<CalendarPage />} />
        <Route path="exercicios" element={<ExercisesPage />} />
        <Route path="evolucao" element={<Evolution />} />
        <Route path="avaliacoes" element={<EvaluationsPage />} />
        <Route path="questionario" element={<Questionnaire />} />
        <Route path="perfil" element={<Profile />} />
        <Route path="configuracoes" element={<Settings />} />

        <Route path="professor" element={<RequireRole role="teacher"><TeacherDashboard /></RequireRole>} />
        <Route path="professor/turmas" element={<RequireRole role="teacher"><TeacherClasses /></RequireRole>} />
        <Route path="professor/alunos" element={<RequireRole role="teacher"><TeacherStudents /></RequireRole>} />
        <Route path="professor/alunos/:studentId" element={<RequireRole role="teacher"><StudentDetail /></RequireRole>} />
        <Route path="professor/planos" element={<RequireRole role="teacher"><TeacherPlans /></RequireRole>} />

        <Route path="admin" element={<RequireRole role="admin"><Admin /></RequireRole>} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
