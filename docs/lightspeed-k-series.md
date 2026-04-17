# Lightspeed Restaurant K-Series API – Knowledge Base

> Internal reference for building the Lightspeed K-Series MCP on Cloudflare.
> Consolidated from the official Developer Portal and API reference. Direct
> scraping of these sites returns HTTP 403, so content below was gathered via
> search snippets and linked sub-pages. Treat this file as a living document –
> verify details against the official portal before shipping code.

## 1. Product context

Lightspeed Restaurant K-Series (formerly Kounta) is the cloud POS for
hospitality. The public API is a collection of REST services that let
approved partners read business data and write orders, reservations, items
and webhooks. The API is described as being "in continuous development" with
a published versioning policy, so breaking changes can happen.

Related non-K Lightspeed APIs exist (R-Series / Retail, X-Series, C-Series /
eCom, O-Series). **Do not mix them up** – endpoint patterns and auth models
differ completely. Everything in this doc refers to **K-Series only**.

## 2. Access & sign-up

- The API is gated: only Lightspeed partners and approved merchants can
  request access.
- Access is managed through the **Developer Portal**
  (<https://api-portal.lsk.lightspeed.app/>), where you register OAuth
  clients and demo accounts.
- Merchants without a partner account request access via their Account
  Manager.
- The Postman workspace published by Lightspeed
  (<https://www.postman.com/lightspeedhq/k-series-api/overview>) contains an
  up-to-date request collection and environments (Demo / Trial / Prod).

## 3. Environments & base URLs

| Env     | Base URL                                |
| ------- | --------------------------------------- |
| Trial   | `https://api.trial.lsk.lightspeed.app`  |
| Sandbox | `https://api.sbx.lsk.lightspeed.app`    |
| Prod    | `https://api.lsk.lightspeed.app`        |

- Docs host: `api-docs.lsk.lightspeed.app` (prod variant at
  `/prod/...` path).
- According to Lightspeed Support, partners should prefer the **Trial**
  base URL over the Sandbox URL for day-to-day development.
- API surface is split into sub-paths that hint at the internal service
  boundaries, e.g.:
  - `/o/op/...` – Order & Payment / Online Ordering
  - `/f/...`    – Financial API (sales, financials, transactions)
  - `/r/...`    – Reservations / business lookup ("irene")
  - `/items/v1/...` – Items catalog
- Path prefixes sometimes differ between Trial and Prod (e.g. businesses is
  `/o/op/data/businesses` on trial and `/r/data/businesses` on prod). Always
  take the per-endpoint URL from the API reference, not a guessed pattern.

## 4. Authentication

### 4.1 OAuth2 Authorization Code Grant (primary flow)

Four-step flow:

1. POS user authorises our API client to access their account.
2. Lightspeed issues a temporary **authorization code**.
3. Client exchanges code for an **access token** + **refresh token**.
4. On `expires_in` elapse, client uses the refresh token to mint a new
   access token.

Authorization request parameters:

- `client_id` – unique identifier of the OAuth client.
- `scope` – space-delimited list of access scopes (see §5).
- `redirect_uri` – URL the user is redirected to after authenticating.
- Typical extras: `response_type=code`, `state` (CSRF).

Token exchange:

- `Authorization: Basic base64(client_id:client_secret)` header.
- Body: `grant_type=authorization_code`, `code=...`,
  `redirect_uri=...` (must match the one used in the authorize step).
- Response contains `access_token`, `refresh_token`, `token_type`,
  `expires_in`, `scope`.

Refresh:

- Same Basic auth header.
- Body: `grant_type=refresh_token`, `refresh_token=...`.
- **Refresh tokens are valid for 14 days.** If a refresh token expires, we
  must restart the authorization code flow.

### 4.2 Other auth schemes referenced in the docs

- **BearerAuth** and **XApiKey** are mentioned for specific reservation
  integrations (e.g. the "activate" endpoints). These are not the general
  K-Series auth path – only used where explicitly documented per endpoint.

### 4.3 Implications for the MCP

- The MCP will need a persistent token store per business (access + refresh
  + refresh_expires_at).
- Because refresh tokens expire after 14 days, any business that goes
  unused for longer must reconnect. We need to surface that state to
  callers and, ideally, fail gracefully with a clear reconnect URL.

## 5. Scopes

Scopes gate which endpoints an access token can reach. The Developer Portal
page *Access Scopes*
(<https://api-portal.lsk.lightspeed.app/quick-start/authentication/access-scopes>)
is the authoritative list – we must copy the exact strings from there when
we implement. At a minimum we will request scopes covering: businesses,
financial (sales, financials), items/menu, and (if used) reservations,
webhooks, order & payment.

> TODO: capture the exact scope strings in a follow-up once we have
> partner/portal access.

## 6. HTTP conventions

- Pure REST, JSON in/out.
- Pagination: **offset-based**; page-size caps commonly capped at 100
  (verify per-endpoint – not every endpoint supports pagination).
- Cursor pagination is not available on K-Series.
- Standard HTTP status codes. Example 400 body shape:
  ```json
  {
    "timestamp": "...",
    "status": 400,
    "error": "Bad Request",
    "message": "Validation failure ...",
    "errors": [
      {
        "codes": ["..."],
        "arguments": [...],
        "defaultMessage": "...",
        "objectName": "...",
        "field": "...",
        "bindingFailure": false,
        "code": "..."
      }
    ],
    "path": "/..."
  }
  ```
- 401 / 403 → token or scope issue. 429 → rate limited (Retry-After not
  guaranteed; implement exponential back-off manually).

> Note: a "leaky-bucket 60 burst / 1 req/sec refill" figure circulates in
> third-party summaries, but that pattern matches Lightspeed X-Series, not
> confirmed for K-Series. Do not hard-code it – test empirically and
> re-check the portal.

## 7. Endpoint catalogue (by functional group)

Grouping follows the structure of `api-docs.lsk.lightspeed.app`
(`/group/endpoint-...`). This is a non-exhaustive index aimed at planning
the MCP tool surface.

### 7.1 Businesses / Account

- `GET  /o/op/data/businesses` (trial) – list businesses + business
  locations accessible to the token.
- `GET  /r/data/businesses` (prod variant) – same, see §3 note on path
  differences.
- Returned shape: `{ name, id, businessLocations: [...] }`.
- `operation-apelookupbusinesses`, `operation-irenelookupbusinessesr`
  (operation IDs in the docs).

### 7.2 Items (menu catalog)

- `GET  /items/v1/items` – list all items.
- `GET  /items/v1/items/{id}` – single item.
- `POST /items/v1/items` – create item.
- `PUT  /items/v1/items/{id}` – update item.
- Items carry SKU and an `inventory` field with values `PURCHASED` or
  `PRODUCED`. **Actual stock levels are not exposed via the API.**

### 7.3 Menu / Modifiers

- `GET  /o/op/1/menu/load/{menuId}` – fetch a single menu with all items
  and modifiers.
- `GET  /o/op/1/menu/modifiers?businessLocationId=...` – list modifiers.
- Support ops: accounting groups, tax rates, payment methods are returned
  here (each includes id, name, code, percentage/multiplier as relevant).

### 7.4 Financial API

Used for reporting / PMS integrations.

- `GET /f/v2/business-location/{businessLocationId}/sales?from=...&to=...`
  – sales sorted by `timeClosed` in the range.
- `GET /f/v2/business-location/{businessLocationId}/sales/business-day/{date}`
  – sales for a business day (may differ from calendar day).
- `GET /f/finance/{businessLocationId}/financials/{from}/{to}` – financials
  bundle. Includable sub-objects: `staff`, `table`, `consumer`, `payments`,
  `revenue_center`, `account_profile`, `payment_authorization`.
- Transaction details endpoint for individual transactions.
- `GET .../receipts/by-external-reference/{ref}` – get a receipt by the
  external reference we supplied when creating it.

### 7.5 Order & Payment / Online Ordering

- `POST /o/op/1/order/local` – create a dine-in order. Re-posting with an
  existing `accountIdentifier` updates the order.
- `POST /o/op/1/order/toGo` – create a takeaway / delivery order.
- A separate endpoint returns a detailed tax breakdown for proposed items
  before the order is placed (used to compute totals on the checkout
  screen).
- Payment application endpoint – applies a payment to an existing receipt
  and closes it. Used also for **gift card redemption** (gift card is a
  preconfigured payment method in back office).
- `GET /o/op/.../checks` – "Get All Open Checks" for the current day.

### 7.6 Reservations

Two surfaces:

- **Reservations** (`/group/endpoint-reservations`) – CRUD on reservations.
- **Reservations for Platforms** (`/group/endpoint-reservations-for-platforms`)
  – endpoints used by platform integrators (e.g. activate via OAuth2,
  BearerAuth, or XApiKey; push/update reservations; platform profile
  CRUD).

Key operations:

- Create/Update reservation.
- `POST /r/2/reservations/.../check-in` – seating (check-in).
- Reservation statuses: `ON_HOLD`, `SCHEDULED`, `PARTIALLY_ARRIVED`,
  `ARRIVED`, `PARTIALLY_SEATED`, `SEATED`, `DEPARTED`, `CANCELLED`,
  `NO_SHOW`, `ERROR`.
- If no valid table is supplied, no POS order is created on seating.

### 7.7 Gift Cards

- Only **redemption** is exposed via the API. Issuance / balance loading
  must happen in the POS or via partner web-extension.
- Redemption pattern: the gift card is a payment method preconfigured in
  back office; you apply a payment with that method via the payment
  endpoint.
- Our application can be wired as a web-extension callback to check gift
  card balance on scan.

### 7.8 Loyalty

Loyalty cards (discount / gift / punch / ID) are a product feature inside
Lightspeed; there is no dedicated public REST CRUD for customer loyalty
state surfaced in the K-Series API at this time.

### 7.9 Webhooks

- `POST .../webhooks` – create a webhook subscription.
- `GET  .../webhooks/{id}` – retrieve a webhook.
- `PUT  .../webhooks/{id}` – update a webhook.
- `GET  .../webhooks` – list webhooks.
- Endpoint config supports: URL, HTTP basic auth (username + password),
  and toggles for including account info, transaction lines, and payment
  lines in the notification.
- Shift-notification variants (`shift.created`, `shift.updated`,
  `shift.deleted`) exist alongside the generic event webhooks.

Event catalogue (observed from API reference):

| Domain        | Events                                                        |
| ------------- | ------------------------------------------------------------- |
| Account       | `CLOSED`, `CHECK_WAS_UPDATED`                                 |
| Order         | `FAILURE`, `READY_FOR_PICKUP`, `CANCELLED` (`DELIVERED` plan) |
| Payment       | `SUCCESS`, `FAILURE`                                          |
| Shift         | `shift.created`, `shift.updated`, `shift.deleted`             |
| Reservations  | `ORDER_OPENED`, `ORDER_UPDATED`, `ORDER_CLOSED`,              |
|               | `ONBOARDING_STARTED`, `INTEGRATION_ACTIVATED`,                |
|               | `INTEGRATION_DEACTIVATED`, `POS_RESERVATION_UPDATED`, `ERROR` |

### 7.10 Known limitations

- **Inventory levels**: not available via API; must be inferred from sales.
- **Customer sync**: no first-class "list/create/update customer" endpoint
  surfaced publicly. Customer data is accessible indirectly via receipts /
  financials (`consumer` include). Blacklisting etc. must be handled in
  the POS.
- Cursor pagination, bulk export, real-time streaming beyond webhooks: not
  available.

## 8. Non-obvious gotchas

- Trial and Prod sometimes swap path prefixes (e.g. `/o/op/data/...`
  vs `/r/data/...`). Hardcode per-env tables, don't pattern-match.
- Refresh tokens live **14 days** – shorter than many other POS APIs.
- `businessId` vs `businessLocationId` are distinct keys; most financial
  endpoints take `businessLocationId`.
- Business-day cutoffs are configurable in the POS and can cross midnight.
  `GET .../sales/business-day/{date}` handles this, `GET .../sales` with
  date ranges does not.
- Some endpoints return "trial-only" operation IDs (e.g. several ones in
  the portal show only a trial URL); verify the prod equivalent before we
  hit production.

## 9. Authoritative source links

Developer Portal (guides):

- Overview – <https://api-portal.lsk.lightspeed.app/guides/overview>
- Introduction – <https://api-portal.lsk.lightspeed.app/quick-start/intro>
- Accessing the APIs – <https://api-portal.lsk.lightspeed.app/guides/tutorials/developer-portal>
- Authentication tutorial – <https://api-portal.lsk.lightspeed.app/guides/tutorials/authentication-tutorial>
- Authorization overview – <https://api-portal.lsk.lightspeed.app/quick-start/authentication/authorization-overview>
- Authorization FAQ – <https://api-portal.lsk.lightspeed.app/quick-start/authentication/authorization>
- Access Scopes – <https://api-portal.lsk.lightspeed.app/quick-start/authentication/access-scopes>
- Postman setup – <https://api-portal.lsk.lightspeed.app/guides/tutorials/postman-setup>
- Online ordering tutorial – <https://api-portal.lsk.lightspeed.app/guides/tutorials/online-ordering-basics>
- Online ordering features – <https://api-portal.lsk.lightspeed.app/guides/integration-guides/online-ordering/online-ordering-features>
- Online ordering FAQ – <https://api-portal.lsk.lightspeed.app/guides/integration-guides/online-ordering/online-ordering-faq>
- Inventory management features – <https://api-portal.lsk.lightspeed.app/guides/integration-guides/inventory-management/inventory-management-features>
- Financial API endpoints (PMS) – <https://api-portal.lsk.lightspeed.app/guides/integration-guides/property-management-systems/financial-api-endpoints>
- Gift cards overview – <https://api-portal.lsk.lightspeed.app/guides/integration-guides/gift-cards/understanding-gift-cards>
- Gift card workflows – <https://api-portal.lsk.lightspeed.app/guides/integration-guides/gift-cards/gift-card-sample-workflows>
- Reservations setup – <https://api-portal.lsk.lightspeed.app/guides/tutorials/reservations-setup>

API Reference (per-operation docs):

- Reference root – <https://api-docs.lsk.lightspeed.app/>
- Prod variant – <https://api-docs.lsk.lightspeed.app/prod/>
- Sandbox reference – <https://api-docs.sbx.lsk.lightspeed.app/>
- Authentication group – <https://api-docs.lsk.lightspeed.app/authentication>
- Items group – <https://api-docs.lsk.lightspeed.app/group/endpoint-items>
- Financial group – <https://api-docs.lsk.lightspeed.app/prod/group/endpoint-financial>
- Reservations group – <https://api-docs.lsk.lightspeed.app/group/endpoint-reservations>
- Reservations for Platforms – <https://api-docs.lsk.lightspeed.app/group/endpoint-reservations-for-platforms>
- Order & Pay webhooks – <https://api-docs.lsk.lightspeed.app/group/webhook-order-and-pay>

Postman:

- K-Series workspace – <https://www.postman.com/lightspeedhq/k-series-api/overview>
- K-Series collection – <https://www.postman.com/lightspeedhq/k-series-api/collection/ddiqcpr/k-series-api-collection>

## 10. Open questions to resolve before MCP v1

1. Exact list of scope strings (copy from the Access Scopes page once we
   have portal login).
2. Confirm actual rate-limit numbers and headers on K-Series (not inferred
   from X-Series docs).
3. Confirm whether `/r/data/businesses` is the prod path we want or if
   there is a newer canonical alternative.
4. Partner vs merchant: which track do we sign up for first (affects how
   many businesses one OAuth client can see).
5. Do we need the **Order & Payment** (write) surface in v1, or is
   **Financial + Items + Businesses** (read) enough?
6. Webhook ingestion plan: which events are critical for downstream
   projects – sales `CLOSED`, shift events, reservation platform events?
