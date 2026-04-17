# Lightspeed K-Series API – Endpunkte Referenz

> Quelle: https://api-docs.lsk.lightspeed.app
> Base URL Demo: https://api.trial.lsk.lightspeed.app
> Stand: April 2026

---

## 1. Order and Pay API

### Business & Floor Plans
- GET /o/op/data/businesses – Liste aller Businesses
- GET /o/op/data/{businessLocationId}/floorplans – Alle Tischpläne
- GET /o/op/data/{businessLocationId}/floorplans/{floorplanId}/tables – Tische eines Plans

### Order Profiles
- GET /o/op/1/order-profile?businessLocationId={id} – Alle Order Profiles
- GET /o/op/1/order-profile/{profileId}?businessLocationId={id} – Einzelnes Order Profile

### Menü
- GET /o/op/1/menu/list?businessLocationId={id} – Alle verfügbaren Menüs
- GET /o/op/1/menu/load/{ikentooMenuId}?businessLocationId={id} – Menü laden
- GET /o/op/1/menu/modifiers?businessLocationId={id} – Produktionsanweisungen
- GET /o/op/1/menu/discounts?businessLocationId={id} – Discounts

### Item Availability
- GET /o/op/1/itemAvailability?businessLocationId={id}&skus=sku1,sku2 – Verfügbarkeit
- POST /o/op/1/itemAvailability?businessLocationId={id} – Verfügbarkeit per POST

### Orders erstellen
- POST /o/op/1/order/local – Dine-In Order (Tisch)
- POST /o/op/1/order/toGo – Takeaway/Delivery Order
- POST /o/op/1/pay – Zahlung anwenden

### Orders abrufen
- GET /o/op/1/order/table/getCheck?businessLocationId={id} – Alle offenen Tischbestellungen
- GET /o/op/1/order/table/{tableNumber}/getCheck?businessLocationId={id} – Check fuer Tisch
- GET /o/op/1/check/{checkId}?businessLocationId={id} – Einzelner Check
- POST /o/op/1/print-message – Nachricht auf POS-Drucker

---

## 2. Order and Pay: Webhook API

- PUT /o/wh/1/webhook – Webhook erstellen
- POST /o/wh/1/webhook – Webhook aktualisieren
- GET /o/wh/1/webhook/{endpointId} – Webhook-Infos
- DELETE /o/wh/1/webhook/{endpointId} – Webhook loeschen
- GET /o/wh/1/webhook/{endpointId}/business-locations – Business Locations
- PUT /o/wh/1/webhook/{endpointId}/business-locations/{blId} – BL hinzufuegen
- DELETE /o/wh/1/webhook/{endpointId}/business-locations/{blId} – BL entfernen

---

## 3. Financial API

- GET /f/data/businesses – Alle Businesses
- GET /f/finance/{businessLocationId}/accountingGroups – Accounting Groups
- GET /f/finance/{businessLocationId}/paymentMethods – Zahlungsmethoden
- GET /f/finance/{businessLocationId}/tax-rates – Steuersaetze
- GET /f/finance/{businessLocationId}/dailyFinancials – Tagesfinanzdaten
- GET /f/finance/{businessLocationId}/financials/{from}/{to} – Finanzdaten Datumsbereich
- GET /f/finance/{businessLocationId}/aggregatedSales – Aggregierte Verkaeufe
- GET /f/finance/{businessLocationId}/saleByExternalReference – Beleg per Referenz

---

## 4. Financial API V2 (Cursor-Pagination)

- GET /f/v2/business-location/{blId}/sales?from=ISO&to=ISO&pageSize=25[&nextPageToken=XYZ]
- GET /f/v2/business-location/{blId}/sales-daily
- GET /f/v2/business-location/{blId}/lightspeed-payments
- GET /f/v2/business-location/{blId}/aborted-orders  (BETA)

---

## 5. Rich Item API (verwendet businessId, nicht businessLocationId!)

