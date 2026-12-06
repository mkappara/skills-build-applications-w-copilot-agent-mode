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

- Presentation tier decision: Keep route components responsible for presentation and use the shared API client for `/api` requests. Each capability should expose loading, meaningful empty, and accessible error states.
- Logic tier decision: Implement the API contract in Express routes/services, validate request data before database operations, and return deliberate 4xx responses for invalid or unknown input.
- Data tier decision: Use Mongoose models to enforce required fields and relationships. Keep seed data representative and make seeding idempotent without deleting unrelated records.
- Activity tracking approach: Validate `userId` and `teamId` formats and confirm both records exist before creating an activity. Store the referenced user/team, type, minutes, computed points, and occurrence time.
- Team management approach: Require a name, preserve the submitted name and mascot, and default members to an empty array when omitted.
- Leaderboard approach: Aggregate activity points by team, sort totals descending, and assign ranks starting at 1.
- Workout suggestions approach: Find the user by email, use their fitness goal and recent activities to choose matching workouts, and return a reason for the recommendation. Return a 4xx response if no user matches.

## Test plan

- Data tier: `npm run test:data --prefix octofit-tracker/backend` — currently 4 of 5 tests fail because required-field validation is missing from the user, team, activity, and workout models; the idempotent seed test passes.
- API: `npm run test:api --prefix octofit-tracker/backend` — currently all 4 tests fail: activity and team creation return `501` instead of validating and creating records, the leaderboard omits calculated team totals, and workout suggestions omit the explanatory reason. These indicate missing or incomplete route/service behavior.
- Presentation: `npm test --prefix octofit-tracker/frontend` — currently all 15 tests fail because route components do not render API data or the expected loading, empty, and accessible error states, and the workouts route does not make the expected user-specific request.
- Backend build: `npm run build --prefix octofit-tracker/backend` — passed; a failure indicates a TypeScript compile/type error.
- Frontend build: `npm run build --prefix octofit-tracker/frontend` — passed; a failure indicates a TypeScript or Vite production-build error.
