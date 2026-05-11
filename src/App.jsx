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

// Import all local image assets for dynamic preloading
import baseCar from './assets/BASE.png'
import backPart from './assets/back.png'
import filter1 from './assets/filter1.png'
import filter2 from './assets/filter2.png'
import filter3 from './assets/filter3.png'
import gear1 from './assets/gear1.png'
import gear2 from './assets/gear2.png'
import gear3 from './assets/gear3.png'
import somePart1 from './assets/somePart1.png'
import somePart2 from './assets/somePart2.png'
import wires from './assets/wires.png'
import wires1 from './assets/wires1.png'
import clampsImg from './assets/category_clamps.png'
import boltsImg from './assets/category_bolts.png'
import filtersImg from './assets/category_filters.png'
import pipesImg from './assets/category_pipes.png'
import logosImg from './assets/category_logos.png'
import logoImage from './assets/LOGO.png'
import mswdcImg from './assets/MSWDC.png'
import sltbImg from './assets/SLTB.webp'
import sswdcImg from './assets/SSWDC.png'
import tboltImg from './assets/TBOLT.png'
import vbandImg from './assets/VBAND.png'
import landingHeroImg from './assets/landing_hero.png'
import partsImg from './assets/parts.png'

const IMAGES_TO_PRELOAD = [
  baseCar,
  backPart,
  filter1,
  filter2,
  filter3,
  gear1,
  gear2,
  gear3,
  somePart1,
  somePart2,
  wires,
  wires1,
  clampsImg,
  boltsImg,
  filtersImg,
  pipesImg,
  logosImg,
  logoImage,
  mswdcImg,
  sltbImg,
  sswdcImg,
  tboltImg,
  vbandImg,
  landingHeroImg,
  partsImg,
  'https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png',
  'https://i.imgur.com/n947rWL.png',
  'https://i.imgur.com/uZh01my.png'
]

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [showContent, setShowContent] = useState(false)

  useEffect(() => {
    let loadedCount = 0;
    const startTime = Date.now();
    const totalImages = IMAGES_TO_PRELOAD.length;

    const completeLoading = () => {
      setIsLoading(false)
      setTimeout(() => {
        setShowContent(true)
      }, 600) // Wait for the car's drive-out animation (0.5s + small buffer)
    };

    if (totalImages === 0) {
      setTimeout(completeLoading, 2000)
      return;
    }

    const onLoad = () => {
      loadedCount++;
      if (loadedCount === totalImages) {
        const elapsedTime = Date.now() - startTime;
        const remainingTime = Math.max(0, 2000 - elapsedTime);
        setTimeout(completeLoading, remainingTime)
      }
    };

    const onError = () => {
      onLoad() // Count failed/errored images as loaded to prevent hanging
    };

    IMAGES_TO_PRELOAD.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.onload = onLoad;
      img.onerror = onError;
    });
  }, []);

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
