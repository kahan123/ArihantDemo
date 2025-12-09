import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Loading from './components/Loading'
import LandingPage from './components/LandingPage'
import ClampsPage from './components/ClampsPage'
import ShopPage from './components/ShopPage'
import ClampProductPage from './components/ClampProductPage'
import BoltsPage from './components/BoltsPage'
import BoltsProductPage from './components/BoltsProductPage'
import FiltersPage from './components/FiltersPage'
import FiltersProductPage from './components/FiltersProductPage'
import PipesPage from './components/PipesPage'
import PipesProductPage from './components/PipesProductPage'
import LogosPage from './components/LogosPage'
import LogosProductPage from './components/LogosProductPage'
import ServicesPage from './components/ServicesPage'
import AboutPage from './components/AboutPage'
import CartPage from './components/CartPage'
import LoginSignupPage from './components/LoginSignupPage'
import { CartProvider } from './context/CartContext'
import { ToastProvider } from './context/ToastContext'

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
      <ToastProvider>
        <CartProvider>
          <Router>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/cart" element={<CartPage />} />

              <Route path="/clamps" element={<ClampsPage />} />
              <Route path="/clamps/:category" element={<ClampProductPage />} />

              <Route path="/bolts" element={<BoltsPage />} />
              <Route path="/bolts/:category" element={<BoltsProductPage />} />

              <Route path="/filters" element={<FiltersPage />} />
              <Route path="/filters/:category" element={<FiltersProductPage />} />

              <Route path="/pipes" element={<PipesPage />} />
              <Route path="/pipes/:category" element={<PipesProductPage />} />

              <Route path="/logos" element={<LogosPage />} />
              <Route path="/logos/:category" element={<LogosProductPage />} />

              <Route path="/login" element={<LoginSignupPage />} />
            </Routes>
          </Router>
        </CartProvider>
      </ToastProvider>
    )
  }

  return (
    <Loading isLoading={isLoading} />
  )
}

export default App
