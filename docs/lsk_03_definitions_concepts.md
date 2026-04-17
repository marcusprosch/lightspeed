# Lightspeed K-Series API – Definitionen & Konzepte

> Quelle: https://api-portal.lsk.lightspeed.app/guides/definitions/
> Stand: April 2026

---

## 1. Business-Struktur

### Business
- Oberste Einheit im K-Series System
- Ein Business hat genau eine Business ID
- Land-spezifisch mit Waehrung und Steuern
- Wird hauptsaechlich in der Rich Item API als businessId verwendet

### Business Location
- Einzelner Standort innerhalb eines Business
- Ein Business kann mehrere Business Locations haben (z.B. verschiedene Filialen)
- Wird in den meisten APIs als businessLocationId referenziert
- In Hotels oft je F&B Outlet eine Business Location

### Accounting Groups
- Enthalten Items und Steuersaetze
- Verschiedene Steuersaetze koennen fuer die gleichen Items verwendet werden, sogar auf derselben Rechnung
- Haben eine eindeutige ID innerhalb eines Business und aller verbundenen Business Locations

---

## 2. Accounts und Receipts

### Account
- Stellt eine Bestellung dar, die an die Kueche gesendet wurde (ob abgeschlossen oder nicht)
- Wird im Online Ordering API als ikaccountId referenziert, z.B. 'A51524.1'
- Wird in der Financial API als accountFiscId und initialAccountId referenziert
- Ein Account MUSS keinen entsprechenden Receipt haben

### Receipt
- Wird erstellt, wenn die Bestellung gedruckt wird
- Wird in der Financial API als receiptId referenziert, z.B. 'R51524.1'
- Jeder Receipt hat einen entsprechenden Account
- Draft Receipt: Receipt wurde gedruckt, Bestellung noch nicht abgeschlossen

---

## 3. POS Order Types

### Direct Sale
- Nicht mit einem Tisch verknuepft
- Typisch fuer Counter-Service-Restaurants
- Bei Erstellung werden simultan DREI RTNs gesendet: OPEN, UPDATE, CLOSE

### Table Sale
- Mit einem Tisch im Tischplan verknuepft
- Bei Erstellung: 2 RTNs (OPEN und UPDATE mit identischem Inhalt)
- Jede Modifikation (Item hinzufuegen/loeschen, Transfer, etc.) triggert UPDATE
- Partialzahlung triggert UPDATE
- Vollstaendige Zahlung triggert CLOSE

---

## 4. Device Types

### Active Devices
- Host-POS-Geraete
- Verwalten Datenverkehr zwischen Back Office und allen POS-Geraeten vor Ort
- Koennen Online-Orders empfangen und verarbeiten
- Preferred Active Device: Hauptgeraet wenn mehrere Active Devices vorhanden

### Passive Devices
- Hilfssgeraete mit eingeschraenkter Funktionalitaet
- Nur funktional wenn Active Device im selben Netzwerk verbunden

---

## 5. Modifiers (wichtige Unterscheidung!)

### Im API: 'Modifiers' = NUR Produktionsanweisungen
Im Back Office und Help Center werden 'Modifiers' als Oberbegriff fuer BEIDES verwendet.
In der API gilt:

### Production Instructions (Produktionsanweisungen)
- Informieren Kueche ueber Zubereitungsdetails (z.B. 'rare', 'medium-rare', 'well-done')
- Kein eigener Preis
- Erscheinen NICHT in der Financial API oder in Reports
- Koennen in der Online Ordering API verwendet werden
- Abfragen: GET /o/op/1/menu/modifiers
- Beispielfelder: multiSelectionPermitted, productionInstructionGroupName, ikentooModifierId

### Sub-Items
- Werden an Haupt-Items angehaengt
- Koennen eigenen Preis haben (im Haupt-Item inkludiert oder als Aufpreis)
- Erscheinen in Reports und in der Financial API (in salesLines mit parentLineId)
- Im API-Payload: subItems-Array

---

## 6. Order Profiles (Account Profiles)

Hinweis: In APIs oft noch als 'Account Profile' bezeichnet (historisch).

