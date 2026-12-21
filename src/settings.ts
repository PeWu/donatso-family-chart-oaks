/**
 * Settings schema definition, defaults, and typed accessors for Donatso Family Chart.
 */
import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';
import { getMessages } from './i18n.js';

export type CardStyleOption = 'svg' | 'imageCircleRect' | 'imageCircle' | 'rect';
export type OrientationOption = 'vertical' | 'horizontal';

export const DEFAULT_SETTINGS: SettingsValues = {
  orientation: 'vertical',
  cardStyle: 'svg',
  ancestryDepth: 4,
  progenyDepth: 3,
  showSiblings: true,
  duplicateToggle: true,
  showDates: true,
  showAvatars: true,
  showMarriageYears: true,
  showMiniTree: true,
};

/**
 * Builds the localized OAKS settings schema for layout and card display options.
 */
export function buildSettingsSchema(locale: string): SettingsSchema {
  const s = getMessages(locale);
  return {
    sections: [
      {
        id: 'layout',
        title: s.layoutSection,
        fields: [
          {
            key: 'orientation',
            type: 'select',
            label: s.orientation,
            options: [
              { value: 'vertical', label: s.vertical },
              { value: 'horizontal', label: s.horizontal },
            ],
            default: 'vertical',
          },
          {
            key: 'cardStyle',
            type: 'select',
            label: s.cardStyle,
            options: [
              { value: 'svg', label: s.styleSvg },
              { value: 'imageCircleRect', label: s.styleCircleRect },
              { value: 'imageCircle', label: s.styleCircle },
              { value: 'rect', label: s.styleRect },
            ],
            default: 'svg',
          },
          {
            key: 'ancestryDepth',
            type: 'number',
            label: s.ancestryDepth,
            min: 1,
            max: 8,
            step: 1,
            default: 4,
          },
          {
            key: 'progenyDepth',
            type: 'number',
            label: s.progenyDepth,
            min: 1,
            max: 8,
            step: 1,
            default: 3,
          },
          {
            key: 'showSiblings',
            type: 'boolean',
            label: s.showSiblings,
            default: true,
          },
          {
            key: 'duplicateToggle',
            type: 'boolean',
            label: s.duplicateToggle,
            default: true,
          },
        ],
      },
      {
        id: 'cards',
        title: s.cardsSection,
        fields: [
          { key: 'showDates', type: 'boolean', label: s.showDates, default: true },
          { key: 'showAvatars', type: 'boolean', label: s.showAvatars, default: true },
          {
            key: 'showMarriageYears',
            type: 'boolean',
            label: s.showMarriageYears,
            description: s.showMarriageYearsDesc,
            default: true,
          },
          { key: 'showMiniTree', type: 'boolean', label: s.showMiniTree, default: true },
        ],
      },
    ],
  };
}

/**
 * Normalizes the orientation setting to `'vertical'` or `'horizontal'`.
 */
export function getOrientation(settings: SettingsValues): OrientationOption {
  return settings.orientation === 'horizontal' ? 'horizontal' : 'vertical';
}

/**
 * Normalizes the card style setting to one of the four supported modes.
 */
export function getCardStyle(settings: SettingsValues): CardStyleOption {
  const s = String(settings.cardStyle ?? 'svg');
  if (s === 'imageCircleRect' || s === 'imageCircle' || s === 'rect') return s;
  return 'svg';
}

/**
 * Reads and clamps an ancestor or descendant generation depth setting to `[1, 8]`.
 */
export function getDepth(
  settings: SettingsValues,
  key: 'ancestryDepth' | 'progenyDepth',
  fallback: number,
): number {
  const n = Number(settings[key] ?? fallback);
  return Number.isFinite(n) ? Math.max(1, Math.min(8, Math.round(n))) : fallback;
}
