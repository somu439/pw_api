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
- [Folder structure](#folder-structure)
- [Reporting](#reporting)

---

## How it works

```
Excel sheet  →  readSheet()  →  createApiTestSuite()  →  Playwright test runner
```

Each row in the Excel sheet is one test case. The framework reads the row, builds the HTTP request, fires it, and asserts the status code and any response fields you declare — all without writing test logic by hand.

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
| `$.body.<field>` | No | Request body field. Supports nested paths. Example: `$.body.address.city` |
| `$.headers.<key>` | No | Extra request header. Example: `$.headers.X-Correlation-Id` |
| `$.response.<path>` | No | Asserts a field in the JSON response body. Example: `$.response.name` |

Leave any unused cell blank — the framework skips empty values automatically.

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

## Folder structure

```
.
├── src/
│   ├── auth/
│   │   └── tokenManager.ts        # Fetches and caches the auth token
│   ├── config/
│   │   └── environments.ts        # Reads ENV + .env variables
│   ├── data/
│   │   └── excel/
│   │       └── testdata.xlsx      # All test data lives here
│   ├── helpers/
│   │   ├── excelReader.ts         # Loads a sheet from the workbook
│   │   ├── jsonPathMapper.ts      # Converts $.body.* columns to nested objects
│   │   ├── requestBuilder.ts      # Assembles the HTTP request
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
