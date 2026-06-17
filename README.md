# API Test Automation Framework

A data-driven API test framework built with **Playwright** and **TypeScript**. Test cases are defined in an Excel workbook — no code changes needed to add new scenarios. Adding a new API endpoint group takes roughly five minutes.

---

## Table of Contents

- [How it works](#how-it-works)
- [Prerequisites](#prerequisites)
- [Project setup for a new project](#project-setup-for-a-new-project)
- [Environment configuration](#environment-configuration)
- [Running tests](#running-tests)
- [Adding a new endpoint group](#adding-a-new-endpoint-group)
  - [Step 1 – Add a sheet to the Excel workbook](#step-1--add-a-sheet-to-the-excel-workbook)
  - [Step 2 – Create the spec file](#step-2--create-the-spec-file)
  - [Excel column reference](#excel-column-reference)
  - [GET example](#get-example)
  - [POST example](#post-example)
  - [DELETE example](#delete-example)
- [JSON request templates](#json-request-templates)
  - [How templates work](#how-templates-work)
  - [Creating a template](#creating-a-template)
  - [Using a template in Excel](#using-a-template-in-excel)
  - [POST with template example](#post-with-template-example)
- [Folder structure](#folder-structure)
- [Reporting](#reporting)

---

## How it works

```
Excel sheet  →  readSheet()  →  buildRequest()  →  createApiTestSuite()  →  Playwright test runner
                                      ↑
                              JSON template (optional)
```

Each row in the Excel sheet is one test case. The framework reads the row, optionally loads a JSON template as the base request body, applies any non-empty `$.body.*` cell values as overrides, then fires the request and asserts the status code and any response fields you declare — all without writing test logic by hand.

---

## Prerequisites

Install the following before setting up the project.

| Tool | Version | Purpose |
|---|---|---|
| Node.js | 18 or later | Runtime |
| npm | 9 or later | Package manager |
| Java (JRE) | 11 or later | Required by the Allure CLI for reports |
| Git | any | Source control |

Verify your versions:

```bash
node -v
npm -v
java -version
```

---

## Project setup for a new project

**1. Copy the framework**

```bash
git clone <this-repo-url> my-api-tests
cd my-api-tests
```

Or copy the folder manually and remove the `.git` directory if you want a clean start.

**2. Install dependencies**

```bash
npm install
```

**3. Install Playwright browsers** *(only the Chromium driver is used for API tests, but this satisfies Playwright's requirements)*

```bash
npx playwright install --with-deps chromium
```

**4. Create your `.env` file**

Copy the provided example and fill in your API details:

```bash
cp .env.example .env   # or copy .env manually if .env.example is not present
```

Edit `.env` with your project's values — see [Environment configuration](#environment-configuration) below.

**5. Generate the test data workbook**

If you are starting fresh, run the scaffold script to create the Excel file with the correct column structure:

```bash
npm run create-data
```

This writes `src/data/excel/testdata.xlsx`. Open it in Excel or Google Sheets and replace the sample rows with your own test cases.

**6. Verify the setup**

```bash
npm run typecheck   # TypeScript should report zero errors
npm test            # runs all tests
```

---

## Environment configuration

All environment settings live in `.env` in the project root. The framework reads this file automatically at startup.

```env
# Which environment to target: dev | staging | prod
ENV=dev

# --- DEV ---
BASE_URL_DEV=https://your-api.dev.example.com
AUTH_URL_DEV=https://your-api.dev.example.com/auth/token
USERNAME_DEV=your_user
PASSWORD_DEV=your_password

# --- STAGING ---
BASE_URL_STAGING=https://your-api.staging.example.com
AUTH_URL_STAGING=https://your-api.staging.example.com/auth/token
USERNAME_STAGING=your_user
PASSWORD_STAGING=your_password

# --- PROD ---
BASE_URL_PROD=https://your-api.example.com
AUTH_URL_PROD=https://your-api.example.com/auth/token
USERNAME_PROD=your_user
PASSWORD_PROD=your_password

# --- Auth behaviour ---
# How to send the token in each request
#   bearer  →  Authorization: Bearer <token>   (OAuth2, JWT — most APIs)
#   cookie  →  Cookie: token=<token>            (session-cookie APIs)
AUTH_TYPE=bearer

# The JSON field name that contains the token in your auth API's response
# Common values: access_token (OAuth2), token (legacy/custom)
TOKEN_FIELD=access_token

# Optional: absolute path to a different Excel file
# TEST_DATA_FILE=/absolute/path/to/testdata.xlsx
```

> **Tip:** Never commit `.env` to source control. Add it to `.gitignore`.

---

## Running tests

| Command | What it does |
|---|---|
| `npm test` | Run all tests |
| `npm run test:smoke` | Run only tests tagged `smoke` |
| `npm run test:regression` | Run only tests tagged `regression` |
| `ENV=staging npm test` | Run all tests against staging |
| `npm run report` | Generate and open the Allure HTML report |

---

## Adding a new endpoint group

This is the most common task. Example: adding tests for a `/users` endpoint.

### Step 1 – Add a sheet to the Excel workbook

Open `src/data/excel/testdata.xlsx` and create a new sheet named **users**.

The first row must be the column headers. Use the [Excel column reference](#excel-column-reference) below to decide which columns you need. At minimum you need these five:

```
testId | description | method | endpoint | expectedStatus
```

Add `$.body.*`, `$.headers.*`, and `$.response.*` columns as needed for your tests.

### Step 2 – Create the spec file

Create a new file at `tests/users/users.spec.ts` with this single line:

```typescript
import { createApiTestSuite } from '../../src/helpers/testRunner';

createApiTestSuite('users');
```

That is the entire spec file. The sheet name passed to `createApiTestSuite` must match the sheet name in the workbook exactly (case-sensitive).

Run your new suite:

```bash
npm test -- --grep users
```

---

### Excel column reference

| Column | Required | Description |
|---|---|---|
| `testId` | Yes | Unique ID shown in test output. Example: `TC_USR_001` |
| `description` | Yes | Human-readable test name. Example: `Create a new user` |
| `method` | Yes | HTTP method: `GET`, `POST`, `PUT`, `PATCH`, or `DELETE` |
| `endpoint` | Yes | Path appended to `BASE_URL`. Example: `/users` or `/users/42` |
| `expectedStatus` | Yes | Expected HTTP status code. Example: `200`, `201`, `404` |
| `tags` | No | Comma-separated tag names for filtering. Example: `smoke,regression` |
| `templateFile` | No | JSON template filename from `src/data/templates/`. Example: `create_booking.json`. See [JSON request templates](#json-request-templates). |
| `$.body.<field>` | No | Request body field. Overrides the template value when a template is used. Supports nested paths. Example: `$.body.address.city` |
| `$.headers.<key>` | No | Extra request header. Example: `$.headers.X-Correlation-Id` |
| `$.response.<path>` | No | Asserts a field in the JSON response body. Example: `$.response.name` |

Leave any unused cell blank — the framework skips empty values automatically. When a `templateFile` is set, blank `$.body.*` cells leave the template's default value untouched.

---

### GET example

Retrieve a user by ID and assert the response field `name`.

| testId | description | method | endpoint | expectedStatus | $.response.name | tags |
|---|---|---|---|---|---|---|
| TC_USR_001 | Get user by ID | GET | /users/1 | 200 | John Smith | smoke |
| TC_USR_002 | Get non-existent user | GET | /users/9999 | 404 | | regression |

No `$.body.*` columns are needed for GET requests — leave them blank or omit them entirely.

---

### POST example

Create a new user and assert the response contains the created resource.

| testId | description | method | endpoint | expectedStatus | $.body.name | $.body.email | $.body.role | $.response.name | $.response.email | tags |
|---|---|---|---|---|---|---|---|---|---|---|
| TC_USR_010 | Create user with all fields | POST | /users | 201 | Alice | alice@example.com | admin | Alice | alice@example.com | smoke,regression |
| TC_USR_011 | Create user missing email | POST | /users | 400 | Bob | | viewer | | | regression |

**Nested body fields** — if your API expects `{ "address": { "city": "London" } }` add a column `$.body.address.city` and put `London` in the cell. The framework builds the nested object automatically.

---

### DELETE example

Delete a resource and assert the response status.

| testId | description | method | endpoint | expectedStatus | tags |
|---|---|---|---|---|---|
| TC_USR_020 | Delete existing user | DELETE | /users/1 | 200 | regression |
| TC_USR_021 | Delete already-deleted user | DELETE | /users/1 | 404 | regression |

DELETE requests typically have no body. Leave all `$.body.*` cells blank.

---

## JSON request templates

For POST, PUT, and PATCH requests that send a body, you can define a JSON file as the default payload. Each test row then only specifies the fields that differ from that default — everything else is inherited from the template.

### How templates work

1. The `templateFile` column in a row names a file in `src/data/templates/` (e.g. `create_booking.json`).
2. The framework loads that file and uses it as the base request body.
3. Any non-empty `$.body.*` cell in the same row **overrides** the matching field in the template.
4. Empty `$.body.*` cells are ignored — the template's default value is kept as-is.
5. Rows with no `templateFile` build the body purely from `$.body.*` columns (original behaviour, still fully supported).

### Creating a template

Add a JSON file to `src/data/templates/`. Name it to reflect the operation it represents.

```json
// src/data/templates/create_booking.json
{
  "firstname": "John",
  "lastname": "Doe",
  "totalprice": 100,
  "depositpaid": true,
  "bookingdates": {
    "checkin": "2025-01-01",
    "checkout": "2025-01-07"
  },
  "additionalneeds": "Breakfast"
}
```

```json
// src/data/templates/update_booking.json
{
  "firstname": "Jane",
  "lastname": "Smith",
  "totalprice": 200,
  "depositpaid": false,
  "bookingdates": {
    "checkin": "2025-06-01",
    "checkout": "2025-06-10"
  },
  "additionalneeds": "Lunch"
}
```

You can have as many templates as you like — one per operation, or one per scenario family. Each test row picks exactly one.

### Using a template in Excel

Add the `templateFile` column to your sheet and fill it in per row. Only include `$.body.*` columns for the fields you want to override.

### POST with template example

| testId | description | method | endpoint | expectedStatus | templateFile | $.body.firstname | $.body.totalprice | $.body.bookingdates.checkin | tags |
|---|---|---|---|---|---|---|---|---|---|
| TC_BK_001 | Create booking with defaults | POST | /booking | 201 | create_booking.json | | | | smoke |
| TC_BK_002 | Create booking – override name | POST | /booking | 201 | create_booking.json | Alice | | 2025-03-01 | smoke,regression |
| TC_BK_003 | Update booking price only | PUT | /booking/1 | 200 | update_booking.json | | 500 | | regression |

- **TC_BK_001** sends the entire `create_booking.json` body unchanged.
- **TC_BK_002** sends `create_booking.json` with `firstname` overridden to `Alice` and `checkin` overridden to `2025-03-01`. All other fields come from the template.
- **TC_BK_003** sends `update_booking.json` with only `totalprice` changed to `500`.

> **Tip:** Override the `TEMPLATES_DIR` environment variable to point to a different templates directory without changing any code.

```env
TEMPLATES_DIR=/absolute/path/to/your/templates
```

---

## Folder structure

```
.
├── src/
│   ├── auth/
│   │   └── tokenManager.ts        # Fetches and caches the auth token
│   ├── config/
│   │   └── environments.ts        # Reads ENV + .env variables
│   ├── data/
│   │   ├── excel/
│   │   │   └── testdata.xlsx      # All test data lives here
│   │   └── templates/             # JSON request body templates
│   │       ├── create_booking.json
│   │       └── update_booking.json
│   ├── helpers/
│   │   ├── excelReader.ts         # Loads a sheet from the workbook
│   │   ├── jsonPathMapper.ts      # Converts $.body.* columns to nested objects; merges with template base
│   │   ├── requestBuilder.ts      # Assembles the HTTP request (loads template when templateFile is set)
│   │   ├── templateLoader.ts      # Reads a JSON template file from src/data/templates/
│   │   └── testRunner.ts          # createApiTestSuite() — the reusable test factory
│   └── types/
│       └── index.ts               # Shared TypeScript interfaces
├── tests/
│   ├── bookings/
│   │   └── bookings.spec.ts       # createApiTestSuite('bookings')
│   ├── users/                     # <-- your new suite goes here
│   │   └── users.spec.ts          # createApiTestSuite('users')
│   └── fixtures/
│       └── apiFixture.ts          # Playwright fixture that provides the auth token
├── scripts/
│   └── createTestData.ts          # Scaffold script to generate testdata.xlsx
├── playwright.config.ts
├── .env                           # Local secrets — do not commit
└── README.md
```

---

## Reporting

The framework generates an **Allure** report after each test run.

```bash
# Run tests (results are written to allure-results/)
npm test

# Build and open the HTML report
npm run report
```

The report shows pass/fail per test case, the test ID and description from your Excel sheet, and the full request/response trace on failure.

To view a previous run's report without re-running tests:

```bash
npx allure open allure-report
```
