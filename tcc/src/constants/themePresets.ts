// src/constants/themePresets.ts
import type { SurveyDesignSettings } from '@/src/types/design';

export type ThemePreset = {
  id: string;
  label: string;
  swatch: string;
  settings: Partial<SurveyDesignSettings>;
};

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'forest',
    label: 'Forest',
    swatch: '#6aa84f',
    settings: {
      primaryColor: '#6aa84f',
      accentColor: '#517c3f',
      backgroundVariant: 'white',
      cardStyle: 'outlined',
    },
  },
  {
    id: 'ocean',
    label: 'Ocean',
    swatch: '#2196f3',
    settings: {
      primaryColor: '#2196f3',
      accentColor: '#0d6eb0',
      backgroundVariant: 'subtle',
      cardStyle: 'elevated',
    },
  },
  {
    id: 'slate',
    label: 'Slate',
    swatch: '#455a64',
    settings: {
      primaryColor: '#455a64',
      accentColor: '#263238',
      backgroundVariant: 'subtle',
      cardStyle: 'flat',
    },
  },
  {
    id: 'warm',
    label: 'Warm',
    swatch: '#e07828',
    settings: {
      primaryColor: '#e07828',
      accentColor: '#b35d12',
      backgroundVariant: 'white',
      cardStyle: 'outlined',
    },
  },
  {
    id: 'minimal',
    label: 'Minimal',
    swatch: '#212121',
    settings: {
      primaryColor: '#212121',
      accentColor: '#424242',
      backgroundVariant: 'white',
      cardStyle: 'flat',
      showProgressBar: false,
      sectionDividerStyle: 'none',
    },
  },
];
