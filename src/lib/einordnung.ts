// Einordnungs-Kennzahlen für die Kampagnenseite — kuratierte Auswahl aus
// data/einordnung.json (recherchierte Kennzahlen und Befunde mit Quellen-URLs).
//
// Bewusst als statisches Modul statt in `leerstand_stats`: Das sind redaktionelle
// Einordnungszahlen der Startseite (mit Quellenlink je Wert), keine amtliche
// Bezirksstatistik. Wer Werte aktualisiert, aktualisiert data/einordnung.json mit.

export type EinordnungKennzahl = {
  wert: number
  einheit: string
  jahr: number | null
  quelleUrl: string
  quelleTitel: string
}

const DESTATIS_ZENSUS = {
  quelleUrl:
    'https://www.destatis.de/DE/Presse/Pressemitteilungen/Zensus2022-Pressemitteilungen/PM_zenus2022_46.html',
  quelleTitel: 'Statistisches Bundesamt (Destatis), Zensus 2022',
}

const AMT_STATISTIK_FERTIGSTELLUNGEN = {
  quelleUrl: 'https://www.statistik-berlin-brandenburg.de/070-2025/',
  quelleTitel: 'Amt für Statistik Berlin-Brandenburg, PM 070-2025',
}

const AMT_STATISTIK_GENEHMIGUNGEN = {
  quelleUrl: 'https://www.statistik-berlin-brandenburg.de/presse/2026/50-baugenehmigungen-2025-berlin/',
  quelleTitel: 'Amt für Statistik Berlin-Brandenburg, PM zu Baugenehmigungen 2025',
}

const PARDOK_19_24689 = {
  quelleUrl: 'https://pardok.parlament-berlin.de/starweb/adis/citat/VT/19/SchrAnfr/S19-24689.pdf',
  quelleTitel: 'Abgeordnetenhaus Berlin, Schriftliche Anfrage 19/24689 (Antwort SenStadt, 22.01.2026)',
}

