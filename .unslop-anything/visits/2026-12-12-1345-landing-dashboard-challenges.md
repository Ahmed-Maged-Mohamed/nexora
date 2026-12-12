Dr. Unslopovich's diagnosis
Verdict: The hero's main button is white text on a white button, phone visitors get no navigation, and none of the 80 form fields has a name a screen reader can read.
Stack: React 18 + Vite + Tailwind 3, React Router (HashRouter in the GitHub Pages demo). Web only.
Reviewed: Live demo at https://ahmed-maged-mohamed.github.io/nexora/: landing (visitor), login, student dashboard, challenges list. Top tasks: a visitor finds a challenge and signs up; a student finds an open challenge and submits a proposal. Checked in the running app at 375 and 1280 wide, light and dark, with the DOM probe, and in the code.
Score: 9/24 Intensive care  Task path 1 · Truth 2 · Native fit 2 · States 2 · Access 1 · Specificity 1
Performance: Not profiled. Static leads: the challenge search sends a request on every keystroke with no debounce (client/src/pages/ChallengesPage.jsx:25-40, 49). Free in the localStorage demo, one request per character against the real API. Two Google font families load before first paint (client/index.html:7-11; display=swap is set).

Critical
- client/src/pages/LandingPage.jsx:52 "Explore Challenges" renders as a blank white box. Button's own `bg-primary text-white` (UI.jsx:12) and the override `bg-white text-primary` both apply, and `text-white` wins: measured 1:1 contrast. The hero's main action is invisible to every visitor. -> Give Button an `inverse` variant (white bg, primary text) instead of stacking conflicting classes, or merge classes with tailwind-merge.
- client/src/components/UI.jsx:44-47 (Input; same for Select and Textarea) The label's `htmlFor={id}` only works when a caller passes `id`. 80 of 80 form fields in the app pass none, so login email and password, register, proposal, and every admin form have no accessible name (checked on login: `labels.length === 0`). -> Generate an id with React `useId()` inside Field/Input when none is given.
- client/src/pages/ChallengesPage.jsx:49, 59 plus the three Selects The search and skill filters use placeholders as labels and the selects have no label at all. -> Visible labels, or `aria-label` on each at minimum.
- client/src/components/Layout.jsx:94 The visitor nav is `hidden md:flex` and the menu button only renders for signed-in users (Layout.jsx:79). A phone visitor cannot reach Challenges, Companies, How It Works or About from the header, and the hero button that would take them there is the invisible one above. -> A menu for visitors below md (changes navigation: needs your OK).
- client/src/components/Layout.jsx:128 The signed-in mobile menu opens the sidebar inside the flex row, which squeezes `<main>` to 222px at 375 wide and cuts off the heading, filters and cards (seen on Challenges). -> Open it as an overlay (fixed, full height, with a backdrop that closes it), and add `aria-expanded` to the toggle at Layout.jsx:80.
- client/src/components/Layout.jsx:59 "Reset Demo" wipes every change and signs the visitor out with one click and no confirmation (demoApi.js:268-271). It sits in the banner on every page, next to nothing that warns. -> Use the existing ConfirmDialog.

