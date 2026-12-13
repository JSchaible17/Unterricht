window.PUTTWERK_BELEGE = [
  {
    "id": "konto",
    "title": "Kontoauszug",
    "type": "Geschäftskonto",
    "number": "2026/12–07",
    "brand": "bbb",
    "amountCents": 24000,
    "category": "Vermögen",
    "hint": "Suche den Schlusskontostand. Die Zeilen darüber zeigen, wie er entstanden ist.",
    "evidence": "Der Schlusskontostand ist ein Guthaben auf Puttwerks Geschäftskonto.",
    "meta": [
      [
        "Kontoinhaber",
        "Puttwerk e. K."
      ],
      [
        "Konto-Nr.",
        "017 840 726"
      ],
      [
        "Auszugsdatum",
        "21.12.2026"
      ]
    ],
    "columns": [
      "Datum",
      "Buchungstext",
      "Betrag"
    ],
    "rows": [
      [
        "18.12.2026",
        "Vorheriger Kontostand",
        "310,00 €"
      ],
      [
        "21.12.2026",
        "Gutschrift aus Verkauf",
        "+ 50,00 €"
      ],
      [
        "21.12.2026",
        "Versanddienstleister",
        "− 120,00 €"
      ]
    ],
    "balanceLabel": "Schlusskontostand am 21.12.2026",
    "balance": "240,00 €",
    "small": "Kontostand als Guthaben in EUR."
  },
  {
    "id": "darlehen",
    "title": "Darlehensübersicht",
    "type": "Bankdarlehen",
    "number": "DL-26-0148",
    "brand": "bbb",
    "amountCents": 180000,
    "category": "Schulden",
    "hint": "Restschuld bedeutet, wie viel vom Kredit noch an die Bank zurückgezahlt werden muss.",
    "evidence": "Die Restschuld gibt an, wie viel Puttwerk der Bank noch schuldet.",
    "meta": [
      [
        "Darlehensnehmer",
        "Puttwerk e. K."
      ],
      [
        "Vertragsnummer",
        "DL-26-0148"
      ],
      [
        "Stand",
        "21.12.2026"
      ]
    ],
    "columns": [
      "Datum",
      "Vorgang",
      "Betrag"
    ],
    "rows": [
      [
        "01.10.2026",
        "Ursprünglicher Darlehensbetrag",
        "2.000,00 €"
      ],
      [
        "18.12.2026",
        "Bisher getilgter Betrag",
        "200,00 €"
      ]
    ],
    "balanceLabel": "Restschuld am 21.12.2026",
    "balance": "1.800,00 €",
    "small": "Restschuld nach der zuletzt verbuchten Tilgung."
  },
  {
    "id": "rechnung",
    "title": "Offene Lieferantenrechnung",
    "type": "Materiallieferung",
    "number": "RE-26-0872",
    "brand": "lieferant",
    "amountCents": 3600,
    "category": "Schulden",
    "hint": "Suche den offenen Betrag. „Offen“ bedeutet hier, dass der Betrag noch nicht bezahlt ist.",
    "evidence": "Puttwerk muss den offenen Rechnungsbetrag noch an den Lieferanten zahlen.",
    "meta": [
      [
        "Rechnung an",
        "Puttwerk e. K."
      ],
      [
        "Rechnungsdatum",
        "17.12.2026"
      ],
      [
        "Zahlbar bis",
        "31.12.2026"
      ]
    ],
    "columns": [
      "Pos.",
      "Material",
      "Betrag"
    ],
    "rows": [
      [
        "1",
        "Schutzvlies · 10 m",
        "20,00 €"
      ],
      [
        "2",
        "Füllpapier · 2 kg",
        "10,25 €"
      ],
      [
        "",
        "Zwischensumme netto",
        "30,25 €"
      ],
      [
        "",
        "Umsatzsteuer 19 %",
        "5,75 €"
      ]
    ],
    "balanceLabel": "Offener Betrag am 21.12.2026",
    "balance": "36,00 €",
    "small": "Zahlungsstatus am Stichtag: offen."
  }
];
