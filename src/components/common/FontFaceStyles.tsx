import React from 'react';
import { API_BASE_URL } from '../../services/api/config';
import type { useFontFaceStyles } from '../../hooks/useStudioScreens';
import type { FontItem } from '../../types';

const FORMAT_LABELS: Record<FontItem['format'], string> = {
  TTF: 'truetype',
  OTF: 'opentype',
  WOFF: 'woff',
  WOFF2: 'woff2',
};

export const FontFaceStyles: React.FC<ReturnType<typeof useFontFaceStyles>> = ({ fonts }) => {
  const libraryRules = fonts
    .filter((font) => font.status === 'Active' && font.fileUrl && font.cssFamily)
    .map(
      (font) =>
        `@font-face{font-family:"${font.cssFamily}";src:url("${API_BASE_URL}${font.fileUrl}") format("${FORMAT_LABELS[font.format]}");font-style:normal;font-weight:400;font-display:swap;}`
    )
    .join('\n');

  return <style>{libraryRules}</style>;
};
