import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('lens-theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('lens-theme', theme);
  }, [theme]);

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);

function stringToHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash;
}

export function generateCollectionPalette(id) {
  if (!id) return { from: '#4ade80', to: '#06b6d4', glow: 'rgba(56, 189, 248, 0.4)' };

  const hash = stringToHash(id);

  const hue1 = Math.abs(hash) % 360;
  const hue2 = (hue1 + 45 + (Math.abs(hash >> 8) % 90)) % 360;

  const l1 = 60;
  const l2 = 70;
  
  const from = `hsl(${hue1}, 95%, ${l1}%)`;
  const to = `hsl(${hue2}, 95%, ${l2}%)`;
  const glow = `hsla(${hue1}, 90%, 65%, 0.45)`;

  return { from, to, glow, hue1, hue2 };
}

