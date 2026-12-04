# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep React routes and accessible loading, empty, and error rendering in the `octofit-tracker/frontend/src` components. Use `src/api/client.ts` for every API URL and fetch operation; do not move validation or business rules into the browser.
- Logic tier decision: Keep Express routes thin and delegate cross-model behavior to explicit functions in `octofit-tracker/backend/src/services/octofitService.ts`. Convert invalid IDs, missing references, and missing resources into deliberate 4xx responses through the shared error middleware; do not expose implementation or cast errors as 500 responses.
- Data tier decision: Add required Mongoose validation and typed references in `octofit-tracker/backend/src/models`. Preserve stable demo upserts and sentinel/unrelated records by extending the existing seed logic rather than clearing collections.
- Activity tracking approach: Implement service validation for `userId`, `teamId`, `type`, and `minutes`; reject malformed ObjectIds and missing/existing mismatches with 4xx responses. Store the referenced `user` and `team`, positive computed `points`, and `occurredAt`, then expose the created/listed records as lean objects.
- Team management approach: Require `name` and `mascot` in the Team schema and service, default `members` to an empty array, and preserve submitted member ObjectIds. Create and list teams only through service functions.
- Leaderboard approach: Aggregate `Activity.points` by team, join team names, sort descending, assign a 1-based rank, and return `teamName`, `totalPoints`, and `rank` without modifying presentation fields.
- Workout suggestions approach: Find the requested user by email, derive the best matching focus from that user's `fitnessGoal` or recent activity type, select matching workouts, and return a reason tied to the matched pattern. Return a deliberate 4xx for an unknown email.

## Smallest safe implementation order

1. Complete the data schemas and seed reconciliation so the data contract is stable and existing demo/user team memberships are upserted safely.
2. Implement team and activity service validation first, because they establish the required ObjectId, reference, and Mongoose behavior used by later capabilities.
3. Implement leaderboard aggregation and workout matching in the service tier. Keep both read-only and based on the seeded/created records.
4. Route existing Express endpoints to the completed service behavior and verify deliberate 4xx responses plus JSON shapes.
5. Implement one React capability at a time through the shared API client, with loading, success/empty, and accessible error states. Finish API/build verification before frontend work is considered complete.

## Current baseline

- Data-tier: 1 of 5 tests passes; 4 fail because `User`, `Team`, `Activity`, and `Workout` schemas have no required field validation. The idempotent seed test passes, so seed behavior is present and should be preserved.
- API-tier: 4 of 4 tests fail. Activity/team creation return the intentional `501` stubs, the leaderboard is always empty, and workout suggestions are not matched to the requested user's goal/activity pattern.
- Presentation-tier: 15 of 15 tests fail. The capability components render only the shared `Implementation pending` state, so they do not fetch data or expose loading, empty, and alert states.
- Architecture failure is not a substitute for contract failures: fill and verify each tier in order instead of making broad cross-tier changes.

## Test plan

- After data edits: `npm run test:data --prefix octofit-tracker/backend`. A schema-field failure means required validation or defaults are missing; a seed failure means the implementation changed or cleared fixtures or membership relationships.
- After team/activity service edits: `npm run test:api --prefix octofit-tracker/backend`. Run this suite only after data tests pass. An invalid-ID or missing-reference failure means to add a deliberate 4xx guard before Mongoose operations.
- After leaderboard/workout edits: rerun `npm run test:api --prefix octofit-tracker/backend`. A ranking failure means totals/ranking fields or descending order is wrong; a suggestion failure means matching was not based on the user's goal/recent activity or the first result has the wrong reason/focus.
- After frontend edits: `npm test --prefix octofit-tracker/frontend`. A `run`, `Octocats`, or `Intervals` failure means response rendering is missing; missing `role="status"` or `role="alert"` means loading/error accessibility is missing; fetch-call failures mean the workout route or shared API client is wrong.
- Backend verification: `npm run build --prefix octofit-tracker/backend`; then start MongoDB and run the backend with its existing scripts if runtime integration verification is needed.
- Frontend verification: `npm run build --prefix octofit-tracker/frontend`.
- Final composition: run `node --test tests/exercise-validation.test.mjs` to verify repository structure and exercise gates after the implementation is complete.
