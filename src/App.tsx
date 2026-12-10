import { useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { DestinationPage } from './pages/DestinationPage';
import { HomePage } from './pages/HomePage';
import { SpotRoutePage } from './pages/SpotRoutePage';

export function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = window.localStorage.getItem('nomad-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      window.localStorage.setItem('nomad-theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('nomad-theme', 'light');
    }
  }, [darkMode]);

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col overflow-x-clip bg-sand-50 dark:bg-indigoNight-950 transition-colors duration-300">
        <Navbar darkMode={darkMode} onToggleTheme={() => setDarkMode((prev) => !prev)} />
        <main className="flex-1 w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/destination/:placeQuery" element={<DestinationPage />} />
            <Route path="/places/:regionSlug/:spotSlug" element={<SpotRoutePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </HashRouter>
  );
}

export default App;
