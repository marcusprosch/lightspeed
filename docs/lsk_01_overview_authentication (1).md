# Lightspeed K-Series API – Uebersicht & Authentifizierung

> Quellen: https://api-portal.lsk.lightspeed.app | https://api-docs.lsk.lightspeed.app
> Stand: April 2026 | API Version: 1.0.0

---

## 1. Was ist die Lightspeed K-Series API?

Lightspeed Restaurant K-Series bietet mehrere REST-APIs fuer die Integration mit
dem K-Series POS-System (iPad-basiert). Die APIs folgen RESTful-Standards.

Zugang: Nur fuer genehmigte Lightspeed-Partner und autorisierte Haendler.
Wichtig: Kein oeffentlicher Open Access - Partnervertrag erforderlich.

---

## 2. Server / Base URLs

| Umgebung | Base URL |
|----------|----------|
| Demo/Trial | https://api.trial.lsk.lightspeed.app |
| Production | Wird nach Partnerfreigabe mitgeteilt |
| Demo Auth | https://auth.lsk-demo.app/realms/k-series/protocol/openid-connect/ |

---

## 3. Developer Portal

URL: https://developer.lsk.lightspeed.app
Zugang: Nur fuer genehmigte Partner

### Onboarding-Prozess:
1. Auf Developer Portal registrieren und E-Mail verifizieren
2. 'Request Access' klicken und auf Genehmigung durch Lightspeed-Team warten
3. Nach Genehmigung: 'New Request' -> 'Create new API client'
4. Scopes auswaehlen, Redirect URI eintragen (Fallback: https://localhost)
5. API Client ID und Client Secret sicher speichern (nur einmalig angezeigt!)
6. Demo-Account ueber Portal anfordern fuer Tests

Wichtig: API Clients sind server-spezifisch.
Demo-Client funktioniert NICHT auf Production und umgekehrt.
Fuer Production muss der Prozess wiederholt werden.

### Aenderungen an API Clients:
In Developer Portal: 'Go to requests' -> Request auswaehlen -> 'Request changes'
Aenderungen erfordern erneute Genehmigung durch Lightspeed-Team.

---

## 4. Authentifizierung - OAuth2 (V2, empfohlen)

Die K-Series APIs verwenden OAuth2 Authorization Code Grant Flow.

### 4.1 OAuth2 Scopes

| Scope | Beschreibung |
|-------|-------------|
| orders-api | Business-Infos, Floors, Menus, Discounts lesen; Orders/Payments lesen+schreiben |
| financial-api | Finanzdaten lesen |
| reservation-{platform-code} | Platform-Reservierungen |
| items | Items lesen und schreiben |
| propertymanagement | PMS-Konfigurationen lesen und schreiben |
| id-cards | ID Card Batches und Karten erstellen/verwalten |
| staff-api | Schichtinfos lesen, Benutzerinfos lesen+schreiben |
| reservations-api | Legacy Reservation API (wird abgeloest) |

Mehrere Scopes: space-separated und URL-encoded: scope=financial_api%20orders_api

### 4.2 Schritt-fuer-Schritt: Access Token generieren

SCHRITT 1: Authorization URL im Browser oeffnen
https://auth.lsk-demo.app/realms/k-series/protocol/openid-connect/auth
  ?response_type=code
  &client_id=DEIN_CLIENT_ID
  &redirect_uri=DEINE_REDIRECT_URI
  &scope=financial_api%20orders_api

SCHRITT 2: Nach Login erscheint der Code in der Redirect-URI:
https://your-redirect-uri/?code=185a6985-b01a-4833...&session_state=...

SCHRITT 3: Token Request (POST)
POST https://auth.lsk-demo.app/realms/k-series/protocol/openid-connect/token
Content-Type: application/x-www-form-urlencoded
Authorization: Basic base64(client_id:client_secret)
Body: grant_type=authorization_code&code=AUTH_CODE&redirect_uri=URI

Response:
  access_token: 'eyJhbGciOi...'
  refresh_token: 'eyJhbGciOi...'
  expires_in: 300
  token_type: 'Bearer'

SCHRITT 4: Access Token in Anfragen verwenden:
Authorization: Bearer ACCESS_TOKEN

### 4.3 Token erneuern (Refresh)
POST https://auth.lsk-demo.app/realms/k-series/protocol/openid-connect/token
Content-Type: application/x-www-form-urlencoded
Authorization: Basic base64(client_id:client_secret)
Body: grant_type=refresh_token&refresh_token=REFRESH_TOKEN

---

## 5. Business-Struktur

| Begriff | Beschreibung |
|---------|-------------|
| Business | Oberste Einheit mit genau einer Business ID. Land-spezifisch. |
| Business Location | Einzelner Standort. Mehrere pro Business moeglich. |
| businessId | Wird hauptsaechlich in der Rich Item API verwendet |
| businessLocationId | Wird in den meisten anderen APIs verwendet |

### Device Types:
- Active Devices: Host-POS-Geraete, koennen Online-Orders empfangen
- Passive Devices: Hilfgeraete, benoetigen Active Device im selben Netzwerk
- Preferred Active Device: Hauptgeraet bei mehreren Active Devices

---

## 6. Postman Setup

- Public Collection: 'K-Series API Request Collection' auf Postman
- Umgebungen: 'Demo' und 'Prod' als Forks in eigenem Workspace anlegen
- Environment-Variablen:
  - base_url (Demo: https://api.trial.lsk.lightspeed.app)
  - client_id, client_secret, redirect_uri
  - businessLocationId, businessId
  - access_token, refresh_token (werden automatisch durch Collection-Scripts aktualisiert)

---

## 7. Versionierung und Changelog

API Version: 1.0.0
Changelog: https://api-docs.lsk.lightspeed.app/changes

### Wichtige Breaking Changes (neueste zuerst):

| Datum | Aenderung |
|-------|-----------|
| Feb 2026 | ID Cards API mit OAuth2-Auth hinzugefuegt |
| Jan 2026 | FinancialV2 Sales/Payments-Response-Struktur erweitert |
| Dez 2025 | Lightspeed Payments Data Endpoint hinzugefuegt |
| Nov 2025 | BREAKING: Alte Legacy Reservations-Endpoints entfernt |
| Okt 2025 | BREAKING: POST /items/v1/items: businessLocationId, accountingGroupId, defaultPrice jetzt required |
| Sep 2025 | BREAKING: Webhook-Pfade umbenannt (reservation-service..., ape..., pms-integration...) |
| Sep 2025 | Item Availability Endpoints hinzugefuegt |

---

## 8. Support und Ressourcen

| Ressource | URL |
|-----------|-----|
| Guides/Portal | https://api-portal.lsk.lightspeed.app |
| API Reference | https://api-docs.lsk.lightspeed.app |
| Quick Start | https://api-portal.lsk.lightspeed.app/quick-start/intro |
| Changelog | https://api-docs.lsk.lightspeed.app/changes |
| Support | https://api-portal.lsk.lightspeed.app/quick-start/support |
| Partner werden | https://www.lightspeedhq.com/partners/ |
| Help Center | https://k-series-support.lightspeedhq.com/hc/en-us |
| Back Office | https://manager.lsk.lightspeed.app |
