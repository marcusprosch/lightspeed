# Lightspeed K-Series API – Web Extensions & Financial API

> Quelle: https://api-portal.lsk.lightspeed.app
> Stand: April 2026

---

## 1. Web Extensions

### Was sind Web Extensions?
Ermoeglicht Integratoren, mit einer Registrierkassen-Transaktion zu interagieren,
indem ein Browser-Fenster innerhalb der POS-App geoeffnet wird.
JavaScript-Kontext wird der Seite bereitgestellt, um die aktuelle Transaktion zu aendern.

### Setup (Back Office)
Configuration > Settings > Web Extensions:
1. Neue Web Extension erstellen
2. URL der Web-Applikation eintragen
3. 'Provide a Javascript context to the loaded page' aktivieren

### Zu Menue-Button hinzufuegen
Menu Management > Menus > Main Screen > Add Button > Web Extension

### QR Code statt Button
Nach Erstellen der Web Extension kann ein statischer QR Code aktiviert werden.
Wird von Mitarbeitern gescannt statt Menue-Button zu verwenden.

### Demo Web Extension URL (fuer Tests)
https://ios-pos-mock-tools-wx.s3.eu-central-1.amazonaws.com/main/index.html

---

## 2. Web Extension Variablen (automatisch injiziert)

| Variable | Beschreibung |
|----------|-------------|
| {businessName} | Name des Businesses |
| {businessId} | Interne Business ID |
| {locationName} | Name der Business Location |
| {locationId} | Interne BL ID |
| {deviceName} | Name des POS-Geraets |
| {deviceId} | Interne Geraete-ID |
| {userName} | Name des POS-Benutzers |
| {userId} | Interne Benutzer-ID |

Zugriff im JS: posContext.businessId, posContext.locationId, etc.

---

## 3. JavaScript Funktionen (Web Extension API)

### Navigation & UI
- pos_close() – Web View schliessen
- pos_navigateToCheckoutView() – Zur Checkout-Ansicht navigieren
- pos_disableCloseButton() – Schliessen-Button ausblenden
- pos_hideNavigationBar() – Navigationsleiste ausblenden
- pos_openDrawer() – Kassenlade oeffnen
- pos_getVersion(callback) – App-Version abrufen

### Account-Management
- pos_forceCommitCurrentAccount() – Account forciert committen
- pos_commitCurrentAccount() – Account committen
- pos_loadAccountForNumber(number) – Account per Nummer laden
- pos_loadAccountForName(name) – Account per Name laden
- pos_loadAccountForTableCode(tableCode, callback) – Account per Tischcode laden
- pos_linkCurrentAccountWithTable(tableCode, callback) – Tisch mit Account verknuepfen
- pos_checkIfTableAvailable(tableCode, callback) – Tisch-Verfuegbarkeit pruefen
- pos_getCurrentAccount(callback) – Aktuellen Account abrufen (inkl. Gesamtbetrag mit Steuern)
- pos_changeAccountProfile(accountProfileCode) – Order Profile aendern
- pos_setCurrentAccountCovers(coversPow2) – Anzahl Gaeste setzen (coversPow2 = covers * 100)

### Items hinzufuegen
- pos_addItemToCurrentAccount(itemId) – Item hinzufuegen
- pos_addSpecialItemToCurrentAccount(itemId, priceCents, name) – Item mit eigenem Preis

### Zahlung
- pos_addPayment(amountCents, paymentMethodCode, callback) – Teilzahlung (Ueberschuss = Wechselgeld)
- pos_payAccount(paymentMethodCode, callback) – Vollzahlung
- pos_payAccountWithTips(amountCents, paymentMethodCode, tipCents, callback) – Zahlung mit Trinkgeld

### Rabatte
- pos_getAvailableDiscounts(callback) – Verfuegbare Rabatte abrufen
- pos_toggleDiscount(discountCode, lineId, callback) – Rabatt auf Item umschalten
- pos_toggleGlobalDiscount(discountCode, callback) – Globalen Rabatt umschalten

### Scanner & NFC
- pos_onNFCEvent(callback) – NFC/BLE-Karte scannen
- pos_onBarcodeScanEvent(callback) – Barcode scannen

### Daten & Referenzen
- pos_storeData(key, value) – Daten in POS-App speichern
- pos_loadData(key, callback) – Gespeicherte Daten laden
- pos_addExternalReference(reference, prefix) – Externe Referenz hinzufuegen
- pos_setConsumer(consumer) – Kunden fuer aktuellen Account setzen

