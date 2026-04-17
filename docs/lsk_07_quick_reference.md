# Lightspeed K-Series API – Quick Reference / Cheatsheet

> Stand: April 2026
> Alle Endpunkte relativ zu Base URL: https://api.trial.lsk.lightspeed.app (Demo)

---

## Haeufige Workflows

### 1. Neues Projekt starten
1. Developer Portal: Partner-Zugang anfordern
2. API Client beantragen (Scopes + Redirect URI)
3. Demo-Account anfordern
4. Postman einrichten (Collection + Environment forken)
5. OAuth2 Authentifizierung einrichten
6. businessLocationId ermitteln

### 2. Menu-Daten abrufen
GET /o/op/1/menu/list?businessLocationId={id}  // Alle Menus
GET /o/op/1/menu/load/{menuId}?businessLocationId={id}  // Menu mit Items
GET /o/op/1/menu/modifiers?businessLocationId={id}  // Produktionsanweisungen
GET /o/op/1/menu/discounts?businessLocationId={id}  // Rabatte

### 3. Dine-In Order erstellen
GET /o/op/data/{blId}/floorplans  // Tischplan laden
PUT /o/wh/1/webhook  // Webhook erstellen
PUT /o/wh/1/webhook/{id}/business-locations/{blId}  // BL aktivieren
POST /o/op/1/order/local  // Order erstellen
POST /o/op/1/pay  // Zahlung anwenden (falls nachtraeglich)

### 4. Takeaway Order erstellen
PUT /o/wh/1/webhook  // Webhook (falls noch nicht vorhanden)
POST /o/op/1/order/toGo  // Order mit Lieferadresse
POST /o/op/1/pay  // Zahlung nachtraeglich

### 5. Finanzdaten abrufen
GET /f/data/businesses  // Businesses
GET /f/finance/{blId}/dailyFinancials  // Heutiger Tag
GET /f/finance/{blId}/financials/{from}/{to}  // Datumsbereich
GET /f/finance/{blId}/aggregatedSales  // Aggregiert
// V2 (empfohlen fuer neue Integrationen):
GET /f/v2/business-location/{blId}/sales?from=ISO&to=ISO&pageSize=25

### 6. Reservation einrichten
POST /reservation/api/1/platform/{code}/profile  // Profil erstellen
POST /reservation/api/1/user/platform/{code}/integration/activate  // Aktivieren
PUT /reservation/api/1/platform/{code}/restaurant/{r}/reservation/{n}/push  // Senden

---

## Wichtige Felder

### Order-Request (local/toGo)
| Feld | Typ | Pflicht | Beschreibung |
|------|-----|---------|-------------|
| businessLocationId | number | Ja | Business Location ID |
| thirdPartyReference | string | Ja | Eindeutige Referenz (muss unique sein!) |
| endpointId | string | Ja | Webhook-ID |
| tableNumber | string/number | Nur local | Tischnummer |
| items | array | Ja | Mindestens 1 Item |
| items[].sku | string | Ja | Item-SKU |
| items[].quantity | number | Ja | Menge |
| items[].modifiers | array | Nein | Produktionsanweisungen |
| items[].subItems | array | Nein | Sub-Items |
| items[].discountCode | string | Nein | Rabatt-Code |
| customerInfo | object | Nein | Kundeninfos |
| payment | object | Nein | Direkte Zahlung |
| payment.paymentAmount | number | - | Betrag (inkl. Tip) |
| payment.paymentMethod | string | - | Zahlungsmethoden-Code |
| payment.tipAmount | number | - | Trinkgeld (separat) |
| accountProfileCode | string | Nein | Order Profile Code |
| orderNote | string | Nein | Bestellnotiz |
| clientCount | number | Nein | Anzahl Gaeste |

### Nur fuer To Go Orders:
| Feld | Typ | Pflicht | Beschreibung |
|------|-----|---------|-------------|
| deliveryAddress | object | Nein | Lieferadresse |
| collectionCode | number | Nein | Abholcode |
| takeAway | boolean | Nein | true = Takeaway |