- GET /i/richItem/{businessId}/allergens
- GET /i/richItem/{businessId}/locales
- PUT /i/richItem/{businessId}/locales
- GET /i/richItem/{businessId}?page=0&size=10  (page-basiert, start=0)
- GET /i/richItem/{businessId}/{sku}
- PUT /i/richItem/{businessId}/{sku}
- DELETE /i/richItem/{businessId}/{sku}
- PATCH /i/richItem/{businessId}/{sku}/picture
- POST /i/richItem/{businessId}/itemsBySkus
- GET /i/richItem/{businessId}/pictureSpecs

---

## 6. Tax Breakdown API

- POST /tp/v1/business-locations/{businessLocationId}/tax-breakdown
  Liefert detaillierte Steueraufschluesselung fuer eine vorgeschlagene Bestellung.

---

## 7. Items API (Offset-Pagination)

- GET /items/v1/items?businessLocationId={id}&offset=0&amount=10
- GET /items/v1/items/{itemId}
- POST /items/v1/items  (businessLocationId, accountingGroupId, defaultPrice REQUIRED)
- PUT /items/v1/items/{itemId}

---

## 8. Staff API (Page-Pagination, start=1)

- GET /staff/v1/businessLocations/{blId}/shift?page=1&size=10
- GET /staff/v1/businessLocations/{blId}/userTypes/POS
- POST /staff/v1/businessLocations/{blId}/userTypes/POS
- PUT /staff/v1/businessLocations/{blId}/userTypes/POS/{staffId}
- GET /staff/v1/businessLocations/{blId}/staff/{staffId}
- GET /staff/v1/businessLocations/{blId}/userTypes/BO
- GET /staff/v1/businessLocations/{blId}/userTypes/BO/{userId}
- GET /staff/v1/businessLocations/{blId}/userGroups
- GET /staff/v1/businessLocations/{blId}/userGroups/{groupId}
- POST /staff/v1/businessLocations/{blId}/userGroups/{groupId}/businessLocationAccess
- DELETE /staff/v1/businessLocations/{blId}/userGroups/{groupId}/businessLocationAccess/{id}
- GET /staff/v1/businessLocations/{blId}/webhooks
- POST /staff/v1/businessLocations/{blId}/webhooks
- DELETE /staff/v1/businessLocations/{blId}/webhooks/{webhookId}
- PATCH /staff/v1/businessLocations/{blId}/webhooks/{webhookId}
- GET /staff/v1/businessLocations/{blId}/reportAccessLevels
- GET /staff/v1/businessLocations/{blId}/permissions/BO
- GET /staff/v1/businessLocations/{blId}/permissions/POS

---

## 9. Reservations for Platforms API

- GET /reservation/api/1/platform/{platform-code}/profile
- POST /reservation/api/1/platform/{platform-code}/profile
- PATCH /reservation/api/1/platform/{platform-code}/course-settings
- PUT /reservation/api/1/platform/{platform-code}/restaurant/{rest-code}/reservation/{res-code}/push
- PATCH .../authentication/x-api-key
- PATCH .../authentication/basic-auth
- PATCH .../authentication/bearer-auth
- PATCH .../authentication/oauth2
- GET /reservation/api/1/user/platform/{platform-code}/business-locations
- POST /reservation/api/1/user/platform/{platform-code}/integration/activate
- POST /reservation/api/1/user/platform/{platform-code}/integration/deactivate

---

## 10. PMS API

- GET /pms/v1/businessLocations/{blId}/revenue-centers
- GET /pms/v1/businessLocations/{blId}/providers/{id}
- GET /pms/v1/businessLocations/{blId}/providers
- POST /pms/v1/businessLocations/{blId}/providers
- PUT /pms/v1/businessLocations/{blId}/providers/{id}
- DELETE /pms/v1/businessLocations/{blId}/providers/{id}

---

## 11. ID Cards API

- POST /id-cards/v1/business-locations/{blId}/batches
- POST /id-cards/v1/business-locations/{blId}/batches/{batchId}/cards

---

## 12. Pagination-Uebersicht

| API | Typ | Parameter | Startseite |
|-----|-----|-----------|-----------|
| Rich Item API | Page-basiert | page, size | page=0 |
| Reservation Platform API | Page-basiert | page, size | page=0 |
| Staff API | Page-basiert | page, size | page=1 |
| Items API | Offset-basiert | offset, amount | offset=0 |
| Financial API V2 | Cursor-basiert | pageSize, nextPageToken | kein Token |