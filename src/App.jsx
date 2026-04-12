import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './theme.jsx';
import HomePage from './pages/HomePage';
import CollectionPage from './pages/CollectionPage';


import './index.css';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/collections/:id" element={<CollectionPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
