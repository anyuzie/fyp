// src/utils/designStyleMapper.ts
import type { SurveyDesignSettings } from '@/src/types/design';

type SxObject = Record<string, unknown>;

export function mapDesignToContainerStyle(s: SurveyDesignSettings): SxObject {
  const bgMap: Record<string, string> = {
    white: '#ffffff',
    subtle: '#f5f5f5',
    branded: `${s.primaryColor}14`,
  };

  const style: SxObject = {
    backgroundColor: bgMap[s.backgroundVariant] ?? '#ffffff',
    fontFamily: `'${s.bodyFontFamily}', sans-serif`,
    padding: { xs: 3, md: 12 },
    minHeight: '100%',
  };

  if (s.backgroundVariant === 'custom_color') {
    style.backgroundColor = s.backgroundColor;
  } else if (s.backgroundVariant === 'custom_image' && s.backgroundImageUrl) {
    style.backgroundImage = `url(${s.backgroundImageUrl})`;
    style.backgroundSize = s.backgroundSize;
    style.backgroundPosition = s.backgroundPosition;
    style.backgroundRepeat = 'no-repeat';
  }

  return style;
}

export function mapDesignToCardStyle(s: SurveyDesignSettings): SxObject {
  const base: SxObject = {
    borderRadius: 3,
    fontFamily: `'${s.bodyFontFamily}', sans-serif`,
    backgroundColor: '#ffffff',
  };

  if (s.cardStyle === 'flat') return { ...base, border: 'none', boxShadow: 'none' };
  if (s.cardStyle === 'elevated')
    return { ...base, border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.10)' };
  return { ...base, border: '1px solid #ebebf0', boxShadow: 'none' };
}

export function mapDesignToButtonStyle(s: SurveyDesignSettings): SxObject {
  const base: SxObject = {
    textTransform: 'none',
    fontFamily: "'Inter', sans-serif",
    fontWeight: 600,
    px: 2,
    py: 0.5,
  };

  if (s.buttonVariant === 'outlined') {
    return {
      ...base,
      borderRadius: 2,
      border: `2px solid ${s.primaryColor}`,
      color: s.primaryColor,
      bgcolor: 'transparent',
    };
  }

  if (s.buttonVariant === 'rounded') {
    return {
      ...base,
      borderRadius: 999,
      bgcolor: s.primaryColor,
      color: '#ffffff',
    };
  }

  return {
    ...base,
    borderRadius: 2,
    bgcolor: s.primaryColor,
    color: '#ffffff',
  };
}

export function mapDesignToDividerStyle(s: SurveyDesignSettings): SxObject {
  if (s.sectionDividerStyle === 'none') return { display: 'none' };
  if (s.sectionDividerStyle === 'dotted')
    return { borderStyle: 'dotted', borderColor: '#ebebf0', my: 2 };
  if (s.sectionDividerStyle === 'thick')
    return { borderBottomWidth: 3, borderColor: s.primaryColor, my: 2 };
  return { borderColor: '#ebebf0', my: 2 };
}

export function spacingToPx(density: SurveyDesignSettings['spacing']): number {
  if (density === 'compact') return 16;
  if (density === 'spacious') return 40;
  return 24;
}

export function spacingToCardPadding(density: SurveyDesignSettings['spacing']): number {
  if (density === 'compact') return 2;
  if (density === 'spacious') return 4;
  return 3;
}