---

## Fehlercodes und Tipps

### 200 OK bei Order
Order empfangen, aber noch nicht an POS gesendet.
Bestaetigung MUSS via Webhook erfolgen.

### Webhook-Fehler
Fehlerhafte Orders erhalten Error-Webhook. Order wurde NICHT an POS gesendet.
Order korrigieren und erneut senden.

### Token abgelaufen
Refresh Token verwenden um neuen Access Token zu erhalten.
Access Token lebt: expires_in Sekunden (meist ~300s).

### businessLocationId vs businessId
- businessLocationId: Fuer fast alle APIs
- businessId: NUR fuer Rich Item API

---

## Environment-Variablen (Postman)

| Variable | Beschreibung |
|----------|-------------|
| base_url | https://api.trial.lsk.lightspeed.app (Demo) |
| client_id | OAuth2 Client ID |
| client_secret | OAuth2 Client Secret |
| redirect_uri | Redirect URI des Clients |
| access_token | Aktueller Access Token |
| refresh_token | Aktueller Refresh Token |
| businessLocationId | ID der Business Location |
| businessId | ID des Business (fuer Rich Item API) |
| platform_code | Platform Code (fuer Reservations API) |
| platform-restaurant | Restaurant Code (fuer Reservations API) |

---

## Alle verfuegbaren APIs

| API | Basis-Pfad | Scope | Beschreibung |
|-----|-----------|-------|-------------|
| Order and Pay | /o/op/ | orders-api | Orders + Zahlungen |
| Webhook (OAP) | /o/wh/ | orders-api | Webhooks fuer Orders |
| Financial | /f/finance/ | financial-api | Finanzdaten |
| Financial V2 | /f/v2/ | financial-api | Finanzdaten V2 |
| Rich Item | /i/richItem/ | orders-api | Erweiterte Item-Daten |
| Tax Breakdown | /tp/v1/ | orders-api | Steuerberechnung |
| Items | /items/v1/ | items | Item-Verwaltung |
| Staff | /staff/v1/ | staff-api | Mitarbeiter |
| Reservations | /reservation/api/1/ | reservation-{code} | Reservierungen |
| PMS | /pms/v1/ | propertymanagement | Hotelverwaltung |
| ID Cards | /id-cards/v1/ | id-cards | ID-Karten |

---

## Webhook-Notification-Types

| Typ | Trigger |
|-----|---------|
| OPEN | Order wird erstellt/geoeffnet |
| UPDATE | Order wird geaendert |
| CLOSE | Order vollstaendig bezahlt |
| CANCELLED | Order storniert |

### RTN-Payload Struktur
  notificationType: 'OPEN'|'UPDATE'|'CLOSE'|'CANCELLED'
  businessLocationId: number
  account:
    accountNumber: 'A12345.1'
    receiptNumber: 'R12345.1' (nur bei CLOSE)
    type: 'SALE'|'SPLIT'|'TRANSFER'|'TRANSITORY'
    totalAmount: number
    paidAmount: number
    taxAmount: number
    preTaxAmount: number
    coverCount: number
    gratuityAmount: number
    tableName: string
    transactionLines: []  // bestellte Items
    paymentLines: []  // Zahlungen
    externalReferences: []  // { prefix, reference }
    consumerRecord: object  // Kundeninformationen

---

## Ressourcen

| Ressource | URL |
|-----------|-----|
| API Portal (Guides) | https://api-portal.lsk.lightspeed.app |
| API Reference | https://api-docs.lsk.lightspeed.app |
| Quick Start Guide | https://api-portal.lsk.lightspeed.app/quick-start/intro |
| Changelog | https://api-docs.lsk.lightspeed.app/changes |
| Postman Collection | K-Series API Request Collection (oeffentlich auf Postman) |
| Webhook Tester | https://webhook.site |
| Developer Portal | https://developer.lsk.lightspeed.app |
| Help Center | https://k-series-support.lightspeedhq.com/hc/en-us |
| Back Office | https://manager.lsk.lightspeed.app |
