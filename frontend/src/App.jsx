
import { Routes, Route, Navigate} from 'react-router-dom'
import HomePage from './Pages/HomePage'
import LoginPage from './Pages/LoginPage'
import SignupPage from './Pages/SignupPage'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'
import { useAuthStore } from './store/useAuthStore'

const App = () => {

    const {checkAuth, user} = useAuthStore();

  useEffect(()=>{
    checkAuth();
  }, [checkAuth]);

  return (
    <div className='min-h-screen bg-gray-900 text-white relative overflow-hidden'>

      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full
  bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.4)_0%,rgba(37,99,235,0.35)_45%,rgba(0,0,0,0.25)_100%)]
  animate-[glowPulse_6s_ease-in-out_infinite] pointer-events-none">
          </div>
        </div>
      </div>


      <div className='relative z-20 pt-20'>
        <Routes>
          <Route path= '/' element={user ? <HomePage/> : <Navigate to= {"/login"}/> }/>
        <Route path= '/signup' element={!user ? <SignupPage/> : <Navigate to= {"/"}/> } />
        <Route path= '/login' element={!user ? <LoginPage/> : <Navigate to= {"/"}/> } />
        </Routes>
      </div>

      <Toaster/>
    </div>
  )
}

export default App