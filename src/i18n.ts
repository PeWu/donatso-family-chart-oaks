/**
 * Localization catalogs (English and Polish) for the Donatso Family Chart plugin UI
 * and settings schema.
 */

export const I18N = {
  en: {
    layoutSection: 'Tree layout',
    cardsSection: 'Cards & details',
    orientation: 'Orientation',
    vertical: 'Vertical',
    horizontal: 'Horizontal',
    cardStyle: 'Card style',
    styleSvg: 'Vector',
    styleCircleRect: 'Card + avatar',
    styleCircle: 'Avatar',
    styleRect: 'Compact',
    ancestryDepth: 'Ancestor generations',
    progenyDepth: 'Descendant generations',
    showSiblings: 'Show siblings of root',
    duplicateToggle: 'Duplicate branch toggles',
    showDates: 'Show birth/death years',
    showAvatars: 'Show portraits',
    showMarriageYears: 'Show marriage years',
    showMarriageYearsDesc: 'Vertical layout only',
    showMiniTree: 'Show mini-tree icons',
    zoomOut: 'Zoom out',
    fitBtn: 'Fit',
    zoomIn: 'Zoom in',
    centerBtn: 'Center on root',
    setRoot: 'Show chart for this person',
    selectedPersonFallback: 'Selected person',
    dismissNotice: 'Dismiss',
    loading: 'Loading family chart…',
    noRoot: 'Select a person to display the family chart.',
    notFound: 'Selected person could not be found in this dataset.',
    empty: 'No family members to display.',
    loadError: 'Failed to load family data. Please try again.',
    chartLabel: 'Family tree chart',
    parentNotice: 'Only one parent family is shown per person. Cyclic parent links are omitted.',
    partialNotice: 'Showing a bounded neighborhood from a remote data source.',
    unknownName: 'N.N.',
    marriagePrefix: 'm. ',
    exportTitle: 'Donatso Family Chart',
  },
  pl: {
    layoutSection: 'Układ drzewa',
    cardsSection: 'Karty i szczegóły',
    orientation: 'Orientacja',
    vertical: 'Pionowo',
    horizontal: 'Poziomo',
    cardStyle: 'Styl kart',
    styleSvg: 'Wektorowe',
    styleCircleRect: 'Karta + zdjęcie',
    styleCircle: 'Zdjęcie',
    styleRect: 'Kompaktowe',
    ancestryDepth: 'Pokolenia przodków',
    progenyDepth: 'Pokolenia potomków',
    showSiblings: 'Pokaż rodzeństwo osoby głównej',
    duplicateToggle: 'Przełączniki duplikatów',
    showDates: 'Pokaż lata życia',
    showAvatars: 'Pokaż portrety',
    showMarriageYears: 'Pokaż lata ślubów',
    showMarriageYearsDesc: 'Tylko układ pionowy',
    showMiniTree: 'Pokaż ikony poddrzewa',
    zoomOut: 'Pomniejsz',
    fitBtn: 'Dopasuj',
    zoomIn: 'Powiększ',
    centerBtn: 'Wyśrodkuj na osobie głównej',
    setRoot: 'Ustaw jako osobę główną',
    selectedPersonFallback: 'Wybrana osoba',
    dismissNotice: 'Zamknij',
    loading: 'Wczytywanie drzewa rodzinnego…',
    noRoot: 'Wybierz osobę, aby wyświetlić drzewo rodzinne.',
    notFound: 'Nie znaleziono wybranej osoby w tym zbiorze danych.',
    empty: 'Brak osób do wyświetlenia.',
    loadError: 'Nie udało się wczytać danych rodzinnych. Spróbuj ponownie.',
    chartLabel: 'Wykres drzewa rodzinnego',
    parentNotice:
      'Dla każdej osoby pokazano najwyżej jedną rodzinę rodziców. Pominięto cykliczne powiązania.',
    partialNotice: 'Wyświetlanie ograniczonego otoczenia ze zdalnego źródła danych.',
    unknownName: 'N.N.',
    marriagePrefix: 'śl. ',
    exportTitle: 'Drzewo rodzinne Donatso',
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
