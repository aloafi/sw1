import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import Help from './pages/Help'
import Home from './pages/Home'
import Journey from './pages/Journey'
import Lab from './pages/Lab'
import Progress from './pages/Progress'
import Rubric from './pages/Rubric'
import Team from './pages/Team'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/journey" element={<Navigate to="/journey/plan" replace />} />
        <Route path="/journey/:step" element={<Journey />} />
        <Route path="/lab" element={<Lab />} />
        <Route path="/team" element={<Team />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/rubric" element={<Rubric />} />
        <Route path="/help" element={<Help />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
