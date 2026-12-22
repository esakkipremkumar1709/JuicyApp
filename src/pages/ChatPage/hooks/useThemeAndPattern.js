import { useEffect } from 'react';

const useThemeAndPattern = ({
  setIsDarkTheme,
  setIsChristmasTheme,
  setBackgroundPattern,
}) => {
  useEffect(() => {
    // Apply saved theme & patterns to documentElement on mount
    const applySavedThemeAndPattern = () => {
      const root = document.documentElement;

      // 1. Theme
      let savedTheme = localStorage.getItem('appTheme');
      if (!savedTheme) {
        const DEFAULT_THEME = {
          id: 'christmas-gold',
          name: '🎄 Christmas Magic',
          description: 'Festive Christmas blend of gold, red & forest green for the holiday season',
          colors: { primary: 'linear-gradient(135deg, #FFD700 0%, #C8102E 50%, #165B33 100%)', background: '#fdf8f0', surface: '#ffffff', text: '#1a3d20' },
          icon: '🎄'
        };
        localStorage.setItem('appTheme', JSON.stringify(DEFAULT_THEME));
        savedTheme = JSON.stringify(DEFAULT_THEME);
      }
      let isDark = false;
      if (savedTheme) {
        try {
          const themeData = JSON.parse(savedTheme);
          let primaryVal = themeData.colors.primary || '#ff2d6c';
          let primaryGradient = themeData.colors.primaryGradient;
          if (!primaryGradient) {
            if (primaryVal.includes('gradient')) {
              primaryGradient = primaryVal;
              const match = primaryVal.match(/#(?:[0-9a-fA-F]{3,8})/);
              primaryVal = match ? match[0] : '#f06292';
            } else {
              primaryGradient = `linear-gradient(135deg, ${primaryVal} 0%, ${primaryVal}dd 100%)`;
            }
          } else if (primaryVal.includes('gradient')) {
            const match = primaryVal.match(/#(?:[0-9a-fA-F]{3,8})/);
            primaryVal = match ? match[0] : '#f06292';
          }

          const hexToRgb = (hex) => {
            try {
              const h = (hex || '#f06292').replace('#', '').trim();
              const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
              const bigint = parseInt(full, 16);
              const r = (bigint >> 16) & 255;
              const g = (bigint >> 8) & 255;
              const b = bigint & 255;
              return `${r}, ${g}, ${b}`;
            } catch (e) {
              return '240, 98, 146';
            }
          };

          const primaryRgb = hexToRgb(primaryVal);

          root.style.setProperty('--primary-color', primaryVal);
          root.style.setProperty('--primary-gradient', primaryGradient);
          root.style.setProperty('--primary-rgb', primaryRgb);
          root.style.setProperty('--primary-color-alpha', `rgba(${primaryRgb}, 0.08)`);
          root.style.setProperty('--primary-color-glow', `rgba(${primaryRgb}, 0.35)`);
          root.style.setProperty('--app-primary', primaryVal);
          root.style.setProperty('--app-primary-rgb', primaryRgb);
          root.style.setProperty('--background-color', themeData.colors.background);
          root.style.setProperty('--surface-color', themeData.colors.surface);
          root.style.setProperty('--text-color', themeData.colors.text);

          const bgCol = themeData.colors.background;
          if (bgCol && bgCol.startsWith('#')) {
            try {
              const hex = bgCol.replace('#', '').trim();
              const r = parseInt(hex.substring(0, 2), 16);
              const g = parseInt(hex.substring(2, 4), 16);
              const b = parseInt(hex.substring(4, 6), 16);
              const brightness = (r * 299 + g * 587 + b * 114) / 1000;
              isDark = brightness < 128;
            } catch (e) {
              const themeIdStr = (themeData.id || '').toLowerCase();
              isDark = themeIdStr.includes('dark') || themeIdStr.includes('black') || themeIdStr.includes('midnight') || themeIdStr.includes('amoled') || themeIdStr.includes('night');
            }
          } else {
            const themeIdStr = (themeData.id || '').toLowerCase();
            isDark = themeIdStr.includes('dark') || themeIdStr.includes('black') || themeIdStr.includes('midnight') || themeIdStr.includes('amoled') || themeIdStr.includes('night');
          }

          const metaThemeColor = document.querySelector('meta[name="theme-color"]');
          if (metaThemeColor) {
            metaThemeColor.setAttribute('content', primaryVal);
          }
        } catch (e) {
          console.warn('Error loading theme in ChatPage:', e);
        }
      }
      root.style.setProperty('--pattern-color', isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)');
      setIsDarkTheme(isDark);
      // Detect Christmas theme
      try {
        const themeDataForXmas = savedTheme ? JSON.parse(savedTheme) : null;
        const xmasId = (themeDataForXmas?.id || '').toLowerCase();
        setIsChristmasTheme(xmasId.includes('christmas') || xmasId.includes('xmas'));
      } catch (e) { setIsChristmasTheme(false); }

      // 2. Pattern
      const savedPattern = localStorage.getItem('appPattern');
      let isWallpaper = false;
      if (savedPattern) {
        try {
          const patternData = JSON.parse(savedPattern);
          isWallpaper = patternData.isWallpaper || patternData.type === 'custom-image' || patternData.type === 'image' ||
            ['sunset', 'aurora', 'magic', 'mint', 'ocean', 'darkness', 'peach'].includes(patternData.id);

          if (patternData.id === 'none' || patternData.id === 'none_image') {
            root.style.setProperty('--background-pattern', 'none');
            root.style.setProperty('--pattern-repeat', 'repeat');
            root.style.setProperty('--pattern-position', 'center');
          } else if (patternData.type === 'custom-image') {
            root.style.setProperty('--background-pattern', `url("${patternData.url}")`);
            root.style.setProperty('--pattern-size', patternData.size || 'cover');
            root.style.setProperty('--pattern-repeat', 'no-repeat');
            root.style.setProperty('--pattern-position', 'center');
          } else if (isWallpaper) {
            root.style.setProperty('--background-pattern', patternData.pattern);
            root.style.setProperty('--pattern-size', patternData.size || 'cover');
            root.style.setProperty('--pattern-repeat', 'no-repeat');
            root.style.setProperty('--pattern-position', 'center');
          } else {
            root.style.setProperty('--background-pattern', patternData.pattern);
            root.style.setProperty('--pattern-size', patternData.size || '20px 20px');
            root.style.setProperty('--pattern-repeat', 'repeat');
            root.style.setProperty('--pattern-position', 'center');
          }
        } catch (e) {
          console.warn('Error loading pattern in ChatPage:', e);
        }
      }

      // 3. Opacity
      const savedOpacity = localStorage.getItem('patternOpacity');
      const parsedPattern = savedPattern ? JSON.parse(savedPattern) : null;
      if (parsedPattern && (parsedPattern.id === 'none' || parsedPattern.id === 'none_image')) {
        root.style.setProperty('--pattern-opacity', '0');
      } else {
        const defaultOpacity = savedOpacity !== null ? parseInt(savedOpacity) : (isWallpaper ? 100 : 5);
        root.style.setProperty('--pattern-opacity', (defaultOpacity / 100).toString());
      }
    };

    applySavedThemeAndPattern();

    const handlePatternChange = (event) => {
      if (event?.detail) {
        setBackgroundPattern(prev => ({ ...prev, ...(typeof event.detail === 'string' ? JSON.parse(event.detail) : event.detail) }));
        // Apply the changed pattern to root style immediately
        const root = document.documentElement;
        const patternData = event.detail;
        const isWall = patternData.isWallpaper || patternData.type === 'custom-image' || patternData.type === 'image' ||
          ['sunset', 'aurora', 'magic', 'mint', 'ocean', 'darkness', 'peach'].includes(patternData.id);

        if (patternData.id === 'none' || patternData.id === 'none_image') {
          root.style.setProperty('--background-pattern', 'none');
          root.style.setProperty('--pattern-repeat', 'repeat');
          root.style.setProperty('--pattern-position', 'center');
          root.style.setProperty('--pattern-opacity', '0');
        } else if (patternData.type === 'custom-image') {
          root.style.setProperty('--background-pattern', `url("${patternData.url}")`);
          root.style.setProperty('--pattern-size', patternData.size || 'cover');
          root.style.setProperty('--pattern-repeat', 'no-repeat');
          root.style.setProperty('--pattern-position', 'center');
          const savedOpacity = localStorage.getItem('patternOpacity');
          const opacityVal = savedOpacity !== null ? parseInt(savedOpacity) : 100;
          root.style.setProperty('--pattern-opacity', (opacityVal / 100).toString());
        } else if (isWall) {
          root.style.setProperty('--background-pattern', patternData.pattern);
          root.style.setProperty('--pattern-size', patternData.size || 'cover');
          root.style.setProperty('--pattern-repeat', 'no-repeat');
          root.style.setProperty('--pattern-position', 'center');
          const savedOpacity = localStorage.getItem('patternOpacity');
          const opacityVal = savedOpacity !== null ? parseInt(savedOpacity) : 100;
          root.style.setProperty('--pattern-opacity', (opacityVal / 100).toString());
        } else {
          root.style.setProperty('--background-pattern', patternData.pattern);
          root.style.setProperty('--pattern-size', patternData.size || '20px 20px');
          root.style.setProperty('--pattern-repeat', 'repeat');
          root.style.setProperty('--pattern-position', 'center');

          const savedOpacity = localStorage.getItem('patternOpacity');
          const opacityVal = savedOpacity !== null ? parseInt(savedOpacity) : 5;
          root.style.setProperty('--pattern-opacity', (opacityVal / 100).toString());
        }
      }
    };

    const handleOpacityChange = (event) => {
      if (event?.detail) {
        const root = document.documentElement;
        const opacity = event.detail.opacity !== undefined ? event.detail.opacity : event.detail;
        root.style.setProperty('--pattern-opacity', (opacity / 100).toString());
      }
    };

    window.addEventListener('themeChanged', applySavedThemeAndPattern);
    window.addEventListener('patternChanged', handlePatternChange);
    window.addEventListener('opacityChanged', handleOpacityChange);

    // load saved pattern (if any)
    try {
      const saved = localStorage.getItem('appPattern');
      if (saved) setBackgroundPattern(prev => ({ ...prev, ...(JSON.parse(saved) || {}) }));
    } catch (e) { /* ignore parse errors */ }

    return () => {
      window.removeEventListener('themeChanged', applySavedThemeAndPattern);
      window.removeEventListener('patternChanged', handlePatternChange);
      window.removeEventListener('opacityChanged', handleOpacityChange);
    };
  }, []);

  useEffect(() => {
    const keys = ['app.primaryColor', 'appPrimaryColor', 'appPrimary', 'primaryColor'];
    let col = null;
    for (const k of keys) {
      const v = localStorage.getItem(k);
      if (v) { col = v; break; }
    }
    if (!col) col = '#ff4d86';

    const hexToRgb = (hex) => {
      const h = hex.replace('#', '').trim();
      const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
      const bigint = parseInt(full, 16);
      const r = (bigint >> 16) & 255;
      const g = (bigint >> 8) & 255;
      const b = bigint & 255;
      return `${r},${g},${b}`;
    };
    try {
      const rgb = hexToRgb(col);
      const root = document.documentElement.style;
      root.setProperty('--app-primary', col);
      root.setProperty('--app-primary-rgb', rgb);
      root.setProperty('--app-primary-06', `rgba(${rgb},0.06)`);
      root.setProperty('--app-primary-08', `rgba(${rgb},0.08)`);
      root.setProperty('--app-primary-20', `rgba(${rgb},0.20)`);
    } catch (e) {
      // fallback - set raw var if parsing fails
      document.documentElement.style.setProperty('--app-primary', col);
    }
  }, []);
};

export default useThemeAndPattern;