### API Proxy
- pos_apiCall(path, httpMethod, data, mimeType, callback) – API-Request ueber nativen App-Proxy

### Nachrichten
- pos_postMessage(data) – Nachricht an POS-App senden

### Callback-Hilfsfunktionen
- pos_relaySuccessfulFunctionExecution(callbackId, data)
- pos_relayFailedFunctionExecution(callbackId, errorMessage)
- pos_relayFunctionExecution(callbackId, response)
- pos_generateUUIDV4() -> string
- pos_generateCallbackId() -> string

### Typen
- posCallback: function(response: posResponse) – Callback
- posResponse: { error: posError, data: posData }
- posError: { message: string }
- posConsumer: { identifier, consumer, firstName, lastName, phoneNumber1, email, addressLine1, addressLine2, zipCode, city }

---

## 4. Financial API – Uebersicht

Scope: 'financial-api'

### Wichtige Konzepte

#### accountReference
- Eindeutiger Bezeichner fuer eine Transaktion
- Entspricht dem 'uuid' im PMS API
- Format: Base64-encoded String

#### accountFiscId
- Format: 'A{deviceId}.{transactionNumber}' z.B. 'A65315.20'

#### receiptId
- Format: 'R{deviceId}.{transactionNumber}' z.B. 'R65315.20'

#### salesLines Felder
| Feld | Beschreibung |
|------|-------------|
| id | Unique Line ID |
| parentLineId | Bei Sub-Items: Referenz zum Eltern-Item |
| totalNetAmountWithTax | Gesamtbetrag inkl. Steuern |
| totalNetAmountWithoutTax | Gesamtbetrag exkl. Steuern |
| menuListPrice | Listenpreis aus dem Menue |
| serviceCharge | Service Charge Betrag |
| serviceChargeRate | Service Charge Prozentsatz |
| serviceChargeType | UNTAXED, APPORTIONED, NO_SERVICE_CHARGE |
| discountAmount | Rabattbetrag |
| taxAmount | Steuerbetrag |
| taxCode | Steuer-Code |
| taxRatePercentage | Steuersatz in % |
| taxLines[] | Detaillierte Steueraufschluesselung |
| sku | Item-SKU |
| name | Item-Name |
| statisticGroup | Statistik-Gruppe |
| quantity | Menge |
| accountingGroup | { accountingGroupId, name } |
| currency | Waehrungs-Code |
| timeOfSale | ISO 8601 Timestamp |
| deviceId / deviceName | Geraet wo verkauft |

#### payments Felder
| Feld | Beschreibung |
|------|-------------|
| code | Zahlungsmethoden-Code (z.B. CASH, MASTERCARD, IKGIFT) |
| description | Name der Zahlungsmethode |
| paymentMethodId | ID der Zahlungsmethode |
| netAmountWithTax | Bezahlter Betrag |
| tip | Trinkgeldbetrag |
| type | NORMAL |
| externalReference | Externe Referenz (z.B. Gift Card Number) |
| fiscDate | ISO 8601 Timestamp |

#### Transaction Types
| type | Bedeutung |
|------|-----------|
| SALE | Normale Transaktion |
| SPLIT | Getrennte Rechnung |
| TRANSFER | Uebertragung zwischen Accounts/Locations |
| TRANSITORY | Offener Account auf naechsten Tag uebertragen |
| ACCOUNTS_RECEIVABLE | Unbezahlte Rechnung |

---

## 5. Accounting – Transaktionstypen

### Normale Verkaufsszenarien
- Direkte Zahlung mit verschiedenen Payment Methods (Cash, Card, etc.)
- Split-Zahlung (mehrere Zahlungsmethoden auf einer Rechnung)
- Teilzahlung + Restzahlung

### Aenderungen an Receipts
- Void Receipt: Stornierung des Tagesbelegs (erstellt neuen Account mit negativem Saldo)
- Refund Receipt: Rueckerstattung (erstellt duplizierten Account mit negativem Saldo)
- Change Payment: Zahlungsmethode aendern
- Correct Tips: Trinkgeld korrigieren

### Multi-Location Szenarien
- Cross-Business-Location Transfer: Item-Transfer zwischen Locations
- Split Account: By Amount, By Cover, By Item, By Seat

### Float Management
- Cash Deposit (Add Cash to Drawer)
- Cash Withdrawal (Remove Cash from Drawer)
