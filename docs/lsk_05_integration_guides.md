# Lightspeed K-Series API – Integration Guides

> Quelle: https://api-portal.lsk.lightspeed.app/category/integration-guides
> Stand: April 2026

---

## 1. Reservations for Platforms API

### Was ist die Reservations for Platforms API?
Erlaubt Reservierungs-Integrationen, sich mit Lightspeed K-Series POS-Konten zu verbinden:
- Platform-Profil erstellen
- Integration fuer bestimmte Business Locations aktivieren
- Reservierungsdetails an das POS senden
- Order-Updates vom POS empfangen

Scope: 'reservation-{platform-code}' (platform-code wird vom Lightspeed-Team vergeben)

### Schritt 1: Platform Profile erstellen
POST /reservation/api/1/platform/{platform-code}/profile
- Platform-Profil mit Name, Webhook-URL, etc. einrichten
- Wenn depositSupported=true: Einzahlungen/Vorauszahlungen moeglich

### Schritt 2: Integration aktivieren
POST /reservation/api/1/user/platform/{platform-code}/integration/activate
  businessLocationId: (id der Business Location)
  platform-restaurant: eindeutiger Code fuer den Restaurantstandort

### Schritt 3: Reservation senden
PUT /reservation/api/1/platform/{platform-code}/restaurant/{rest}/reservation/{res}/push

Reservation-Payload:
  status: 'SEATED' oder 'PARTIALLY_SEATED'
  partySize: 2
  guest:
    platformGuestId: 'ABC-123'
    firstName: 'John'
    lastName: 'Smith'
    email: 'john.smith@email.com'
    phone: '+13453455555'
    walkIn: true
  tableNumbers: ['1']
  notes: 'Geburtstag'
  utcScheduledAt: '2026-04-17T19:00:00Z'
  utcUpdatedAt: '2026-04-17T18:00:00Z'
  sequenceId: 1

### Multi-Table Reservations
  tableNumbers: ['1', '2', '3']  // mehrere Tische moeglich

### Deposits (Vorauszahlungen)
In Reservation-Payload einfuegen:
  liability:
    currency: 'USD'
    deposits:
      - platformDepositId: 'unique-deposit-id'
        amount: '10.00'
        voided: false
        utcCreatedAt: '...'

Nach SEATED-Status: Deposit im POS als Zahlung anwendbar.
Deposit kann storniert werden (Partial Payments -> delete payment).

### Back Office Einstellungen
Integrations > Reservations > More details:
- Pay by Deposit: Aktivieren
- Manage Reservations: Button im POS konfigurieren
- Order Settings:
  - Open orders for seated customers (automatisch)
  - Assigned device
  - Default Order Profile
  - Default POS User

### Webhook Notifications
Alle Notifications enthalten:
- notificationType: OPEN, UPDATE, CLOSE
- account: Vollstaendiges Account-Objekt
- businessLocationId
- platformRestaurantId
- sequenceId
- platformReservationId

Split-Order erkennbar an: type='SPLIT', originAccountId/originAccountNumber gesetzt

---

## 2. Gift Cards

### Wichtige Einschraenkungen
- NUR EINLOESUNG (Redemption) ueber API/Web Extension unterstuetzt
- Erstellen/Aufladen von Gift Cards ist NICHT per API moeglich
- Muss direkt im POS oder in der Integration verwaltet werden
- Gift Card = Haftung (Liability) bis zur Einloesung

### Gift Card-Typen im Financial API
Beim Ausstellen einer Gift Card:
  payments: [ { code: 'IKGIFT', netAmountWithTax: '-25.00' }, { code: 'MASTERCARD', netAmountWithTax: '25.00' } ]
  type: 'TRANSFER'
  externalReference: 'GIFT-CARD-NUMBER'

Bei Einloesen:
  payments: [ { code: 'IKGIFT', netAmountWithTax: '5.00' } ]
  salesLines: [ ... normale Verkaufszeilen ... ]

### Back Office Setup
1. Web Extension konfigurieren (Configuration > Settings > Web Extensions)
2. Payment Method erstellen:
   - Typ: 'Other payment method'
   - Code: z.B. 'GCP' (wird in JS-Funktionen verwendet)
   - Name: z.B. 'Gift Card Payment'

