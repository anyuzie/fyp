// src/types/design.ts

export type SpacingDensity = 'compact' | 'comfortable' | 'spacious';
export type ButtonVariant = 'filled' | 'outlined' | 'rounded';
export type BackgroundVariant = 'white' | 'subtle' | 'branded' | 'custom_color' | 'custom_image';
export type CardStyle = 'flat' | 'elevated' | 'outlined';
export type SectionDividerStyle = 'none' | 'line' | 'dotted' | 'thick';

export type BackgroundSize = 'cover' | 'contain' | 'auto';
export type BackgroundPosition = 'center' | 'top' | 'bottom' | 'left' | 'right';

export type SurveyDesignSettings = {
  themePreset: string;
  primaryColor: string;
  accentColor: string;
  fontFamily: string;
  headerFontFamily: string;
  headerFontSize: number;
  questionFontFamily: string;
  questionFontSize: number;
  bodyFontFamily: string;
  bodyFontSize: number;
  sectionTitleFontFamily: string;
  sectionTitleFontSize: number;
  logoUrl: string;
  logoFileName: string;
  logoSize: number;
  headerImageUrl: string;
  bannerImageUrl: string;
  bannerFileName: string;
  bannerHeight: number;
  buttonVariant: ButtonVariant;
  backgroundVariant: BackgroundVariant;
  backgroundColor: string;
  backgroundImageUrl: string;
  backgroundFileName: string;
  backgroundSize: BackgroundSize;
  backgroundPosition: BackgroundPosition;
  cardStyle: CardStyle;
  showProgressBar: boolean;
  showQuestionNumbers: boolean;
  spacing: SpacingDensity;
  sectionDividerStyle: SectionDividerStyle;
};

export const DEFAULT_DESIGN_SETTINGS: SurveyDesignSettings = {
  themePreset: 'forest',
  primaryColor: '#6aa84f',
  accentColor: '#517c3f',
  fontFamily: 'Inter',
  headerFontFamily: 'Inter',
  headerFontSize: 24,
  questionFontFamily: 'Inter',
  questionFontSize: 18,
  bodyFontFamily: 'Inter',
  bodyFontSize: 14,
  sectionTitleFontFamily: 'Inter',
  sectionTitleFontSize: 16,
  logoUrl: '',
  logoFileName: '',
  logoSize: 32,
  headerImageUrl: '',
  bannerImageUrl: '',
  bannerFileName: '',
  bannerHeight: 120,
  buttonVariant: 'filled',
  backgroundVariant: 'white',
  backgroundColor: '#ffffff',
  backgroundImageUrl: '',
  backgroundFileName: '',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  cardStyle: 'outlined',
  showProgressBar: true,
  showQuestionNumbers: true,
  spacing: 'comfortable',
  sectionDividerStyle: 'line',
};
