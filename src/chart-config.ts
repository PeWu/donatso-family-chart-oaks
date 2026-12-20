/**
 * Configures a `family-chart` instance with layout spacing, generation depths,
 * SVG or HTML card templates, XSS-safe text escaping, and interactive callbacks.
 */
import type { SettingsValues } from '@oaksjs/plugin';
import { escapeHtml, escapeXml } from '@oaksjs/plugin/helpers';
import type { Chart, TreeDatum } from 'family-chart';
import { spousePairKey, type FamilyChartDatum, type FamilyChartPersonFields } from './adapter.js';
import { getDepth, getOrientation, type CardStyleOption } from './settings.js';

export const INTERACTIVE_TRANSITION_MS = 450;

export interface ChartConfigOptions {
  style: CardStyleOption;
  settings: SettingsValues;
  marriageLabels: ReadonlyMap<string, string>;
  interactive: boolean;
  onCardClick?: (e: MouseEvent, d: TreeDatum) => void;
  isSelectedNonRoot?: (personId: string) => boolean;
}

/**
 * Applies layout spacing, depth limits, marriage labels, and SVG/HTML card renderers
 * to a `family-chart` instance.
 */
export function configureCardAndLayout(chart: Chart, options: ChartConfigOptions): void {
  const { style, settings, marriageLabels, interactive, onCardClick, isSelectedNonRoot } = options;
  const orient = getOrientation(settings);

  if (orient === 'horizontal') {
    chart.setOrientationHorizontal();
    chart.setCardXSpacing(style === 'svg' ? 295 : 260);
    chart.setCardYSpacing(style === 'svg' ? 125 : 155);
  } else {
    chart.setOrientationVertical();
    chart.setCardXSpacing(style === 'svg' ? 295 : 260);
    chart.setCardYSpacing(style === 'svg' ? 145 : 170);
  }

  chart.setAncestryDepth(getDepth(settings, 'ancestryDepth', 4));
  chart.setProgenyDepth(getDepth(settings, 'progenyDepth', 3));
  chart.setShowSiblingsOfMain(Boolean(settings.showSiblings));
  chart.setDuplicateBranchToggle(Boolean(settings.duplicateToggle));
  chart.setSingleParentEmptyCard(false);
  chart.setTransitionTime(interactive ? INTERACTIVE_TRANSITION_MS : 0);

  // Guard against upstream family-chart leaving psx/psy undefined on sibling nodes,
  // which otherwise produces `transform="translate(undefined, undefined)"` on card enter.
  if (typeof chart.setBeforeUpdate === 'function') {
    chart.setBeforeUpdate(() => {
      const tree = chart.store?.getTree?.();
      if (!tree?.data) return;
      for (const d of tree.data) {
        const node = d as TreeDatum & { psx?: number; psy?: number };
        if (!Number.isFinite(node.x)) node.x = 0;
        if (!Number.isFinite(node.y)) node.y = 0;
        if (!Number.isFinite(node.psx)) node.psx = node.x;
        if (!Number.isFinite(node.psy)) node.psy = node.y;
      }
    });
  }

  // family-chart's linkSpouseText positions labels for vertical orientation only
  if (settings.showMarriageYears && orient === 'vertical') {
    chart.setLinkSpouseText((sp1: TreeDatum, sp2: TreeDatum) => {
      return marriageLabels.get(spousePairKey(sp1.data.id, sp2.data.id)) ?? '';
    });
  } else {
    chart.setLinkSpouseText(null);
  }

  const showDates = Boolean(settings.showDates);
  const showMiniTree = Boolean(settings.showMiniTree);

  const enhanceCardElement = (el: Element, d: TreeDatum) => {
    const cardEl = el.querySelector('.card');
    if (!cardEl) return;
    const person = d.data.data as Partial<FamilyChartPersonFields>;
    const name = person.fullName || d.data.id;
    const ariaLabel = person.lifespan ? `${name} (${person.lifespan})` : name;
    cardEl.setAttribute('data-id', d.data.id);
    cardEl.setAttribute('tabindex', '0');
    cardEl.setAttribute('role', 'button');
    cardEl.setAttribute('aria-label', ariaLabel);
    cardEl.classList.toggle('oaks-selected', Boolean(isSelectedNonRoot?.(d.data.id)));
  };

  if (style === 'svg') {
    const cardSvg = chart.setCardSvg();
    cardSvg.setCardDim({
      w: 248,
      h: 74,
      text_x: 74,
      text_y: 19,
      img_w: 60,
      img_h: 60,
      img_x: 7,
      img_y: 7,
    });
    cardSvg.setMiniTree(showMiniTree);
    // Security: strictly escape all GEDCOM strings before family-chart interpolates them into SVG innerHTML
    const svgDisplays: Array<(d: FamilyChartDatum) => string> = [
      (d) => escapeXml(d.data.fullName || d.id),
    ];
    if (showDates) {
      svgDisplays.push((d) => escapeXml(d.data.lifespan || ''));
    }
    svgDisplays.push((d) => escapeXml(d.data.birthPlace || d.data.occupation || ''));
    cardSvg.setCardDisplay(svgDisplays);

    if (interactive) {
      if (onCardClick) cardSvg.setOnCardClick(onCardClick);
      cardSvg.setOnCardUpdate(function (this: Element, d: TreeDatum) {
        enhanceCardElement(this, d);
      });
    }
  } else {
    const cardHtml = chart.setCardHtml();
    cardHtml.setStyle(style);
    cardHtml.setMiniTree(showMiniTree);
    cardHtml.setCardImageField('avatar');
    // Security: strictly escape all GEDCOM strings before family-chart interpolates them into HTML innerHTML
    const htmlDisplays: Array<(d: FamilyChartDatum) => string> = [
      (d) => escapeHtml(d.data.fullName || d.id),
    ];
    if (showDates) {
      htmlDisplays.push((d) => escapeHtml(d.data.lifespan || ''));
    }
    cardHtml.setCardDisplay(htmlDisplays);

    if (interactive) {
      if (onCardClick) cardHtml.setOnCardClick(onCardClick);
      cardHtml.setOnHoverPathToMain();
      cardHtml.setOnCardUpdate(function (this: Element, d: TreeDatum) {
        enhanceCardElement(this, d);
      });
    }
  }
}
