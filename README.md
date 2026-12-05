# ScreenVault — TV & Series Discovery Application

An independent React + TypeScript application built using **AI as a structured development assistant**, following the **MVVM (Model–View–ViewModel)** architectural principles introduced in the Frontend AI Engineering session with mentor Ishak.

ScreenVault lets users discover curated TV series, search the live [TVMaze API](https://www.tvmaze.com/api), filter by genre and sort order, inspect full series details and cast information, sign in or use an instant Demo Account, and manage a per-user personal Watchlist with watch status tracking, 1–5 star ratings, and private notes.

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite
- **Routing:** React Router v7 (`BrowserRouter`, protected & public-only routes)
- **Architecture:** Layered MVVM (`services/` → `Model` → `useViewModel` → `View` + `context/` + `components/`)
- **API & Persistence:** Keyless [TVMaze REST API](https://www.tvmaze.com/api) + `localStorage`-backed per-user authentication & watchlist services (zero API keys required to run locally)
- **Styling:** Custom CSS with CSS custom properties (no external UI library)
- **Testing & Linting:** Vitest, React Testing Library, `oxlint`, TypeScript `tsc -b`

---

## Getting Started

```bash
npm install
npm run dev
```

### Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check (`tsc -b`) and create production bundle |
| `npm run lint` | Run `oxlint` across the project |
| `npm test` | Run Vitest unit, component, and integration tests |

---

## Project Architecture (MVVM)

```text
src/
├── components/
│   ├── Header/               # Sticky navigation, URL-synced search bar, auth status
│   ├── ProtectedRoute/       # Route guards for /watchlist and /auth
│   ├── ShowCard/             # Pure presentational series card with fallback poster
│   └── ShowSkeleton/         # Loading skeleton grid
├── context/
│   ├── AuthContext.tsx       # AuthProvider session state
│   ├── useAuth.ts            # Auth context hook
│   ├── WatchlistContext.tsx  # Per-user WatchlistProvider state
│   └── useWatchlist.ts       # Watchlist context hook
├── pages/
│   ├── Auth/                 # AuthModel.ts, useAuthViewModel.ts, AuthView.tsx
│   ├── Discover/             # DiscoverModel.ts, useDiscoverViewModel.ts, DiscoverView.tsx
│   ├── ShowDetails/          # ShowDetailsModel.ts, useShowDetailsViewModel.ts, ShowDetailsView.tsx
│   └── Watchlist/            # WatchlistModel.ts, useWatchlistViewModel.ts, WatchlistView.tsx
├── services/
│   ├── authService.ts        # Local account storage, WebCrypto SHA-256 hashing, session observer
│   ├── tvmazeService.ts      # TVMaze HTTP client with AbortSignal support
│   └── watchlistService.ts   # Per-user watchlist CRUD keyed by userId
├── types/                    # Shared domain interfaces (show.ts, auth.ts, watchlist.ts)
├── utils/                    # stripHtml.ts (XSS-safe HTML stripping), shuffle.ts (Fisher-Yates)
└── test/                     # Vitest & React Testing Library test suite
```

---

## 1. Prompts Used During Development

Prompts were structured incrementally—isolating types, services, pure Models, ViewModels, Views, and tests—so each layer stayed decoupled and reviewable.

### Phase 1: Project Setup & Cleanup

```text
Initialize a Vite + React + TypeScript application. Remove all default template
counter code, demo CSS, and unused assets so only a minimal React shell remains.
Do not install any external UI component library.
```

### Phase 2: Domain Types & Utilities

```text
Create strict TypeScript interfaces under src/types/ for:
- Show, ShowWithCast, CastMember, TvmazeSearchResult, SortOption (src/types/show.ts)
- User, AuthMode, AuthCredentials (src/types/auth.ts)
- WatchStatus, WatchlistItem, WatchlistFilter, WATCH_STATUS_LABELS (src/types/watchlist.ts)

Note that tsconfig has verbatimModuleSyntax and erasableSyntaxOnly enabled, so avoid
TypeScript enums and use type-only imports where appropriate.
```

### Phase 3: Service Layer (API & Storage Isolation)

```text
Implement src/services/tvmazeService.ts using the public TVMaze API (https://api.tvmaze.com).
Export searchShows(query, signal?) and getShowById(id, signal?) with embedded cast.
Throw readable errors for 404, 429, and HTTP failures. Do not use React hooks or UI state.
```

```text
Implement src/services/authService.ts and src/services/watchlistService.ts backed by
localStorage so the app works immediately without requiring secret environment keys.
Mirror an observable auth session pattern (subscribeToAuthChanges, registerUser,
loginUser, loginDemoUser, logoutUser) and store watchlists per userId.
```

### Phase 4: MVVM Models (Pure Business Logic)

```text
Create DiscoverModel.ts, ShowDetailsModel.ts, AuthModel.ts, and WatchlistModel.ts.
Requirements:
- DiscoverModel: implement getInitialShows() using Promise.all across random seed topics,
  deduplicating by show.id and returning up to 20 shows; implement getSearchedShows() with
  2-character minimum validation; implement extractAvailableGenres() and filterAndSortShows().
- AuthModel: normalize email, validate email format and 6-character minimum password.
- WatchlistModel: wrap watchlistService, validate personal ratings (1-5), trim notes,
  and implement filterWatchlist() and computeWatchlistStats().
- Do not use React hooks or call fetch/localStorage directly inside Models.
```

### Phase 5: ViewModels & Context Providers

```text
Create custom ViewModel hooks (useDiscoverViewModel, useShowDetailsViewModel,
useAuthViewModel, useWatchlistViewModel) and global AuthContext + WatchlistContext.
ViewModels must not return JSX or import services directly—only their Model and Contexts.
Sync Discover search with URL query parameters (?q=...) so navigating back to Discover
or clicking Search from any route updates results predictably.
```

### Phase 6: Presentational Components, Views & Routing

```text
Build reusable components (Header, ShowCard, ShowSkeleton, ProtectedRoute) and page Views
(DiscoverView, ShowDetailsView, WatchlistView, AuthView) with custom dark-theme CSS.
- Unauthenticated users visiting /watchlist or clicking Save on a show must be redirected
  to /auth and returned to their previous page after signing in.
- Include a "Continue with Demo Account" button on /auth for instant evaluation.
```

### Phase 7: Automated Testing & Verification

```text
Write Vitest and React Testing Library tests covering HTML sanitization, DiscoverModel
deduplication/sorting, AuthModel validation, WatchlistModel CRUD/stats, ShowCard rendering,
and the full end-to-end App user flow (Discover -> Auth redirect -> Demo login -> Watchlist -> Details).
```

---

## 2. How AI Assisted Throughout the Implementation

AI served as a pair-programming assistant across every stage of the workflow while I maintained architectural boundaries and reviewed each output:

1. **Rapid Scaffolding & Strict Typing:** AI generated the initial `Show`, `WatchlistItem`, and `User` TypeScript contracts and kept imports compatible with Vite 8 / TypeScript `erasableSyntaxOnly` and `verbatimModuleSyntax`.
2. **Consistent MVVM Boilerplate:** By constraining prompts layer-by-layer (`Service → Model → ViewModel → View`), AI quickly produced clean separation of concerns without leaking `fetch` calls into JSX components.
3. **Responsive CSS & Accessibility Baseline:** AI drafted the dark cinema theme (`src/index.css`), responsive CSS grid layouts, shimmer skeletons, semantic landmarks (`role="search"`, `role="tablist"`, `aria-pressed`), and mobile breakpoints.
4. **Test Suite Generation:** AI accelerated writing unit and integration tests for Models, utilities, and UI routing flows using mocked `tvmazeService` responses in Vitest.

---

## 3. Manual Improvements, Corrections & Refactoring

Reviewing AI-generated code uncovered several subtle bugs, security/correctness issues, and React 19 lint violations that were manually refactored:

1. **Replaced Unsafe HTML Rendering with Pure Sanitization (`src/utils/sanitizeHtml.ts`)**
   - *Issue:* TVMaze's `summary` field returns raw HTML strings (e.g., `<p><b>...</b></p>`), which naive implementations often render using `dangerouslySetInnerHTML`.
   - *Fix:* Implemented `stripHtml()` to strip markup tags, decode HTML entities (`&amp;`, `&#39;`, `&quot;`, `&nbsp;`), and normalize whitespace so summaries render safely as plain React text.

2. **Replaced Biased Array Sorting with Fisher-Yates Shuffle (`src/utils/shuffle.ts`)**
   - *Issue:* Initial shuffle logic relied on `.sort(() => Math.random() - 0.5)`, which produces non-uniform permutations.
   - *Fix:* Replaced it with an unbiased Fisher-Yates `shuffleArray()` utility used by `DiscoverModel.getInitialShows()`.

3. **Eliminated React Compiler `set-state-in-effect` & Race Conditions (`useDiscoverViewModel.ts`, `useShowDetailsViewModel.ts`, `WatchlistContext.tsx`)**
   - *Issue:* AI initially called `setLoading(true)` synchronously inside `useEffect` callbacks and did not abort superseded network requests—causing both React Compiler `oxlint` warnings (`react(set-state-in-effect)`) and potential out-of-order responses when navigating rapidly.
   - *Fix:* Refactored async state to use `AbortController` cleanup plus **derived loading state** (`loading = fetchState.requestKey !== requestKey`) and module-level `EMPTY_SHOWS` constants, eliminating all cascading renders and bringing `oxlint` warnings from 9 down to **0**.

4. **Removed Effect-Based Form Synchronization in Header (`src/components/Header/Header.tsx`)**
   - *Issue:* `Header` originally used a `useEffect` to copy `?q=` back into `searchInput`, triggering `set-state-in-effect`.
   - *Fix:* Extracted `<HeaderSearchForm key={`${location.pathname}:${urlQuery}`} initialQuery={urlQuery} />` so React resets the uncontrolled-from-effect initial state cleanly on route/query changes with zero `useEffect`.

5. **Fixed Fast Refresh Context Warnings & Broken Relative Imports (`src/context/`, `WatchlistModel.ts`)**
   - *Issue:* Exporting both `AuthProvider` and `useAuth` (and `WatchlistProvider` + `useWatchlist`) from the same file triggered `react(only-export-components)` warnings, and `WatchlistModel.ts` initially had `../` instead of `../../` relative imports.
   - *Fix:* Split context hooks into `src/context/useAuth.ts` and `src/context/useWatchlist.ts` and corrected `WatchlistModel.ts` import paths.

6. **Preserved Post-Login Redirect Intent (`ProtectedRoute.tsx`, `useDiscoverViewModel.ts`, `useAuthViewModel.ts`)**
   - *Issue:* Redirecting unauthenticated users straight to `/auth` dropped the page they came from.
   - *Fix:* Passed `state={{ from: ... }}` during redirects to `/auth` and read it in `useAuthViewModel` to return the user seamlessly after sign-in or demo login.
