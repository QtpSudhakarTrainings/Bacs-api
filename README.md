# bacs-api

API testing practice for the BACS Playwright JS/TS training (Day 4).
The tests call the **EmployeeRestSample** server: https://github.com/QtpSudhakarTrainings/EmployeeRestSample

## 1. Start the API server

```bash
git clone https://github.com/QtpSudhakarTrainings/EmployeeRestSample
cd EmployeeRestSample
npm install
npm start          # runs on http://localhost:5002 with Basic auth (admin / admin)
```

Keep this terminal open.

## 2. Install this project

```bash
git clone https://github.com/QtpSudhakarTrainings/bacs-api
cd bacs-api
npm install
```

API tests do not open a browser, so `npx playwright install` is not needed.

## 3. Run the tests

```bash
npm run test:basic        # everything that uses Basic auth on port 5002
npx playwright test tests/api/members.crud.spec.ts   # one file
npx playwright show-report
```

### Other auth types (optional)

The `api key`, `bearer` and `oauth2` tests in `basics.spec.ts` need extra copies of the server,
each with one auth type switched on in `app.js` (`apiKeyAuth`, `bearerAuth`, `oauth2Auth`):

| Test     | Port | Start with            |
|----------|------|-----------------------|
| api key  | 5003 | `PORT=5003 node app.js` |
| bearer   | 5004 | `PORT=5004 node app.js` |
| oauth2   | 5005 | `PORT=5005 node app.js` |

With all four servers running, `npm test` runs every test.

## What is inside

| File | Topic |
|------|-------|
| `playwright.config.ts` | `baseURL`, `httpCredentials`, default headers |
| `tests/api/basics.spec.ts` | GET, query params, form body and upload, response checks, negative tests, auth types |
| `tests/api/members.crud.spec.ts` | Create, read, update, delete one member |
| `tests/api/assign.spec.ts` | Assignment 4 Part C solution |
| `tests/api/noauth.spec.ts` | Wrong password gives 401 |
| `test-data/` | Member JSON and a file to upload |

Notes about the server: it has no PATCH (returns 404), and `GET /api/members/:id` returns an array with one member.

## CI (GitHub Actions)

`.github/workflows/api-tests.yml` starts EmployeeRestSample on the runner and runs `npm run test:basic` on every push, pull request, or by hand (Actions > API Tests > Run workflow).
It reads these settings (all optional, defaults shown):

| Name | Kind | Default |
|------|------|---------|
| `API_BASE_URL` | variable | `http://localhost:5002` |
| `API_USERNAME` | secret | `admin` |
| `API_PASSWORD` | secret | `admin` |

```bash
gh variable set API_BASE_URL --body "http://localhost:5002" -R QtpSudhakarTrainings/bacs-api
gh secret set API_USERNAME --body "admin" -R QtpSudhakarTrainings/bacs-api
gh secret set API_PASSWORD -R QtpSudhakarTrainings/bacs-api      # prompts for the value
gh workflow run "API Tests" -R QtpSudhakarTrainings/bacs-api
```
