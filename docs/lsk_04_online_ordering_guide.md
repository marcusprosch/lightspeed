# Lightspeed K-Series API – Online Ordering Guide

> Quelle: https://api-portal.lsk.lightspeed.app/category/online-ordering
> Stand: April 2026

---

## 1. Uebersicht

Die Order and Pay API erlaubt Integratoren, sich mit Kundenkonten zu verbinden, um:
- Restaurant-Daten abzurufen
- Bestellungen zu erstellen
- Zahlungen anzuwenden

### Order-Typen
| Typ | Beschreibung | POS-Anzeige |
|-----|-------------|-------------|
| Local Order | Dine-In, Tischzuweisung moeglich | 'Dine In' Bereich der Orders-Ansicht |
| To Go Order | Delivery/Takeaway, Lieferadresse/Abholzeit | 'Pickup/Delivery' Bereich |

Beide Typen erscheinen im Receipt-Screen wenn vollstaendig bezahlt.

---

## 2. Voraussetzungen

- Konfiguriertes API-Client mit 'orders-api' Scope
- Test-Account im Developer Portal angefordert
- iPad mit aktueller POS-Version verbunden
- Online Ordering im Back Office konfiguriert
- Separate Order Profiles fuer Local und To Go (wenn beide Typen verwendet werden)
- Default Order Profile fuer Online Ordering: Typ 'Dine In'

---

## 3. Schritt-fuer-Schritt: Local Order erstellen

### Schritt 1: Menus laden
GET /o/op/1/menu/list?businessLocationId={id}
-> ikentooMenuId notieren

### Schritt 2: Spezifisches Menu laden
GET /o/op/1/menu/load/{ikentooMenuId}?businessLocationId={id}
-> Item-SKUs notieren

### Schritt 3: Tischplan laden (fuer Local Orders)
GET /o/op/data/{businessLocationId}/floorplans
-> tableNumber notieren

### Schritt 4: Webhook erstellen
PUT /o/wh/1/webhook
Body: { 'url': 'https://your-endpoint.com', 'endpointId': 'MY-WEBHOOK', 'withBasicAuth': false }
-> endpointId notieren (wird in Order-Request benoetigt)

### Schritt 5: Order erstellen
POST /o/op/1/order/local

Minimal-Payload:
  businessLocationId: (number)
  thirdPartyReference: 'UNIQUE-ORDER-REF'  // muss einmalig sein
  endpointId: 'MY-WEBHOOK'
  tableNumber: '1'
  items: [ { quantity: 1, sku: '14' } ]

### Schritt 6: Response pruefen
- 200 OK: Order empfangen (noch nicht zwingend an POS gesendet!)
- Bestaetigung via Webhook (OPEN/UPDATE Notification)
- Bei Fehler: Error-Webhook an Endpoint gesendet

### Schritt 7: Order schliesst sich
- Wenn bezahlt: CLOSE Notification per Webhook

---

## 4. Local Order – Payload Beispiele

### Basis (ohne Zahlung)
POST /o/op/1/order/local
  businessLocationId: {{businessLocationId}}
  endpointId: 'Sample-Endpoint-ID'
  thirdPartyReference: 'Sample-Order-Reference'
  tableNumber: 1
  clientCount: 1
  customerInfo:
    firstName: 'Lightspeed'
    lastName: 'Test'
    email: 'test@email.com'
    salutation: 'Mr'
    notes: 'XYZ'
    thirdPartyReference: 'Sample-Customer-Reference'
  items: [ { quantity: 1, sku: '8' } ]
  orderNote: 'XYZ'

### Mit Zahlung
  ... (wie oben plus:)
  payment:
    paymentAmount: 5
    paymentMethod: 'API'

### Mit Trinkgeld
  payment:
    paymentAmount: 7.50
    paymentMethod: 'API'
    tipAmount: 2.5