### Web Extension Workflow fuer Gift Cards
1. Barcode/NFC scannen: pos_onBarcodeScanEvent(callback) oder pos_onNFCEvent(callback)
2. Kontostand pruefen (externe API des Gift Card-Anbieters)
3. Bestelltotal ermitteln: pos_getCurrentAccount() -> totalAmount inkl. Steuern
4. Zahlung anwenden: pos_addPayment(amountCents, 'GCP', callback)
5. Vollzahlung: pos_payAccount('GCP', callback)
6. Mit Trinkgeld: pos_payAccountWithTips(amountCents, 'GCP', tipCents, callback)
7. Rabatte: pos_getAvailableDiscounts(callback), pos_toggleDiscount(code, lineId, callback)
8. Web Extension schliessen: pos_close()

---

## 3. Property Management Systems (PMS)

### Was ist die PMS-Integration?
Ermoeglicht Hotels, Restaurantkosten direkt auf Zimmernummern zu buchen.
Scope: 'propertymanagement'

### Funktionsweise
1. Gaestsuche: POS sendet Suchanfrage an PMS-Endpoint
2. PMS liefert Liste von Gaesten/Zimmern
3. POS-User waehlt Gast/Zimmer
4. POS sendet Charge-Anfrage an PMS

### PMS Provider konfigurieren
POST /pms/v1/businessLocations/{businessLocationId}/providers
  name: 'Hotel PMS Name'
  endpoint: 'https://your-pms.com/api'  // Basis-URL fuer Search+Charge
  apiKey: 'api-key-fuer-authentifizierung'
  features:
    - 'SEARCH_BY_NAME'  // REQUIRED
    - 'MIRRORING'       // Optional: alle Receipts an PMS spiegeln
    - 'PARTIAL_PAYMENTS' // Optional
    - 'MULTI_PAYMENTS'  // Optional (benoetigt PARTIAL_PAYMENTS)
    - 'SERVICE_CHARGE'  // Optional
    - 'ENRICHED_PAYLOAD' // Optional: erweiterter Payload fuer Tax Exclusive/Multi-Tax

### Payment Method im Back Office erstellen
- Typ: 'Charge to Room'
- Code muss 'IKPMS' bleiben
- PMS Server: 'Other'

### Search Request (vom POS an PMS)
GET /search?businessExternalReference={client-id}&apiKey={api-key}&term={suchbegriff}

Response-Format:
  { success: 'true', reservations: [
    { roomId: '1000', roomDescription: 'Room 1000', clientName: 'Franz Test',
      reservationId: '001', blocked: false }
  ]}

Suchtypen unterstuetzt: Gaestename, Zimmernummer, Partial-Matches, Alphanumerische IDs
Blocked Gaeste: { blocked: true } verhindert Zimmer-Buchung

### Revenue Centers
- In Financial API: revenueCenter und revenueCenterId in Sales/Payment-Lines
- Empfehlung: Revenue Center in Payment.lines verwenden (Ort der Zahlung)

### Hotel Business-Struktur Beispiele
**Example 1 (einfach):** Eine Business mit mehreren Business Locations (eine pro Hotel-Property)
  - Jede BL hat Revenue Centers (POS-Konfigurationen)
**Example 2 (haeufigstes - 90% der Hotels):** Eine Business mit mehreren BLs pro F&B Outlet
  - Cross-Business-Location Transfer wird oft verwendet
**Example 3 (komplex):** Hotel-Kette mit mehreren Properties und Outlets

### Cross-Business-Location Transfer
Bei Transfer zwischen Business Locations:
- Source Location: Charge mit Zahlungsmethode wird erstellt
- Target Location: Account mit negativem Saldo (keine Item-Duplikate)

---

## 4. Inventory Management

### Wichtige Einschraenkung
Inventarstueckzahlen sind NICHT ueber API abrufbar.
Bestandsverfolgung nur durch Ueberwachung der Verkaufsdaten.

### Relevante Endpoints
- GET /f/data/businesses – Businesses
- GET /items/v1/items?businessLocationId={id} – Items der Business Location
- GET /f/finance/{blId}/accountingGroups – Accounting Groups
- GET /f/finance/{blId}/aggregatedSales – Aggregierte Verkaeufe
- GET /f/finance/{blId}/dailyFinancials – Tagesfinanzdaten
- GET /f/finance/{blId}/financials/{from}/{to} – Finanzdaten fuer Zeitraum

### Item Felder (Items API)
- Active: false = Item ist archiviert
- Disabled: true = Lagerbewegungsaufzeichnung deaktiviert
- Price Mode: Amount, Percent, Positive_open_price, Negative_open_price
- Sharing Type: Global_no_bl, Global, Local, Shared
