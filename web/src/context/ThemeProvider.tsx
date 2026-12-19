import { useEffect, useState, type ReactNode } from "react";
import { ThemeContext, type ThemeContextValue } from "./ThemeContext";
import { PALETTES } from "../hooks/useTheme";
import type {
  AccentKey,
  Density,
  GlobalFontSize,
  ReaderContentWidth,
  ReaderFontSize,
  ReaderLineSpacing,
  SnippetLines,
  Theme,
} from "../hooks/useTheme";
import { useIsMobile } from "../hooks/useIsMobile";
import { DEFAULTS, LAYOUT, STORAGE_KEYS } from "../utils/constants";

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function applyAccent(hex: string, isDark: boolean) {
  const [r, g, b] = hexToRgb(hex);
  const alpha = isDark ? 0.15 : 0.1;
  const root = document.documentElement;
  root.style.setProperty("--accent", hex);
  root.style.setProperty("--accent-bg", `rgba(${r}, ${g}, ${b}, ${alpha})`);
  root.style.setProperty("--accent-border", `rgba(${r}, ${g}, ${b}, 0.5)`);
  // Dark text on very light accents (e.g. slate in dark mode), white otherwise.
  // https://stackoverflow.com/questions/596216/formula-to-determine-perceived-brightness-of-rgb-color
  const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  root.style.setProperty("--accent-contrast", brightness > 0.75 ? "#16171d" : "#fff");
}

function getInitialTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  if (saved === "light" || saved === "dark") return saved;
  return DEFAULTS.theme;
}

function getInitialAccent(): AccentKey {
  const saved = localStorage.getItem(STORAGE_KEYS.accent);
  if (saved && saved in PALETTES) return saved as AccentKey;
  return DEFAULTS.accent;
}

function getInitialGlobalFontSize(): GlobalFontSize {
  const saved = localStorage.getItem(STORAGE_KEYS.globalFontSize);
  if (saved === "small" || saved === "default" || saved === "large") return saved;
  return DEFAULTS.globalFontSize;
}

function getSavedDensity(): Density | null {
  const saved = localStorage.getItem(STORAGE_KEYS.density);
  if (saved === "title" || saved === "card") return saved;
  return null;
}

function getInitialSnippetLines(): SnippetLines {
  const saved = localStorage.getItem(STORAGE_KEYS.snippetLines);
  if (saved === "0" || saved === "1" || saved === "2" || saved === "3") return Number(saved) as SnippetLines;
  return DEFAULTS.snippetLines;
}

function getInitialHideThumbnails(): boolean {
  const saved = localStorage.getItem(STORAGE_KEYS.hideThumbnails);
  if (saved === null) return DEFAULTS.hideThumbnails;
  return saved === "true";
}

function getInitialReaderFontSize(): ReaderFontSize {
  const saved = localStorage.getItem(STORAGE_KEYS.readerFontSize);
  if (saved && saved in LAYOUT.readerFontSizes) return saved as ReaderFontSize;
  return DEFAULTS.readerFontSize;
}

function getInitialReaderLineSpacing(): ReaderLineSpacing {
  const saved = localStorage.getItem(STORAGE_KEYS.readerLineSpacing);
  if (saved && saved in LAYOUT.readerLineHeights) return saved as ReaderLineSpacing;
  return DEFAULTS.readerLineSpacing;
}

function getInitialReaderContentWidth(): ReaderContentWidth {
  const saved = localStorage.getItem(STORAGE_KEYS.readerContentWidth);
  if (saved && saved in LAYOUT.readerContentWidths) return saved as ReaderContentWidth;
  return DEFAULTS.readerContentWidth;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);
  const [accent, setAccentState] = useState<AccentKey>(getInitialAccent);
  const [globalFontSize, setGlobalFontSizeState] = useState<GlobalFontSize>(getInitialGlobalFontSize);
  // Unset until the user picks one, so each device keeps its own default.
  const [savedDensity, setSavedDensity] = useState<Density | null>(getSavedDensity);
  const [snippetLines, setSnippetLinesState] = useState<SnippetLines>(getInitialSnippetLines);
  const [hideThumbnails, setHideThumbnailsState] = useState(getInitialHideThumbnails);
  const [readerFontSize, setReaderFontSizeState] = useState<ReaderFontSize>(getInitialReaderFontSize);
  const [readerLineSpacing, setReaderLineSpacingState] = useState<ReaderLineSpacing>(getInitialReaderLineSpacing);
  const [readerContentWidth, setReaderContentWidthState] = useState<ReaderContentWidth>(getInitialReaderContentWidth);
  const isMobile = useIsMobile();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(STORAGE_KEYS.theme, theme);
    applyAccent(PALETTES[accent][theme], theme === "dark");
  }, [theme, accent]);

  // The browser and status bar follow the theme's background.
  useEffect(() => {
    const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bg);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty("--font-base", LAYOUT.globalFontSizes[globalFontSize]);
    localStorage.setItem(STORAGE_KEYS.globalFontSize, globalFontSize);
  }, [globalFontSize]);

  useEffect(() => {
    document.documentElement.style.setProperty("--snippet-lines", String(snippetLines));
  }, [snippetLines]);

  useEffect(() => {
    document.documentElement.style.setProperty("--reader-font-size", LAYOUT.readerFontSizes[readerFontSize]);
    localStorage.setItem(STORAGE_KEYS.readerFontSize, readerFontSize);
  }, [readerFontSize]);

  useEffect(() => {
    document.documentElement.style.setProperty("--reader-line-height", LAYOUT.readerLineHeights[readerLineSpacing]);
    localStorage.setItem(STORAGE_KEYS.readerLineSpacing, readerLineSpacing);
  }, [readerLineSpacing]);

  useEffect(() => {
    document.documentElement.style.setProperty("--reader-max-width", LAYOUT.readerContentWidths[readerContentWidth]);
    localStorage.setItem(STORAGE_KEYS.readerContentWidth, readerContentWidth);
  }, [readerContentWidth]);

  const value: ThemeContextValue = {
    theme,
    setTheme: (t) => setThemeState(t),
    toggleTheme: () => setThemeState((t) => (t === "dark" ? "light" : "dark")),
    accent,
    setAccent: (key) => {
      setAccentState(key);
      localStorage.setItem(STORAGE_KEYS.accent, key);
    },
    globalFontSize,
    setGlobalFontSize: (size) => setGlobalFontSizeState(size),
    density: savedDensity ?? DEFAULTS.density[isMobile ? "mobile" : "desktop"],
    setDensity: (d) => {
      setSavedDensity(d);
      localStorage.setItem(STORAGE_KEYS.density, d);
    },
    snippetLines,
    setSnippetLines: (lines) => {
      setSnippetLinesState(lines);
      localStorage.setItem(STORAGE_KEYS.snippetLines, String(lines));
    },
    hideThumbnails,
    setHideThumbnails: (hide) => {
      setHideThumbnailsState(hide);
      localStorage.setItem(STORAGE_KEYS.hideThumbnails, String(hide));
    },
    readerFontSize,
    setReaderFontSize: (size) => setReaderFontSizeState(size),
    readerLineSpacing,
    setReaderLineSpacing: (spacing) => setReaderLineSpacingState(spacing),
    readerContentWidth,
    setReaderContentWidth: (width) => setReaderContentWidthState(width),
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