### Mit Sub-Items (Combo)
  items:
    - quantity: 1
      sku: '18'
      subItems:
        - { quantity: 1, sku: '10' }
        - { quantity: 2, sku: '12' }
        - { quantity: 1, sku: '13' }

### Mit Produktionsanweisung
  items:
    - quantity: 1
      sku: '10'
      modifiers:
        - modifierId: '1130976558186563'

### Mit Discount (Item-Level)
  items:
    - quantity: 1
      discountCode: 'Staff'
      sku: '10'

---

## 5. To Go Order – Payload Beispiele

### Basis (ohne Zahlung)
POST /o/op/1/order/toGo
  businessLocationId: {{businessLocationId}}
  endpointId: 'Sample-Endpoint-ID'
  thirdPartyReference: 'Sample-Order-Reference'
  collectionCode: 12345
  customerInfo:
    firstName: 'Lightspeed'
    ...
  deliveryAddress:
    addressLine1: '123 Street'
    addressLine2: 'Suite 200'
    city: 'City Name'
    zip: '123456'
  items: [ { quantity: 1, sku: '8' } ]
  orderNote: 'XYZ'

### Optionale Felder To Go
  accountProfileCode: 'AAP-TOGO'  // fuer spezifisches Order Profile
  takeAway: true

---

## 6. Partialzahlung (Apply Payment)

Wenn eine Order nur teilweise bezahlt wurde, Restbetrag separat anwenden:

POST /o/op/1/pay
  businessLocationId: {{businessLocationId}}
  endpointId: 'Sample-Endpoint-ID'
  iKaccountIdentifier: 'A80965.3'
  paymentAmount: 1.00
  paymentMethod: 'CASH'
  taskTtlInMs: 60000
  thirdPartyPaymentReference: 'Test'

WICHTIG: paymentAmount bei POST /o/op/1/pay enthaelt KEIN Trinkgeld.
Bei Create Local/To Go Order enthaelt paymentAmount das Trinkgeld.

---

## 7. Tax Breakdown (Steuervorschau)

Vor Bestellabschluss Steuern berechnen:

POST /tp/v1/business-locations/{businessLocationId}/tax-breakdown

Liefert detaillierte Steueraufschluesselung fuer angezeigte Gesamtbetraege.

---

## 8. Webhooks

### Webhook erstellen
PUT /o/wh/1/webhook
  url: 'https://your-endpoint.com/webhook'
  endpointId: 'MY-WEBHOOK-ID'  // eigene ID vergeben
  withBasicAuth: false  // wenn true: username/password setzen

### Business Location zu Webhook hinzufuegen
PUT /o/wh/1/webhook/{endpointId}/business-locations/{businessLocationId}

### Webhook-Benachrichtigungen
- Order Notification (OPEN, UPDATE, CLOSE)
- Payment Notification
- Item Availability Notification

---

## 9. FAQ

### Wie Items/Preise synchronisieren?
Empfohlen: Naechtiliche Syncs ueber Items API oder Online Ordering API Menu-Endpoint.
Es gibt KEINE Webhooks fuer Menu-/Preis-Updates.

### Wie Artikel-Preise in Bulk updaten?
Nur per einzelnem Update-Endpoint moeglich. Kein Batch-Endpoint vorhanden.
WICHTIG: POS-App muss danach neugeladen werden (Print Message Endpoint nutzen).

### Was bedeutet 'Active' im Items API?
Gibt an ob das Item archiviert ist (false = archiviert).

### Sub-Item Preislogik?
Sub-Item-Preis kann im Haupt-Item inkludiert sein oder als Aufpreis definiert werden.

### Wie Stornierungen behandeln?
Bei Stornierung im POS: CANCELLED-Webhook an Endpoint gesendet.
Kein API-Endpoint zum Stornieren vorhanden. Muss manuell im POS erfolgen.

### Wie Bestellung updaten?
Create Local Order mit accountIdentifier der bestehenden Bestellung aufrufen.
