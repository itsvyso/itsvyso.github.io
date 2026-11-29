/**
 * BAZA REALIZACJI PORTFOLIO | KAROL WYSOCKI
 * ============================================================
 * Jak dodać nową realizację:
 * 1. Skopiuj jeden z obiektów w tablicy PORTFOLIO_PROJECTS poniżej.
 * 2. Ustaw `categories` (do wyboru: 'youtube', 'reels', 'realestate').
 * 3. Jeśli masz film na YouTube: ustaw `previewType: 'youtube'` i wpisz `youtubeId` (ID filmu lub cały link z YouTube).
 * 4. Jeśli masz lokalny plik MP4 w `assets/media/`: ustaw `previewType: 'local-video'` i ścieżkę w `videoSrc`.
 * 5. Zapisz plik, a karty i filtry na stronie zaktualizują się automatycznie.
 */
window.PORTFOLIO_PROJECTS = [
  {
    id: 'rolki-organiczne-social',
    categories: ['reels'],
    categoryLabel: 'Rolki & Social Media',
    format: '9:16 • Reels / TikTok / Shorts',
    title: 'Rolki Organiczne & Social Media',
    context: 'Projekt z portfolio Behance',
    summary:
      'Krótkie formy pionowe projektowane pod zatrzymanie uwagi od pierwszej sekundy: mocny hook otwierający (0-3 s), rytmiczne cięcia pod mowę, czytelne animowane napisy i wsparcie efektami SFX.',
    deliverables: ['Hooki 0-3 s', 'Dynamiczne cięcia', 'Napisy w AE'],
    software: 'Premiere Pro • After Effects',
    previewType: 'behance-card',
    imageSrc: 'assets/img/real-reels-ads.jpg',
    youtubeId: '',
    externalUrl: 'https://www.behance.net/gallery/258051513/Rolki-Reklamowe-Organiczne-Paid-AdsReelsTikTok',
    externalLabel: 'Zobacz na Behance',
    quoteCategory: 'Rolki Organiczne (Reels / TikTok / Shorts)',
    quoteScope: 'Tylko montaż (mam własne nagrania, praca zdalna)'
  },
  {
    id: 'youtube-longform-produkcja',
    categories: ['youtube'],
    categoryLabel: 'YouTube Long-form',
    format: '16:9 • Duże formaty',
    title: 'Montaż dużych formatów YouTube',
    context: 'Produkcje o wysokich zasięgach',
    summary:
      'Montaż pełnometrażowych materiałów rozrywkowych i wieloosobowych na YouTube: selekcja najmocniejszych scen z wielu godzin surówki, dynamiczny pacing, wyczucie timingu oraz dopracowany sound design.',
    deliverables: ['Montaż & Pacing', 'Sound Design', 'Storytelling 16:9'],
    software: 'Premiere Pro • After Effects',
    previewType: 'behance-card',
    imageSrc: 'assets/img/real-youtube-longform.jpg',
    youtubeId: '',
    externalUrl: 'https://www.behance.net/gallery/254120255/YouTube-Vlogi-Long-Form-(Retencja-Storytelling)',
    externalLabel: 'Zobacz na Behance',
    quoteCategory: 'YouTube Long-form & Duże formaty',
    quoteScope: 'Tylko montaż (mam własne nagrania, praca zdalna)'
  },
  {
    id: 'nieruchomosci-4-pokoje',
    categories: ['realestate'],
    categoryLabel: 'Realizacje video',
    format: 'Nagranie + Montaż • 60 m²',
    title: 'Prezentacja mieszkania: 4 pokoje (60 m²)',
    context: 'Realizacja lokalna, Białystok',
    summary:
      'Kompleksowa realizacja wnętrza od ujęć na miejscu po finalny montaż: płynne prowadzenie kamery, przestrzenny tracking napisów metrażu 3D w After Effects, dobór muzyki i spójna kolorystyka.',
    deliverables: ['Nagrania na miejscu', 'Tracking 3D w AE', 'Color Grading'],
    software: 'Premiere Pro • After Effects • Photoshop',
    previewType: 'behance-card',
    imageSrc: 'assets/img/real-nieruchomosci.jpg',
    youtubeId: '',
    externalUrl: 'https://www.behance.net/gallery/254115921/Wideo-Nieruchomosci-3D-Camera-Tracking',
    externalLabel: 'Zobacz na Behance',
    quoteCategory: 'Realizacje video',
    quoteScope: 'Nagranie + Montaż (Białystok i okolice)'
  }
];
