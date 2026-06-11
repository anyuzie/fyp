// src/hooks/useSurveyDesign.ts
import * as React from 'react';
import { DEFAULT_DESIGN_SETTINGS, SurveyDesignSettings } from '@/src/types/design';
import { THEME_PRESETS } from '@/src/constants/themePresets';

type UseSurveyDesign = {
  settings: SurveyDesignSettings;
  updateSettings: (patch: Partial<SurveyDesignSettings>) => void;
  applyPreset: (presetId: string) => void;
  reset: () => void;
};

export function useSurveyDesign(initial?: Partial<SurveyDesignSettings>): UseSurveyDesign {
  const [settings, setSettings] = React.useState<SurveyDesignSettings>(() => ({
    ...DEFAULT_DESIGN_SETTINGS,
    ...initial,
  }));

  const updateSettings = React.useCallback((patch: Partial<SurveyDesignSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch, themePreset: 'custom' }));
  }, []);

  const applyPreset = React.useCallback((presetId: string) => {
    const preset = THEME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSettings((prev) => ({
      ...DEFAULT_DESIGN_SETTINGS,
      ...prev,
      ...preset.settings,
      themePreset: presetId,
    }));
  }, []);

  const reset = React.useCallback(() => {
    setSettings({ ...DEFAULT_DESIGN_SETTINGS });
  }, []);

  return { settings, updateSettings, applyPreset, reset };
}
