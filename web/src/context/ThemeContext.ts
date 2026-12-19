import { createContext } from "react";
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

export interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  accent: AccentKey;
  setAccent: (key: AccentKey) => void;
  globalFontSize: GlobalFontSize;
  setGlobalFontSize: (size: GlobalFontSize) => void;
  density: Density;
  setDensity: (d: Density) => void;
  snippetLines: SnippetLines;
  setSnippetLines: (lines: SnippetLines) => void;
  hideThumbnails: boolean;
  setHideThumbnails: (hide: boolean) => void;
  readerFontSize: ReaderFontSize;
  setReaderFontSize: (size: ReaderFontSize) => void;
  readerLineSpacing: ReaderLineSpacing;
  setReaderLineSpacing: (spacing: ReaderLineSpacing) => void;
  readerContentWidth: ReaderContentWidth;
  setReaderContentWidth: (width: ReaderContentWidth) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