export const EINORDNUNG = {
  /** Zensus 2022: leerstehende Wohnungen in Berlin (alle Leerstandsarten). */
  zensusLeerBerlin: { wert: 40681, einheit: 'Wohnungen', jahr: 2022, ...DESTATIS_ZENSUS },
  /** Zensus 2022: Leerstandsquote Berlin. */
  zensusQuoteBerlin: { wert: 1.97, einheit: 'Prozent', jahr: 2022, ...DESTATIS_ZENSUS },
  /** Zensus 2022: Leerstandsquote bundesweit. */
  zensusQuoteBund: { wert: 4.3, einheit: 'Prozent', jahr: 2022, ...DESTATIS_ZENSUS },
  /** Anteil des Berliner Leerstands, der < 3 Monate bestand (Fluktuation). */
  anteilUnter3Monate: { wert: 41, einheit: 'Prozent', jahr: 2022, ...DESTATIS_ZENSUS },
  /** Anteil des Berliner Leerstands, der ≥ 12 Monate bestand. */
  anteilUeber12Monate: { wert: 29, einheit: 'Prozent', jahr: 2022, ...DESTATIS_ZENSUS },
  /** Bundesweit: Anteil Leerstand ≥ 12 Monate (zum Vergleich). */
  anteilUeber12MonateBund: { wert: 50, einheit: 'Prozent', jahr: 2022, ...DESTATIS_ZENSUS },
  /** Anteil Leerstand wegen laufender/geplanter Baumaßnahmen (bundesweit). */
  anteilBaumassnahmen: {
    wert: 25,
    einheit: 'Prozent',
    jahr: 2022,
    quelleUrl:
      'https://www.zensus2022.de/DE/Aktuelles/PM_Zensus_2022_Ergebnisveroeffentlichung_Wohnungen_Leerstand.html',
    quelleTitel: 'Statistisches Bundesamt / Zensus 2022',
  },
  /** Untere Grenze der als gesund geltenden Fluktuationsreserve. */
  fluktuationsreserveMin: {
    wert: 2,
    einheit: 'Prozent',
    jahr: null,
    quelleUrl: 'https://wohnungswirtschaft.online/leerstand/',
    quelleTitel: 'BBSR-Systematik (Wohnungs- und Immobilienmärkte 2016), via wohnungswirtschaft.online',
  },
  /** Obere Grenze der als gesund geltenden Fluktuationsreserve. */
  fluktuationsreserveMax: {
    wert: 3,
    einheit: 'Prozent',
    jahr: null,
    quelleUrl: 'https://wohnungswirtschaft.online/leerstand/',
    quelleTitel: 'BBSR-Systematik (Wohnungs- und Immobilienmärkte 2016), via wohnungswirtschaft.online',
  },
  /** Marktaktiver Leerstand Berlin laut CBRE/Berlin-Hyp Wohnmarktreport. */
  marktaktivBerlinCbre: {
    wert: 0.3,
    einheit: 'Prozent',
    jahr: 2024,
    quelleUrl: 'https://www.cbre.de/press-releases/berlin-hyp-und-cbre-wohnmarktreport-berlin-2026',
    quelleTitel: 'CBRE / Berlin Hyp, Wohnmarktreport Berlin 2026',
  },
  /** Alternative empirica-Zahl: marktaktiver Leerstand Berlin (≈ 18.000 WE). */
  marktaktivBerlinEmpirica: {
    wert: 1.1,
    einheit: 'Prozent',
    jahr: null,
    quelleUrl:
      'https://www.tagesspiegel.de/berlin/wohnungsnot-leerstand-in-berlin-alles-spekulation/22590984.html',
    quelleTitel: 'Tagesspiegel / empirica (Reiner Braun)',
  },
  /** Marktaktiver Leerstand Berlin, absolute Näherung der empirica-Zahl. */
  marktaktivBerlinWohnungen: {
    wert: 18000,
    einheit: 'Wohnungen',
    jahr: null,
    quelleUrl:
      'https://www.tagesspiegel.de/berlin/wohnungsnot-leerstand-in-berlin-alles-spekulation/22590984.html',
    quelleTitel: 'Tagesspiegel / empirica (Reiner Braun)',
  },
  /** Senatsziel: Neubau pro Jahr. */
  neubauZielProJahr: {
    wert: 20000,
    einheit: 'Wohnungen/Jahr',
    jahr: 2026,
    quelleUrl: 'https://www.berlin.de/zuhause/berlin-braucht-wohnungen/',
    quelleTitel: 'Land Berlin, „Berlin braucht Wohnungen"',
  },
  /** Baufertigstellungen Berlin 2024. */
  fertigstellungen2024: { wert: 15362, einheit: 'Wohnungen', jahr: 2024, ...AMT_STATISTIK_FERTIGSTELLUNGEN },
  /** Baufertigstellungen Berlin 2023. */
  fertigstellungen2023: { wert: 15965, einheit: 'Wohnungen', jahr: 2023, ...AMT_STATISTIK_FERTIGSTELLUNGEN },
  /** Baugenehmigungen Berlin 2024 — Tiefstand seit 2012. */
  genehmigungen2024: { wert: 9772, einheit: 'Wohnungen', jahr: 2024, ...AMT_STATISTIK_GENEHMIGUNGEN },
  /** Baugenehmigungen Berlin 2025 — erster Anstieg nach acht Rückgangsjahren. */
  genehmigungen2025: { wert: 13754, einheit: 'Wohnungen', jahr: 2025, ...AMT_STATISTIK_GENEHMIGUNGEN },
  /** Neubaubedarf Berlin bis 2040 laut StEP Wohnen / IBB. */
  neubaubedarf2040: {
    wert: 222000,
    einheit: 'Wohnungen',
    jahr: 2040,
    quelleUrl:
      'https://www.ibb.de/media/dokumente/publikationen/berliner-wohnungsmarkt/wohnungsmarktbericht/2025/ibb-wmb-2025-zusammenfassung_de.pdf',
    quelleTitel: 'IBB Wohnungsmarktbericht 2025 (StEP Wohnen 2040)',
  },
  /** Aktuelles Wohnungsdefizit Berlin laut Pestel-Institut. */
  defizitPestel: {
    wert: 56000,
    einheit: 'Wohnungen',
    jahr: 2025,
    quelleUrl:
      'https://www.tagesspiegel.de/berlin/berliner-wirtschaft/berliner-immobilienmarkt-laut-studie-fehlen-56000-wohnungen-14764520.html',
    quelleTitel: 'Pestel-Institut, via Tagesspiegel (11/2025)',
  },
  /** Wegen Leerstands zurückgeführte Wohnungen 2023 — Summe aller meldenden Bezirke. */
  zweckentfremdungRueckfuehrung2023: {
    wert: 1693,
    einheit: 'Wohnungen',
    jahr: 2023,
    ...PARDOK_19_24689,
  },
} satisfies Record<string, EinordnungKennzahl>

export type EinordnungZitat = {
  zitat: string
  wer: string
  quelleUrl: string
  quelleTitel: string
}

export const EINORDNUNG_ZITATE: EinordnungZitat[] = [
  {
    zitat: 'Spekulativer Leerstand ist nicht die Ursache der aktuellen Wohnungsnot.',
    wer: 'Reiner Braun, Vorstand des Forschungsinstituts empirica',
    quelleUrl:
      'https://www.tagesspiegel.de/berlin/wohnungsnot-leerstand-in-berlin-alles-spekulation/22590984.html',
    quelleTitel: 'Tagesspiegel: „Leerstand in Berlin? Alles Spekulation"',
  },
  {
    zitat:
      'Angesichts der anhaltend hohen Nachfrage nach städtischem Wohnraum wäre es für die Politik entscheidend, den Fokus stärker auf eine Ausweitung des Angebots zu legen.',
    wer: 'Falck / Krause / Zamorski, ifo Schnelldienst 10/2025',
    quelleUrl:
      'https://www.ifo.de/publikationen/2025/aufsatz-zeitschrift/mieten-wachstumshemmnis-und-sozialer-sprengstoff',
    quelleTitel: 'ifo Institut: „Mieten — Wachstumshemmnis und sozialer Sprengstoff?"',
  },
  {
    zitat:
      'Beim Bauüberhang finden sich keine Hinweise auf langjährig verzögerte oder durch Spekulation betroffene Bauvorhaben.',
    wer: 'IBB Wohnungsmarktbericht 2025 (Realisierungsquote: 88,8 %)',
    quelleUrl:
      'https://www.ibb.de/media/dokumente/publikationen/berliner-wohnungsmarkt/wohnungsmarktbericht/2025/ibb-wmb-2025-zusammenfassung_de.pdf',
    quelleTitel: 'IBB Wohnungsmarktbericht 2025',
  },
]