Noticeable
- 8 pages: client/src/pages/DashboardPage.jsx:14, ChallengesPage.jsx:36-39, CompaniesPage.jsx:15, NotificationsPage.jsx:13, ProjectsPage.jsx:21, ProposalsPage.jsx:18, TeamsPage.jsx:18, ChallengeDetailPage.jsx:25-28 A failed request has no `catch`: loading stops, the data stays at its initial empty value, and the page shows "No challenges found", an empty dashboard, or "Challenge not found." (ChallengeDetailPage.jsx:57). LandingPage.jsx:31,36 turns a failure into four stat tiles reading 0. A network error reads as "there is nothing here". Not reproduced on screen (the demo reads localStorage). -> Keep an `error` state per page and show ErrorBanner with a Retry button.
- client/tailwind.config.js:8 Primary #6366F1 on white measures 4.47:1, just under 4.5 for normal text. It is the color of every link, card heading and "Details →" (17 failures on the landing page). In dark mode it drops to 4.0:1 on slate-900, and `text-slate-500` with no dark variant drops to 3.75:1 (ChallengesPage.jsx:86, LandingPage.jsx:125, DashboardPage.jsx:42). -> Use indigo-600 (#4F46E5) for text and links, keep #6366F1 for fills; add `dark:text-slate-400` where it is missing. (Changes the brand shade: see Ask first.)
- client/src/pages/DashboardPage.jsx:22-48 The student's home screen is "STUDENT Dashboard" (the role enum as a title), four stat tiles, and a bar chart where 4 of 5 bars are zero. Nothing on it says what to do next: no open challenge to apply for, no proposal waiting on the student, no milestone due. -> Lead with the student's next actions (proposal statuses that changed, milestones due, open challenges matching the team's skills); keep at most one row of counts.
- client/src/pages/LandingPage.jsx:52-53, Layout.jsx:117-118 `<Link><Button>` puts a button inside a link: invalid HTML, two tab stops per action, and the button's focus ring never shows when the link has focus. -> Style the Link itself as a button (a `buttonClass()` helper), one element per action.
- client/src/pages/ChallengesPage.jsx:48-69 Search, category, status, skill, sort and page live only in React state. Back from a challenge resets them, and a filtered list cannot be shared. At 375 wide the six filters fill the first screen before any result. -> Keep them in the URL with `useSearchParams`; collapse the filters behind a "Filters" button on phones.
- client/src/components/UI.jsx:129-136 Modal is a div with `role="dialog"`: no Escape to close, focus not moved in or trapped, no `aria-labelledby`, and the close button is a bare "✕" in slate-400. Reading from code. -> `<dialog>` with `showModal()`, which brings Escape and focus handling.
- client/src/hooks/useAsync.js:16 Falls back to "Something went wrong." with no cause and no next step. -> Say what failed and what to try ("Couldn't reach the server. Check your connection and try again.").

Minor
- client/src/components/Layout.jsx:104-109 Emoji theme toggle ("🌙 Dark" / "☀ Light"). -> A text label or an icon that matches the rest of the UI.
- client/src/context/AuthContext.jsx:34 "Welcome back!" toast on every login. -> Drop it; landing on the dashboard says enough.
- client/src/pages/ChallengesPage.jsx:91 "1 proposals". -> Pluralize.
- client/src/components/SimpleChart.jsx:21 `transition-all` and a three-color gradient on each bar, so one series gets a rainbow. -> One solid color; `transition-[width]`.
- Small pointer targets: header and footer links are 16 to 20px tall, "Reset Demo" 85x20 (probe at 1280). -> Pad nav links to at least 24px (44px on touch).

Ask first
- client/tailwind.config.js:8-10, LandingPage.jsx:41-42, Layout.jsx:88 The look is the 2023 template: an indigo→violet→sky gradient hero, gradient-text wordmark, tracked-caps eyebrow, a row of four stat cards, every section a bordered white card in an even grid, Inter plus Poppins. Cover the wordmark and it could be any SaaS. The colors come from your SRS section 5.1, so they are treated as the brand. -> Keep #6366F1 as the one brand color, drop the three-stop gradients (hero, wordmark, chart bars), and let the content carry the page: a real featured challenge with its company, budget and deadline in the hero instead of a slogan. Changes the visual identity.
- The visitor mobile menu and the dashboard rework above change navigation and the main screen.
- client/src/components/Layout.jsx:56-63 The demo banner takes about 90px of a 812px phone screen on every page and cannot be dismissed. -> Shorten it to one line on phones, or let it collapse after the first visit.

Worth keeping
- Copy that is specific and honest: the FAQ says plainly that payments do not run through NEXORA, and seed data is labeled "(Fictional Demo)" on screen and in the footer.
- Status badges carry text as well as color, so meaning is not by color alone.
- A ConfirmDialog for destructive actions already exists; it just needs wiring to Reset Demo.
- Form errors use `role="alert"`, toasts use `role="status"`, field-level errors come back from the API.
- One-click demo logins on the login page: the right call for a demo.
- Real `<button>` and `<a>` elements throughout; content width capped at max-w-7xl and centered.

Not checked
- Performance: not profiled.
- 768 and 1920 widths (1920 judged from code: max-w-7xl container), and 200% zoom.
- Keyboard: a full tab-through was not done. Focus rings exist on Button (`focus:ring-2`); links rely on the browser default.
- Screen reader walk-through; names were checked by the DOM probe and `labels` only.
- Failed-load states on screen: the demo reads localStorage, so failures were judged from code.
- Company and admin roles, challenge detail and proposal submission on screen (proposal form read from code only).
- Lighthouse was not run.
