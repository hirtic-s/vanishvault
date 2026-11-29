import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Shell from './components/Shell'
import UploadPage from './pages/UploadPage'
import AccessPage from './pages/AccessPage'
import DashboardPage from './pages/DashboardPage'

export default function App() {
  return (
    <>
      <Toaster
        position="bottom-center"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#111111', color: '#ffffff', borderRadius: 12, padding: '12px 16px',
            fontFamily: 'var(--font-text)', fontSize: 15,
          },
        }}
      />
      <Shell>
        <Routes>
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/file/:fileId" element={<AccessPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </Shell>
    </>
  )
}
