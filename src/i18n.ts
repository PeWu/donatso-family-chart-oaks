/**
 * Localization catalogs (English and Polish) for the Donatso Family Chart plugin UI
 * and settings schema.
 */

export const I18N = {
  en: {
    layoutSection: 'Tree Layout',
    cardsSection: 'Cards & Details',
    orientation: 'Orientation',
    vertical: 'Vertical',
    horizontal: 'Horizontal',
    cardStyle: 'Card Style',
    styleSvg: 'Vector Cards (SVG)',
    styleCircleRect: 'Card + Circle Avatar',
    styleCircle: 'Circle Avatar',
    styleRect: 'Compact Rectangle',
    ancestryDepth: 'Ancestor Generations',
    progenyDepth: 'Descendant Generations',
    showSiblings: 'Show Siblings of Root',
    duplicateToggle: 'Duplicate Branch Toggles',
    showDates: 'Show Birth / Death Years',
    showAvatars: 'Show Portrait Avatars',
    showMarriageYears: 'Show Marriage Years',
    showMiniTree: 'Show Mini-Tree Indicators',
    fitBtn: 'Fit',
    centerBtn: 'Center',
    noRoot: 'Select a person to display the family chart.',
    empty: 'No family members to display.',
    partialNotice: 'Showing a bounded neighborhood from a remote data source.',
  },
  pl: {
    layoutSection: 'Układ drzewa',
    cardsSection: 'Karty i szczegóły',
    orientation: 'Orientacja',
    vertical: 'Pionowo',
    horizontal: 'Poziomo',
    cardStyle: 'Styl kart',
    styleSvg: 'Karty wektorowe (SVG)',
    styleCircleRect: 'Karta + okrągłe zdjęcie',
    styleCircle: 'Okrągłe zdjęcie',
    styleRect: 'Kompaktowy prostokąt',
    ancestryDepth: 'Pokolenia przodków',
    progenyDepth: 'Pokolenia potomków',
    showSiblings: 'Pokaż rodzeństwo korzenia',
    duplicateToggle: 'Przełączniki duplikatów',
    showDates: 'Pokaż lata życia',
    showAvatars: 'Pokaż portrety',
    showMarriageYears: 'Pokaż lata ślubów',
    showMiniTree: 'Pokaż ikony poddrzewa',
    fitBtn: 'Dopasuj',
    centerBtn: 'Wyśrodkuj',
    noRoot: 'Wybierz osobę, aby wyświetlić drzewo rodzinne.',
    empty: 'Brak osób do wyświetlenia.',
    partialNotice: 'Wyświetlanie ograniczonego otoczenia ze zdalnego źródła danych.',
  },
} as const;

export type PluginMessages = (typeof I18N)[keyof typeof I18N];

/**
 * Returns the localized message bundle for the given BCP 47 locale tag,
 * falling back to English for unsupported locales.
 */
export function getMessages(locale: string): PluginMessages {
  return locale.toLowerCase().startsWith('pl') ? I18N.pl : I18N.en;
}
