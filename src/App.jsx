import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './theme.jsx';
import HomePage from './pages/HomePage';
import CollectionPage from './pages/CollectionPage';
import BenchmarksPage from './pages/BenchmarksPage';
import VLMComparisonPage from './pages/VLMComparisonPage';

import './index.css';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/collections/:id" element={<CollectionPage />} />
          <Route path="/benchmarks" element={<BenchmarksPage />} />
          <Route path="/compare" element={<VLMComparisonPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