### Was sind Order Profiles?
Ermoeglicht Benutzern, eine Gruppe von Einstellungen fuer Transaktionen zu definieren:
- Spezifische Preislisten
- Steuerprofile
- Service Charges / Auto-Gratuity
- Takeaway-Einstellungen
- Zeitplaene (Schedules)

### Typen
- **Dine-In:** Standard-Profil (kein Takeaway-Modus)
- **Pickup:** takeawayMode = Pickup
- **Delivery:** takeawayMode = Delivery (Customer immer required)

### Wichtige Felder
- Name: Anzeigename im POS
- Code: Eindeutiger Identifier (auch als accountProfileCode im API verwendet)
- Takeaway Mode: OFF, PICKUP, DELIVERY
- Delivery Delay: Keine, Custom, Kein Lieferzeitpunkt
- Order Completion: Wann als abgeschlossen markiert
- Schedule: Tage/Zeiten wann Profil aktiv ist

---

## 7. Service Charges und Tips

### Tips (Trinkgeld)
- Nicht steuerpflichtig
- Direkt an Mitarbeiter auszuzahlen
- Koennen automatisch ueber Order Profile konfiguriert werden
- Im Financial API: Separate Zeile in der payments-Response

### Service Charge Items
- Prozentualer Aufschlag auf den Bestellbetrag
- Erstellt als 'Price as a percentage' Item
- Kann steuerpflichtig oder nicht steuerpflichtig sein

#### Untaxed Service Charge
- Item mit Price structure 'Price as a percentage'
- Accounting Group mit 0% Steuersatz
- Feld im Financial API: serviceChargeType: 'UNTAXED'

#### Tax-Apportioned Service Charge
- Item mit Price structure 'Price as a percentage'
- Accounting Group mit beliebigem Steuersatz
- Erbt Steuersatz vom jeweiligen Item (proportional)
- Feld im Financial API: serviceChargeType: 'APPORTIONED'

---

## 8. Menus und Items

### Menu
- UI-Interface auf dem iPad (Buttons fuer verfuegbare Items)
- Pro Business Location koennen mehrere Menus existieren
- Nuetzlich um verschiedene Delivery-Plattformen zu bedienen (UberEats, Deliveroo etc.)

### Menu-Struktur
- Main Screen: Oberste Ebene mit Button-Gruppen
- Sub-Screen: Unterkategorien
- ikentooMenuId: Eindeutige ID des Menus

### Item
- Einzelnes Menuelement (Burger, Salat, Getraenk etc.)
- Referenziert per SKU
- Price Modes: Amount (Festpreis), Percent, Positive_open_price, Negative_open_price
- Sharing Types: Global_no_bl, Global, Local, Shared

### Combo / Sequence
- Kombiniert mehrere Items fuer einen Fixpreis
- Item Groups definieren Auswahlregeln (selectPolicy, pricePolicy)

---

## 9. RTNs – Real-Time Notifications

RTNs (Real-Time Notifications) sind Webhook-Benachrichtigungen bei Aenderungen.

### Notification Types
| notificationType | Bedeutung |
|-----------------|-----------|
| OPEN | Bestellung wird eroefffnet / gesendet |
| UPDATE | Bestellung wird geaendert (Item, Zahlung etc.) |
| CLOSE | Bestellung vollstaendig bezahlt |
| CANCELLED | Bestellung storniert |

### Wichtige RTN-Felder
- account.accountNumber: z.B. 'A51524.1'
- account.receiptNumber: z.B. 'R51524.1' (erst bei CLOSE)
- account.type: SALE, SPLIT, TRANSFER, TRANSITORY
- account.originAccountId: Referenz auf Original-Account bei Split
- account.externalReferences: Array mit prefix/reference
- account.transactionLines: Bestellte Items
- account.paymentLines: Angewandte Zahlungen

---

## 10. Transaction Types (Financial API)

| type | Beschreibung |
|------|-------------|
| SALE | Normale Transaktion |
| SPLIT | Getrennte Rechnung (split vom Original) |
| TRANSFER | Uebertragung (z.B. Cross-Business-Location Transfer) |
| TRANSITORY | Offener Account der auf naechsten Geschaeftstag uebertragen wurde |
