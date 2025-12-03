import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Loading from './components/Loading'
import LandingPage from './components/LandingPage'
import ClampsPage from './components/ClampsPage'
import ClampProductPage from './components/ClampProductPage'

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [showContent, setShowContent] = useState(false)

  useEffect(() => {

    const loadingTimer = setTimeout(() => {
      setIsLoading(false)
      setTimeout(() => {
        setShowContent(true)
      }, 500)

    }, 3000)

    return () => clearTimeout(loadingTimer)
  }, [])

  if (showContent) {
    return (
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/clamps" element={<ClampsPage />} />
          <Route path="/clamps/:category" element={<ClampProductPage />} />
        </Routes>
      </Router>
    )
  }

  return (
    <Loading isLoading={isLoading} />
  )
}

export default App
