import type { TrackCatalog } from '../../shared/suiteTypes';

export const FRONTEND_TRACK: TrackCatalog = {
  id: 'frontend',
  name: 'Frontend Engineering',
  shortName: 'Frontend',
  tagline: 'Build accessible, high-performance interfaces and master modern browser internals.',
  description:
    'Strengthen your command of semantic HTML, modern CSS layout systems, JavaScript runtime mechanics, React architecture, and interactive UI coding challenges.',
  lessons: [
    {
      id: 'fe-01-semantic-html-a11y',
      trackId: 'frontend',
      moduleGroup: 'HTML',
      order: 1,
      title: 'Semantic HTML & Document Accessibility',
      durationLabel: '15 min',
      summary:
        'Structure documents with native landmarks, accessible forms, keyboard focus management, and ARIA attributes used only when native elements fall short.',
      chapters: [
        {
          id: 'fe-01-ch1',
          title: 'Landmarks, Heading Hierarchy & Native Interactive Controls',
          durationSec: 420,
          summary:
            'Use header, nav, main, aside, footer, button, and anchor tags so assistive technologies and keyboard users navigate effortlessly.',
          keyPoints: [
            'Landmark elements expose page regions directly to screen readers without extra ARIA roles.',
            'Always use <button> for actions and <a href> for navigation instead of clickable <div> elements.',
            'Maintain a logical heading hierarchy (one <h1> followed by nested <h2> and <h3>) without skipping levels for visual styling.',
          ],
          codeSnippet: {
            language: 'html',
            code: `<header>
  <nav aria-label="Primary">
    <a href="/dashboard" aria-current="page">Dashboard</a>
    <a href="/reports">Reports</a>
  </nav>
</header>
<main id="content">
  <h1>Quarterly Pipeline</h1>
  <button type="button" aria-expanded="false" aria-controls="filters">
    Filter Results
  </button>
</main>`,
          },
          transcript:
            'The first rule of ARIA is simple: if a native HTML element provides the semantics and keyboard behavior you need, use it. A native button automatically receives tab focus, fires on Enter and Space, and announces its role to screen readers. Replacing it with a div forces you to reimplement focusability, key handlers, and disabled states manually.',
        },
        {
          id: 'fe-01-ch2',
          title: 'ARIA Live Regions, Roving Tabindex & Form Labeling',
          durationSec: 480,
          summary:
            'Make dynamic widgets such as toasts, tabs, and modals fully usable via keyboard and screen readers.',
          keyPoints: [
            'Pair every form input with an explicit <label for="..."> and associate error messages via aria-describedby.',
            'Use aria-live="polite" for status updates and role="alert" for urgent errors so updates announce without stealing focus.',
            'Composite widgets like tablists and menus use roving tabindex (0 on active item, -1 on siblings) with arrow-key navigation.',
          ],
          codeSnippet: {
            language: 'html',
            code: `<label for="work-email">Work Email</label>
<input
  id="work-email"
  type="email"
  aria-invalid="true"
  aria-describedby="work-email-err"
/>
<p id="work-email-err" role="alert">
  Enter a valid corporate email address.
</p>`,
          },
          transcript:
            'Dynamic web applications update the DOM without full page reloads. Without aria-live regions, screen reader users never hear that a toast notification appeared or a search returned zero results. Pair clean focus management with polite live announcements so interactive components feel effortless for everyone.',
        },
      ],
      keyTakeaways: [
        'Prefer native HTML elements (button, a, dialog, details) over custom div-based widgets.',
        'Bind labels and error descriptions programmatically with for/id and aria-describedby.',
        'Test every interactive flow using only Tab, Shift+Tab, Enter, Space, Escape, and Arrow keys.',
      ],
    },
    {
      id: 'fe-02-css-layout-flexbox-grid',
      trackId: 'frontend',
      moduleGroup: 'CSS',
      order: 2,
      title: 'Modern CSS Layout: Flexbox & Grid',
      durationLabel: '18 min',
      summary:
        'Design fluid, responsive enterprise layouts using 1D Flexbox alignment, 2D CSS Grid tracks, container queries, and intrinsic sizing.',
      chapters: [
        {
          id: 'fe-02-ch1',
          title: 'Flexbox Axis Alignment & Flex Sizing Math',
          durationSec: 480,
          summary:
            'Master main-axis vs cross-axis alignment and understand how flex-grow, flex-shrink, and flex-basis distribute free space.',
          keyPoints: [
            'Flexbox excels at one-dimensional rows or columns such as navbars, toolbars, and button groups.',
            'Set min-width: 0 on flex children containing long text so text-overflow: ellipsis can truncate instead of overflowing.',
            'Use gap instead of child margins to keep spacing consistent across wrapped rows.',
          ],
          codeSnippet: {
            language: 'css',
            code: `.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.toolbar-title {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}`,
          },
          transcript:
            'One of the most common CSS bugs in dashboards is a flex child refusing to shrink below its content width, pushing sibling buttons off screen. By default, flex items have min-width: auto. Adding min-width: 0 unlocks shrinking so truncation and responsive wrapping work reliably.',
        },
        {
          id: 'fe-02-ch2',
          title: 'CSS Grid Intrinsic Tracks, Subgrid & Container Queries',
          durationSec: 540,
          summary:
            'Build multi-column dashboards that adapt to both viewport width and parent container width without brittle breakpoints.',
          keyPoints: [
            'repeat(auto-fit, minmax(260px, 1fr)) creates fluid card grids with zero media queries.',
            'Named grid areas make complex application shells (header, sidebar, main, inspector) self-documenting.',
            'Container queries (@container) let reusable components adapt to their sidebar or card slot width independently of the viewport.',
          ],
          codeSnippet: {
            language: 'css',
            code: `.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}

.widget-host {
  container-type: inline-size;
}

@container (max-width: 360px) {
  .metric-row { flex-direction: column; }
}`,
          },
          transcript:
            'Use Grid when you want the parent container to control two-dimensional track alignment, and Flexbox when children should negotiate space along a single axis. Combining both with container queries lets you drop the same KPI card into a narrow sidebar or a wide hero band cleanly.',
        },
      ],
      keyTakeaways: [
        'Use Flexbox for 1D component bars and CSS Grid for 2D page shells and fluid card grids.',
        'Always remember min-width: 0 on shrinking flex/grid children that contain long strings.',
        'Reach for gap and container queries to keep components modular and breakpoint-light.',
      ],
    },
    {
      id: 'fe-03-css-cascade-architecture',
      trackId: 'frontend',
      moduleGroup: 'CSS',
      order: 3,
      title: 'CSS Architecture, Cascade & Custom Properties',
      durationLabel: '14 min',
      summary:
        'Keep large stylesheets predictable by mastering specificity, cascade layers, stacking contexts, and runtime CSS custom properties.',
      chapters: [
        {
          id: 'fe-03-ch1',
          title: 'Specificity, Cascade Layers & Stacking Contexts',
          durationSec: 420,
          summary:
            'Eliminate !important wars with @layer and debug z-index traps caused by hidden stacking contexts.',
          keyPoints: [
            'Specificity is calculated as (IDs, classes/attributes/pseudo-classes, elements); avoid ID selectors for styling.',
            'CSS @layer defines explicit precedence tiers (reset, base, components, utilities) regardless of selector specificity inside lower layers.',
            'Properties like transform, opacity < 1, filter, and isolation: isolate create new stacking contexts that trap child z-index values.',
          ],
          codeSnippet: {
            language: 'css',
            code: `@layer base, components, utilities;

@layer components {
  .btn {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    padding: 8px 14px;
    border-radius: 8px;
  }
}

@layer utilities {
  .hidden { display: none; }
}`,
          },
          transcript:
            'When a modal dropdown hides behind a sibling card despite having z-index: 9999, you have hit a stacking context boundary. Any ancestor with transform, opacity below 1, or position plus z-index creates an isolated stacking context. Inspecting stacking contexts in DevTools or rendering overlays via portals resolves this cleanly.',
        },
        {
          id: 'fe-03-ch2',
          title: 'Design Tokens with CSS Custom Properties',
          durationSec: 420,
          summary:
            'Build themeable light/dark design systems using inherited custom properties and semantic token layering.',
          keyPoints: [
            'Separate primitive tokens (--slate-900) from semantic tokens (--text-primary, --surface-card).',
            'Custom properties cascade through the DOM at runtime, enabling instant theme switching without re-rendering React trees.',
            'Provide fallback values with var(--token, fallback) for resilient reusable components.',
          ],
          codeSnippet: {
            language: 'css',
            code: `:root {
  --surface-page: #f8fafc;
  --surface-card: #ffffff;
  --text-primary: #0f172a;
  --accent-primary: #2563eb;
}

[data-theme="dark"] {
  --surface-page: #0f172a;
  --surface-card: #1e293b;
  --text-primary: #f8fafc;
}`,
          },
          transcript:
            'Unlike Sass variables that vanish at compile time, CSS custom properties live in the browser DOM. Defining semantic surface, border, and text tokens lets an entire enterprise suite switch density modes or themes by toggling a single attribute on the root element.',
        },
      ],
      keyTakeaways: [
        'Keep selector specificity flat and use @layer to control override order cleanly.',
        'Understand which CSS properties spawn new stacking contexts when debugging z-index issues.',
        'Layer semantic CSS custom properties on top of palette tokens for effortless theming.',
      ],
    },
    {
      id: 'fe-04-js-event-loop-async',
      trackId: 'frontend',
      moduleGroup: 'JavaScript',
      order: 4,
      title: 'JavaScript Event Loop, Closures & Async Patterns',
      durationLabel: '20 min',
      summary:
        'Trace call stacks, lexical closures, microtasks vs macrotasks, and race-condition-free async utilities in the browser runtime.',
      chapters: [
        {
          id: 'fe-04-ch1',
          title: 'Call Stack, Microtask Queue & Render Frame Timing',
          durationSec: 450,
          summary:
            'Predict exact execution order across synchronous code, Promise callbacks, setTimeout, and requestAnimationFrame.',
          keyPoints: [
            'After each macrotask (script, timer, UI event) clears the call stack, the runtime drains the entire microtask queue (Promise.then, queueMicrotask) before painting.',
            'An infinite microtask loop starves browser rendering and user input completely.',
            'Schedule visual animations inside requestAnimationFrame so updates align with the display refresh rate (60Hz/120Hz).',
          ],
          codeSnippet: {
            language: 'javascript',
            code: `console.log('1: sync start');
setTimeout(() => console.log('4: macrotask timer'), 0);
Promise.resolve().then(() => console.log('3: microtask promise'));
console.log('2: sync end');
// Output: 1 -> 2 -> 3 -> 4`,
          },
          transcript:
            'JavaScript executes on a single main thread shared with layout and painting. Because every queued Promise microtask runs before the browser can take its next macrotask or paint frame, batching heavy work and understanding microtask priority is essential for smooth 60fps UIs.',
        },
        {
          id: 'fe-04-ch2',
          title: 'Closures, Debounce, Throttle & AbortController',
          durationSec: 510,
          summary:
            'Use lexical closures to build reusable debounce/throttle helpers and cancel stale network requests cleanly.',
          keyPoints: [
            'A closure retains access to its outer lexical scope even after the outer function has returned.',
            'Debounce waits for a quiet period after the last event (search inputs); throttle caps execution to once per interval (scroll listeners).',
            'Pass an AbortController signal to fetch() so out-of-order responses from earlier keystrokes never overwrite newer UI state.',
          ],
          codeSnippet: {
            language: 'javascript',
            code: `function debounce(fn, delayMs) {
  let timerId;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delayMs);
  };
}

let controller;
async function searchUsers(query) {
  controller?.abort();
  controller = new AbortController();
  const res = await fetch(\`/api/users?q=\${encodeURIComponent(query)}\`, {
    signal: controller.signal,
  });
  return res.json();
}`,
          },
          transcript:
            'Typing "react" quickly can fire five requests where the response for "re" arrives after "react". Debouncing reduces request volume, while AbortController guarantees stale responses are cancelled and cannot corrupt the results list.',
        },
      ],
      keyTakeaways: [
        'Microtasks (Promises) always drain completely before the next macrotask or paint frame.',
        'Use debounce for bursty inputs like search and throttle for continuous streams like scroll or resize.',
        'Always pair async UI fetches with AbortController or request sequence IDs to prevent race conditions.',
      ],
    },
    {
      id: 'fe-05-dom-events-delegation',
      trackId: 'frontend',
      moduleGroup: 'JavaScript',
      order: 5,
      title: 'DOM Manipulation, Events & Delegation',
      durationLabel: '16 min',
      summary:
        'Work efficiently with the DOM tree, capture/bubble event phases, event delegation, and batching updates to avoid layout thrashing.',
      chapters: [
        {
          id: 'fe-05-ch1',
          title: 'Event Capture, Bubbling & Event Delegation',
          durationSec: 450,
          summary:
            'Attach one listener to a stable parent container to handle clicks on hundreds of dynamic child elements cleanly.',
          keyPoints: [
            'DOM events flow down from window to target (capture), fire on target, then bubble back up to window.',
            'Event delegation inspects event.target.closest("[data-action]") on a parent container, saving memory and working automatically for newly added rows.',
            'Use passive: true on touchstart and wheel listeners so the browser can start scrolling immediately without waiting for JS.',
          ],
          codeSnippet: {
            language: 'javascript',
            code: `const tableBody = document.querySelector('#orders-body');
tableBody.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-action]');
  if (!btn || !tableBody.contains(btn)) return;

  const rowId = btn.closest('tr')?.dataset.orderId;
  if (btn.dataset.action === 'archive') {
    archiveOrder(rowId);
  }
});`,
          },
          transcript:
            'Attaching individual click listeners to 500 table rows wastes memory and forces you to rebind listeners every time rows are filtered or sorted. Delegating to the tbody container with closest() handles every current and future row with a single listener.',
        },
        {
          id: 'fe-05-ch2',
          title: 'Avoiding Layout Thrashing & Safe DOM Updates',
          durationSec: 450,
          summary:
            'Prevent forced synchronous layouts and XSS vulnerabilities when mutating the DOM directly.',
          keyPoints: [
            'Interleaving DOM writes (style.width) and layout reads (offsetHeight, getBoundingClientRect) inside a loop triggers repeated synchronous reflows.',
            'Batch all DOM reads first, then perform all DOM writes, or insert groups of nodes via DocumentFragment.',
            'Use textContent instead of innerHTML for untrusted user strings to eliminate DOM-based XSS.',
          ],
          codeSnippet: {
            language: 'javascript',
            code: `// Batch DOM insertions using DocumentFragment
const fragment = document.createDocumentFragment();
for (const item of items) {
  const li = document.createElement('li');
  li.textContent = item.label;
  fragment.appendChild(li);
}
listEl.replaceChildren(fragment);`,
          },
          transcript:
            'Reading offsetHeight right after mutating a class forces the browser to pause JavaScript and recalculate layout immediately. Separate your read phase from your write phase, and never interpolate untrusted user input into innerHTML.',
        },
      ],
      keyTakeaways: [
        'Use event delegation with event.target.closest() for dynamic lists and tables.',
        'Separate DOM layout reads from writes to prevent forced synchronous reflows.',
        'Prefer textContent and DOM element creation over innerHTML to prevent XSS.',
      ],
    },
    {
      id: 'fe-06-react-hooks-state',
      trackId: 'frontend',
      moduleGroup: 'React',
      order: 6,
      title: 'React Component Lifecycle, Hooks & State Design',
      durationLabel: '20 min',
      summary:
        'Model clean minimal state, avoid stale closures and unnecessary effects, and synchronize cleanly with external subscriptions.',
      chapters: [
        {
          id: 'fe-06-ch1',
          title: 'Deriving State vs Storing Redundant State',
          durationSec: 480,
          summary:
            'Keep components bug-free by computing derived values during render instead of syncing duplicate state in useEffect.',
          keyPoints: [
            'If a value can be computed from existing props or state (like filteredItems or totalPrice), compute it during render.',
            'Use stable, unique keys (never array indexes for reorderable lists) so React reconciles component instances accurately.',
            'Use functional state updates setCount(c => c + 1) when new state depends on previous state.',
          ],
          codeSnippet: {
            language: 'tsx',
            code: `function TaskSummary({ tasks, query }: { tasks: Task[]; query: string }) {
  // Derived directly during render: no extra state or useEffect needed
  const visibleTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(query.trim().toLowerCase())
  );
  const completedCount = visibleTasks.filter((t) => t.done).length;

  return <p>{completedCount} of {visibleTasks.length} completed</p>;
}`,
          },
          transcript:
            'The fastest way to introduce cascading double-renders and out-of-sync UI bugs is mirroring props into useState and trying to patch them with useEffect. Treat useState as your minimal single source of truth and derive everything else directly in the render body.',
        },
        {
          id: 'fe-06-ch2',
          title: 'useEffect Cleanup, Refs & Custom Hooks',
          durationSec: 540,
          summary:
            'Reserve useEffect for synchronizing with external systems (network, timers, DOM listeners) and always return a cleanup function.',
          keyPoints: [
            'Every effect that sets up a subscription, timer, or fetch must clean up on unmount or dependency change.',
            'Store mutable instance values that should not trigger re-renders (like timer IDs or DOM nodes) in useRef.',
            'Extract cohesive stateful logic into custom hooks (useDebounce, useMediaQuery) to keep UI components focused on presentation.',
          ],
          codeSnippet: {
            language: 'tsx',
            code: `function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}`,
          },
          transcript:
            'Think of useEffect not as a lifecycle callback, but as a synchronization mechanism with the outside world. React Strict Mode intentionally mounts, cleans up, and remounts effects in development to expose missing cleanups before they leak memory in production.',
        },
      ],
      keyTakeaways: [
        'Compute derived data during render instead of storing synchronized copies in state.',
        'Always include cleanup functions in useEffect for timers, subscriptions, and AbortControllers.',
        'Use custom hooks to encapsulate reusable side effects and state machines cleanly.',
      ],
    },
    {
      id: 'fe-07-react-performance-patterns',
      trackId: 'frontend',
      moduleGroup: 'React',
      order: 7,
      title: 'React Performance, Memoization & Rendering Patterns',
      durationLabel: '18 min',
      summary:
        'Profile render bottlenecks accurately, colocate state, virtualize large lists, and apply memoization and transitions where they actually pay off.',
      chapters: [
        {
          id: 'fe-07-ch1',
          title: 'State Colocation, Composition & Targeted Memoization',
          durationSec: 480,
          summary:
            'Fix slow re-renders structurally first before reaching for React.memo, useMemo, and useCallback.',
          keyPoints: [
            'Moving frequently changing state (like hover or search input) down into a leaf component prevents parent trees from re-rendering.',
            'Passing expensive subtrees via children props keeps them untouched when a wrapper updates its own state.',
            'Use React.memo + useCallback only when profiling confirms an expensive child receives stable props.',
          ],
          codeSnippet: {
            language: 'tsx',
            code: `// Composition pattern: ExpensiveChart does not re-render when panel toggles
function CollapsiblePanel({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section>
      <button onClick={() => setOpen((v) => !v)}>Toggle</button>
      {open && children}
    </section>
  );
}`,
          },
          transcript:
            'Sprinkling useMemo and useCallback everywhere adds memory and readability overhead without helping if inline objects still break shallow equality. First push state down to where it is needed and lift static content via children. Then profile with React DevTools and memoize only genuine hot spots.',
        },
        {
          id: 'fe-07-ch2',
          title: 'List Virtualization, Code Splitting & Concurrent Transitions',
          durationSec: 480,
          summary:
            'Keep input latency snappy even when rendering 10,000 rows or heavy analytics dashboards.',
          keyPoints: [
            'Windowing/virtualization renders only the ~20 visible rows in the viewport plus small overscan buffers.',
            'Use React.lazy and Suspense to split heavy routes and chart libraries out of the initial JS bundle.',
            'Wrap non-urgent filter updates in startTransition so typing stays responsive while large result lists re-render.',
          ],
          codeSnippet: {
            language: 'tsx',
            code: `const [query, setQuery] = useState('');
const [filterText, setFilterText] = useState('');
const [isPending, startTransition] = useTransition();

function handleInput(next: string) {
  setQuery(next); // Urgent: update text input immediately
  startTransition(() => setFilterText(next)); // Non-urgent list filter
}`,
          },
          transcript:
            'Even the fastest JavaScript runs slowly if you mount 10,000 DOM nodes at once. Virtualize long tables, lazy-load secondary views, and separate urgent input state from deferred transition state so keystrokes never drop frames.',
        },
      ],
      keyTakeaways: [
        'Colocate fast-changing state and use children composition before adding manual memoization.',
        'Virtualize lists exceeding a few hundred complex rows to keep DOM size bounded.',
        'Use React.lazy for bundle splitting and useTransition to keep typing responsive during heavy updates.',
      ],
    },
    {
      id: 'fe-08-browser-rendering-vitals-security',
      trackId: 'frontend',
      moduleGroup: 'Web Fundamentals',
      order: 8,
      title: 'Browser Rendering Pipeline, Core Web Vitals & Security',
      durationLabel: '19 min',
      summary:
        'Optimize the Critical Rendering Path, hit Core Web Vitals targets (LCP, INP, CLS), and harden web apps against XSS and CSRF.',
      chapters: [
        {
          id: 'fe-08-ch1',
          title: 'Critical Rendering Path & Compositor-Only Animations',
          durationSec: 480,
          summary:
            'Trace how HTML and CSS become pixels: DOM, CSSOM, Render Tree, Layout, Paint, and GPU Compositing.',
          keyPoints: [
            'CSS is render-blocking by default; keep critical CSS lean and defer non-critical scripts with defer or async.',
            'Animating layout properties (top, left, width) forces Layout + Paint every frame; animating transform and opacity runs on the GPU compositor.',
            'Reserve explicit width/height or aspect-ratio on images and embeds to prevent Cumulative Layout Shift (CLS).',
          ],
          codeSnippet: {
            language: 'css',
            code: `/* Smooth 60fps drawer transition using compositor-only transform */
.drawer {
  transform: translateX(100%);
  transition: transform 220ms cubic-bezier(0.2, 0, 0, 1);
  will-change: transform;
}
.drawer.is-open {
  transform: translateX(0);
}`,
          },
          transcript:
            'Understanding the browser pixel pipeline turns performance tuning from guesswork into engineering. When you animate left or height, the browser must recompute geometry for the page every 16 milliseconds. Switching to transform and opacity bypasses layout and paint entirely, keeping animations silky even on mobile CPUs.',
        },
        {
          id: 'fe-08-ch2',
          title: 'Core Web Vitals (LCP, INP, CLS) & Frontend Security',
          durationSec: 540,
          summary:
            'Measure real user experience with LCP, INP, and CLS, and enforce defense-in-depth with CSP, HttpOnly cookies, and CORS.',
          keyPoints: [
            'LCP (<= 2.5s) measures hero loading speed; INP (<= 200ms) measures interaction responsiveness; CLS (<= 0.1) measures visual stability.',
            'Store session tokens in HttpOnly, Secure, SameSite=Lax cookies rather than localStorage to protect against XSS token theft.',
            'Deploy a strict Content-Security-Policy (CSP) header to restrict script origins and neutralize injected inline scripts.',
          ],
          codeSnippet: {
            language: 'http',
            code: `Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m'; object-src 'none'; base-uri 'self';
Set-Cookie: session_id=abc123; HttpOnly; Secure; SameSite=Lax; Path=/`,
          },
          transcript:
            'Security and performance both depend on disciplined defaults. Preload your hero image with fetchpriority="high" for fast LCP, break up long JS tasks for crisp INP, and lock down cookies with HttpOnly plus a strict CSP header so a single third-party script bug cannot exfiltrate user sessions.',
        },
      ],
      keyTakeaways: [
        'Animate transform and opacity instead of layout-triggering properties like width or top.',
        'Target LCP <= 2.5s, INP <= 200ms, and CLS <= 0.1 using explicit media dimensions and deferred scripts.',
        'Protect sessions with HttpOnly + Secure + SameSite cookies and a strict Content-Security-Policy.',
      ],
    },
  ],
  designQuestions: [],
  frontendChallenges: [
    {
      id: 'fe-ch-01-enterprise-navbar',
      title: 'Responsive Enterprise Navbar',
      category: 'CSS',
      difficulty: 'Easy',
      prompt:
        'Build a clean, light-themed enterprise navigation bar with a brand mark, primary links with active state, a right-aligned action group, and a responsive mobile drawer toggle.',
      requirements: [
        'Render a semantic <header> and <nav> with horizontal desktop alignment using Flexbox.',
        'Include an active navigation indicator and hover transitions on links.',
        'Collapse navigation links into a toggleable mobile menu below 720px with proper aria-expanded updates.',
        'Ensure keyboard focus styles are clearly visible on every interactive element.',
      ],
      starterHtml: `<header class="navbar">
  <div class="navbar-inner">
    <a href="#" class="brand">AlgoForge Cloud</a>
    <button id="menu-toggle" class="menu-toggle" aria-expanded="false" aria-controls="nav-links">
      Menu
    </button>
    <nav id="nav-links" class="nav-links" aria-label="Primary">
      <a href="#overview" class="nav-link is-active">Overview</a>
      <a href="#deployments" class="nav-link">Deployments</a>
      <a href="#metrics" class="nav-link">Metrics</a>
      <a href="#billing" class="nav-link">Billing</a>
    </nav>
    <div class="nav-actions">
      <button class="btn-secondary">Docs</button>
      <button class="btn-primary">New Project</button>
    </div>
  </div>
</header>`,
      starterCss: `body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
}

/* Style .navbar, .navbar-inner, .nav-links, and responsive breakpoint below */`,
      starterJs: `// Toggle the mobile menu and keep aria-expanded in sync
const toggleBtn = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');`,
      solutionHtml: `<header class="navbar">
  <div class="navbar-inner">
    <a href="#" class="brand">
      <span class="brand-dot" aria-hidden="true"></span>
      AlgoForge Cloud
    </a>
    <button id="menu-toggle" class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav-links">
      Menu
    </button>
    <nav id="nav-links" class="nav-links" aria-label="Primary">
      <a href="#overview" class="nav-link is-active" aria-current="page">Overview</a>
      <a href="#deployments" class="nav-link">Deployments</a>
      <a href="#metrics" class="nav-link">Metrics</a>
      <a href="#billing" class="nav-link">Billing</a>
    </nav>
    <div class="nav-actions">
      <button type="button" class="btn-secondary">Docs</button>
      <button type="button" class="btn-primary">New Project</button>
    </div>
  </div>
</header>`,
      solutionCss: `* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: Inter, system-ui, -apple-system, sans-serif;
  background: #f8fafc;
  color: #0f172a;
}

.navbar {
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  position: sticky;
  top: 0;
  z-index: 20;
}

.navbar-inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 20px;
  min-height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 16px;
  color: #0f172a;
  text-decoration: none;
}

.brand-dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  background: #2563eb;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 6px;
}

.nav-link {
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #475569;
  text-decoration: none;
  transition: background 150ms ease, color 150ms ease;
}

.nav-link:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.nav-link.is-active {
  background: #eff6ff;
  color: #1d4ed8;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-secondary,
.btn-primary,
.menu-toggle {
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  padding: 8px 14px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 150ms ease, border-color 150ms ease;
}

.btn-secondary,
.menu-toggle {
  background: #ffffff;
  color: #334155;
  border: 1px solid #cbd5e1;
}

.btn-secondary:hover,
.menu-toggle:hover {
  background: #f8fafc;
}

.btn-primary {
  background: #2563eb;
  color: #ffffff;
  border: 1px solid #2563eb;
}

.btn-primary:hover {
  background: #1d4ed8;
}

.menu-toggle {
  display: none;
}

a:focus-visible,
button:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}

@media (max-width: 720px) {
  .menu-toggle {
    display: inline-flex;
  }
  .nav-links {
    display: none;
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    padding: 8px 0 12px;
    border-top: 1px solid #f1f5f9;
  }
  .nav-links.is-open {
    display: flex;
  }
  .nav-actions {
    width: 100%;
    padding-bottom: 12px;
  }
}`,
      solutionJs: `const toggleBtn = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');

if (toggleBtn && navLinks) {
  toggleBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.addEventListener('click', (event) => {
    const link = event.target.closest('.nav-link');
    if (!link) return;
    navLinks.querySelectorAll('.nav-link').forEach((el) => {
      el.classList.remove('is-active');
      el.removeAttribute('aria-current');
    });
    link.classList.add('is-active');
    link.setAttribute('aria-current', 'page');
  });
}`,
      walkthroughChapters: [
        {
          id: 'fe-ch-01-w1',
          title: 'Desktop Flex Layout & Visual Hierarchy',
          durationSec: 210,
          summary: 'Balance brand, navigation links, and CTA buttons inside a constrained enterprise header.',
          keyPoints: [
            'Using flex-wrap: wrap lets the mobile menu drop cleanly onto its own full-width row below 720px.',
            'Subtle tinting (#eff6ff with #1d4ed8 text) communicates active route state without heavy borders.',
          ],
          transcript:
            'An enterprise navbar should feel calm and scannable. Keep the header height consistent at 64px, separate primary routes from secondary buttons with clear spacing, and always apply :focus-visible outlines for keyboard accessibility.',
        },
        {
          id: 'fe-ch-01-w2',
          title: 'Accessible Mobile Toggle & Delegated Active State',
          durationSec: 180,
          summary: 'Synchronize visual menu expansion with aria-expanded and aria-current attributes.',
          keyPoints: [
            'aria-controls and aria-expanded tell screen readers whether the navigation drawer is currently open.',
            'Event delegation on the nav container updates the active link cleanly with one listener.',
          ],
          transcript:
            'Whenever a toggle button reveals or hides a region, update aria-expanded right alongside the CSS class so assistive technology stays accurately informed.',
        },
      ],
    },
    {
      id: 'fe-ch-02-toast-notifications',
      title: 'Interactive Toast Notification Center',
      category: 'DOM Manipulation',
      difficulty: 'Medium',
      prompt:
        'Implement a stackable toast notification system supporting Success, Warning, and Error variants with auto-dismissal, hover-to-pause timers, manual close buttons, and aria-live announcements.',
      requirements: [
        'Trigger toast alerts of different severities (success, warning, error) from action buttons.',
        'Auto-dismiss each toast after 4 seconds, pausing the timer while the pointer hovers over the toast.',
        'Allow immediate manual dismissal via a close button.',
        'Render toasts inside a fixed-position region with aria-live="polite".',
      ],
      starterHtml: `<main class="page">
  <h1>Deployment Controls</h1>
  <div class="controls">
    <button data-variant="success">Deploy Succeeded</button>
    <button data-variant="warning">High Latency Warning</button>
    <button data-variant="error">Build Failed</button>
  </div>
  <div id="toast-region" class="toast-region" aria-live="polite" aria-atomic="false"></div>
</main>`,
      starterCss: `body {
  font-family: Inter, system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
  padding: 24px;
}

.toast-region {
  position: fixed;
  top: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 320px;
}`,
      starterJs: `// Implement showToast({ variant, title, message }) with auto-dismiss and hover pause
const toastRegion = document.getElementById('toast-region');`,
      solutionHtml: `<main class="page">
  <div class="card">
    <h1>Deployment Controls</h1>
    <p class="subtitle">Trigger stackable enterprise alerts with hover-to-pause auto dismissal.</p>
    <div class="controls">
      <button type="button" class="btn btn-success" data-variant="success">Deploy Succeeded</button>
      <button type="button" class="btn btn-warning" data-variant="warning">Latency Warning</button>
      <button type="button" class="btn btn-error" data-variant="error">Build Failed</button>
    </div>
  </div>
  <div id="toast-region" class="toast-region" aria-live="polite" aria-atomic="false"></div>
</main>`,
      solutionCss: `* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
  padding: 28px;
}

.card {
  max-width: 560px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 20px;
}

h1 {
  margin: 0 0 6px;
  font-size: 18px;
}

.subtitle {
  margin: 0 0 16px;
  font-size: 14px;
  color: #64748b;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.btn {
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  padding: 8px 14px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #0f172a;
  cursor: pointer;
}

.btn:hover { background: #f1f5f9; }
.btn-success { border-color: #86efac; color: #166534; }
.btn-warning { border-color: #fcd34d; color: #92400e; }
.btn-error { border-color: #fca5a5; color: #991b1b; }

.toast-region {
  position: fixed;
  top: 20px;
  right: 20px;
  width: 340px;
  max-width: calc(100vw - 32px);
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 50;
}

.toast {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-left-width: 4px;
  border-radius: 8px;
  padding: 12px 14px;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
  animation: toast-in 180ms ease-out;
}

.toast[data-variant="success"] { border-left-color: #16a34a; }
.toast[data-variant="warning"] { border-left-color: #d97706; }
.toast[data-variant="error"] { border-left-color: #dc2626; }

.toast-title {
  margin: 0 0 2px;
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
}

.toast-msg {
  margin: 0;
  font-size: 12px;
  color: #475569;
}

.toast-close {
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 4px;
}

.toast-close:hover {
  background: #f1f5f9;
  color: #0f172a;
}

@keyframes toast-in {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}`,
      solutionJs: `const toastRegion = document.getElementById('toast-region');

const PRESETS = {
  success: {
    title: 'Production Release Live',
    message: 'v2.14.0 rolled out cleanly across 3 regions.',
  },
  warning: {
    title: 'Elevated p99 Latency',
    message: 'API gateway p99 reached 310ms in us-east-1.',
  },
  error: {
    title: 'Pipeline Build Failed',
    message: 'Integration test suite exited with code 1.',
  },
};

function showToast(variant, durationMs = 4000) {
  const preset = PRESETS[variant] || PRESETS.success;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.dataset.variant = variant;
  toast.setAttribute('role', variant === 'error' ? 'alert' : 'status');

  const body = document.createElement('div');
  const titleEl = document.createElement('p');
  titleEl.className = 'toast-title';
  titleEl.textContent = preset.title;
  const msgEl = document.createElement('p');
  msgEl.className = 'toast-msg';
  msgEl.textContent = preset.message;
  body.append(titleEl, msgEl);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'toast-close';
  closeBtn.setAttribute('aria-label', 'Dismiss notification');
  closeBtn.textContent = 'x';

  toast.append(body, closeBtn);
  toastRegion.prepend(toast);

  let remaining = durationMs;
  let startedAt = Date.now();
  let timerId = setTimeout(dismiss, remaining);

  function dismiss() {
    clearTimeout(timerId);
    toast.remove();
  }

  toast.addEventListener('mouseenter', () => {
    clearTimeout(timerId);
    remaining -= Date.now() - startedAt;
  });

  toast.addEventListener('mouseleave', () => {
    startedAt = Date.now();
    timerId = setTimeout(dismiss, Math.max(remaining, 300));
  });

  closeBtn.addEventListener('click', dismiss);
}

document.querySelectorAll('button[data-variant]').forEach((btn) => {
  btn.addEventListener('click', () => showToast(btn.dataset.variant));
});`,
      walkthroughChapters: [
        {
          id: 'fe-ch-02-w1',
          title: 'Safe DOM Construction & Live Region Semantics',
          durationSec: 210,
          summary: 'Build toast nodes with textContent and pair polite vs alert roles by severity.',
          keyPoints: [
            'Using document.createElement and textContent avoids XSS when displaying dynamic server messages.',
            'Errors use role="alert" while routine status updates use role="status" inside an aria-live container.',
          ],
          transcript:
            'Always construct toast notifications using DOM APIs rather than concatenating HTML strings. Prepending each toast keeps the newest alert at the top of the stack.',
        },
        {
          id: 'fe-ch-02-w2',
          title: 'Pausable Countdown Timer Math',
          durationSec: 180,
          summary: 'Track remaining milliseconds accurately across hover pause and resume cycles.',
          keyPoints: [
            'Subtract elapsed time (Date.now() - startedAt) on mouseenter and restart setTimeout with the remaining time on mouseleave.',
            'Clamp the resumed delay to a minimum floor (300ms) so the toast does not vanish instantly when the cursor moves away.',
          ],
          transcript:
            'Tracking remaining duration in a closure lets each toast manage its own independent lifecycle cleanly without any global timer arrays.',
        },
      ],
    },
    {
      id: 'fe-ch-03-debounced-typeahead',
      title: 'Debounced Typeahead Search',
      category: 'JavaScript',
      difficulty: 'Medium',
      prompt:
        'Create an enterprise service directory typeahead search with 250ms input debouncing, highlighted match text, keyboard ArrowUp/ArrowDown/Enter selection, and Escape dismissal.',
      requirements: [
        'Debounce search filtering by 250ms while displaying a subtle searching indicator.',
        'Support ArrowDown, ArrowUp, Enter, and Escape keyboard navigation over results.',
        'Expose combobox/listbox ARIA attributes (aria-expanded, aria-activedescendant).',
        'Show a clear empty state when no services match the query.',
      ],
      starterHtml: `<div class="search-shell">
  <label for="service-search">Find Microservice</label>
  <input id="service-search" type="text" placeholder="Search services..." autocomplete="off" />
  <ul id="results-list" class="results-list" role="listbox"></ul>
  <p id="selected-output"></p>
</div>`,
      starterCss: `body {
  font-family: Inter, system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
  padding: 28px;
}
.search-shell { max-width: 420px; }`,
      starterJs: `const SERVICES = [
  'auth-gateway', 'billing-ledger', 'checkout-api', 'feed-ranker',
  'media-transcoder', 'notification-hub', 'order-matcher', 'search-indexer'
];
// Implement debounced search + keyboard navigation`,
      solutionHtml: `<div class="search-shell">
  <label for="service-search" class="search-label">Find Microservice</label>
  <div class="input-wrap">
    <input
      id="service-search"
      class="search-input"
      type="text"
      role="combobox"
      aria-expanded="false"
      aria-controls="results-list"
      aria-autocomplete="list"
      placeholder="Type e.g. billing, feed, auth..."
      autocomplete="off"
    />
    <span id="status-badge" class="status-badge"></span>
  </div>
  <ul id="results-list" class="results-list" role="listbox" hidden></ul>
  <p id="selected-output" class="selected-output">No service selected yet.</p>
</div>`,
      solutionCss: `* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
  padding: 28px;
}

.search-shell {
  max-width: 440px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 20px;
}

.search-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #334155;
}

.input-wrap {
  position: relative;
}

.search-input {
  width: 100%;
  padding: 10px 80px 10px 12px;
  font: inherit;
  font-size: 14px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  color: #0f172a;
  background: #ffffff;
}

.search-input:focus {
  outline: 2px solid #2563eb;
  outline-offset: 1px;
  border-color: #2563eb;
}

.status-badge {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 11px;
  color: #64748b;
}

.results-list {
  list-style: none;
  margin: 8px 0 0;
  padding: 4px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
}

.result-item {
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
}

.result-item:hover,
.result-item.is-highlighted {
  background: #eff6ff;
  color: #1d4ed8;
}

.result-empty {
  padding: 10px;
  font-size: 13px;
  color: #64748b;
}

.selected-output {
  margin: 14px 0 0;
  font-size: 13px;
  color: #475569;
}`,
      solutionJs: `const SERVICES = [
  { name: 'auth-gateway', tier: 'Tier 0' },
  { name: 'billing-ledger', tier: 'Tier 0' },
  { name: 'checkout-api', tier: 'Tier 1' },
  { name: 'feed-ranker', tier: 'Tier 1' },
  { name: 'media-transcoder', tier: 'Tier 2' },
  { name: 'notification-hub', tier: 'Tier 1' },
  { name: 'order-matcher', tier: 'Tier 0' },
  { name: 'search-indexer', tier: 'Tier 2' },
];

const input = document.getElementById('service-search');
const list = document.getElementById('results-list');
const statusBadge = document.getElementById('status-badge');
const output = document.getElementById('selected-output');

let matches = [];
let activeIndex = -1;
let timerId;

function renderResults(query) {
  list.innerHTML = '';
  if (!query) {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    return;
  }

  matches = SERVICES.filter((s) => s.name.includes(query.toLowerCase()));
  activeIndex = matches.length ? 0 : -1;
  list.hidden = false;
  input.setAttribute('aria-expanded', 'true');

  if (matches.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'result-empty';
    empty.textContent = \`No services matching "\${query}"\`;
    list.appendChild(empty);
    return;
  }

  matches.forEach((svc, idx) => {
    const li = document.createElement('li');
    li.id = \`opt-\${idx}\`;
    li.role = 'option';
    li.className = 'result-item' + (idx === activeIndex ? ' is-highlighted' : '');
    const nameSpan = document.createElement('span');
    nameSpan.textContent = svc.name;
    const tierSpan = document.createElement('span');
    tierSpan.textContent = svc.tier;
    li.append(nameSpan, tierSpan);
    li.addEventListener('mousedown', (e) => {
      e.preventDefault();
      selectService(svc);
    });
    list.appendChild(li);
  });

  syncHighlight();
}

function syncHighlight() {
  const items = list.querySelectorAll('.result-item');
  items.forEach((el, idx) => {
    el.classList.toggle('is-highlighted', idx === activeIndex);
  });
  if (activeIndex >= 0 && items[activeIndex]) {
    input.setAttribute('aria-activedescendant', items[activeIndex].id);
  }
}

function selectService(svc) {
  input.value = svc.name;
  output.textContent = \`Selected: \${svc.name} (\${svc.tier})\`;
  list.hidden = true;
  input.setAttribute('aria-expanded', 'false');
}

input.addEventListener('input', () => {
  const q = input.value.trim();
  clearTimeout(timerId);
  if (!q) {
    statusBadge.textContent = '';
    renderResults('');
    return;
  }
  statusBadge.textContent = 'Filtering...';
  timerId = setTimeout(() => {
    statusBadge.textContent = '';
    renderResults(q);
  }, 250);
});

input.addEventListener('keydown', (e) => {
  if (list.hidden || matches.length === 0) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    activeIndex = (activeIndex + 1) % matches.length;
    syncHighlight();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    activeIndex = (activeIndex - 1 + matches.length) % matches.length;
    syncHighlight();
  } else if (e.key === 'Enter' && activeIndex >= 0) {
    e.preventDefault();
    selectService(matches[activeIndex]);
  } else if (e.key === 'Escape') {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
  }
});`,
      walkthroughChapters: [
        {
          id: 'fe-ch-03-w1',
          title: 'Debouncing Input Without Losing Responsiveness',
          durationSec: 210,
          summary: 'Delay filtering by 250ms while clearing immediately when the input is emptied.',
          keyPoints: [
            'Clearing the previous timeout on every keystroke prevents redundant filter passes or API calls.',
            'Showing a compact Filtering... badge gives immediate visual feedback during the debounce window.',
          ],
          transcript:
            'Debouncing keeps high-frequency typing smooth, and handling empty strings immediately without waiting 250ms makes clearing the box feel instantaneous.',
        },
        {
          id: 'fe-ch-03-w2',
          title: 'Accessible Combobox Keyboard Navigation',
          durationSec: 210,
          summary: 'Wire ArrowDown, ArrowUp, Enter, Escape, and aria-activedescendant for keyboard power users.',
          keyPoints: [
            'Keep DOM focus inside the input while moving virtual selection via aria-activedescendant.',
            'Use mousedown with preventDefault on option clicks so clicking an option selects it before input blur fires.',
          ],
          transcript:
            'Keeping real focus in the text box while moving aria-activedescendant lets users seamlessly alternate between arrow keys and typing extra characters.',
        },
      ],
    },
    {
      id: 'fe-ch-04-accessible-tabs',
      title: 'Accessible Tabs Component',
      category: 'HTML',
      difficulty: 'Easy',
      prompt:
        'Build a WAI-ARIA compliant Tabs widget for an enterprise service overview with roving tabindex, Left/Right/Home/End arrow navigation, and crisp active tab styling.',
      requirements: [
        'Use proper role="tablist", role="tab", and role="tabpanel" linked via aria-controls and aria-labelledby.',
        'Set tabindex="0" only on the active tab and tabindex="-1" on inactive tabs.',
        'Support ArrowLeft, ArrowRight, Home, and End keyboard navigation across tabs.',
        'Show only the active panel using the hidden attribute.',
      ],
      starterHtml: `<section class="tabs-card">
  <div class="tablist" role="tablist" aria-label="Service Sections">
    <button role="tab" id="tab-overview" aria-controls="panel-overview" aria-selected="true">Overview</button>
    <button role="tab" id="tab-logs" aria-controls="panel-logs" aria-selected="false">Logs</button>
    <button role="tab" id="tab-alerts" aria-controls="panel-alerts" aria-selected="false">Alerts</button>
  </div>
  <div role="tabpanel" id="panel-overview" aria-labelledby="tab-overview">Service health: 99.98% uptime.</div>
  <div role="tabpanel" id="panel-logs" aria-labelledby="tab-logs" hidden>Recent structured logs stream here.</div>
  <div role="tabpanel" id="panel-alerts" aria-labelledby="tab-alerts" hidden>0 active PagerDuty incidents.</div>
</section>`,
      starterCss: `body {
  font-family: Inter, system-ui, sans-serif;
  background: #f8fafc;
  padding: 28px;
}`,
      starterJs: `// Implement click and ArrowLeft/ArrowRight/Home/End tab switching`,
      solutionHtml: `<section class="tabs-card">
  <div class="tablist" role="tablist" aria-label="Service Details">
    <button class="tab-btn" role="tab" id="tab-overview" aria-controls="panel-overview" aria-selected="true" tabindex="0">Overview</button>
    <button class="tab-btn" role="tab" id="tab-logs" aria-controls="panel-logs" aria-selected="false" tabindex="-1">Logs</button>
    <button class="tab-btn" role="tab" id="tab-alerts" aria-controls="panel-alerts" aria-selected="false" tabindex="-1">Alerts</button>
  </div>
  <div class="tab-panel" role="tabpanel" id="panel-overview" aria-labelledby="tab-overview" tabindex="0">
    <h2>Service Overview</h2>
    <p>p99 latency: 34ms | Throughput: 12,400 RPS | Availability: 99.98%.</p>
  </div>
  <div class="tab-panel" role="tabpanel" id="panel-logs" aria-labelledby="tab-logs" tabindex="0" hidden>
    <h2>Recent Logs</h2>
    <p>[INFO] Deployed revision sha-9f31c2 across us-east-1 (12/12 pods healthy).</p>
  </div>
  <div class="tab-panel" role="tabpanel" id="panel-alerts" aria-labelledby="tab-alerts" tabindex="0" hidden>
    <h2>Active Alerts</h2>
    <p>All SLO error budgets are within healthy thresholds. 0 firing alerts.</p>
  </div>
</section>`,
      solutionCss: `* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
  padding: 28px;
}

.tabs-card {
  max-width: 560px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
}

.tablist {
  display: flex;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
  padding: 0 12px;
  gap: 4px;
}

.tab-btn {
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 12px 14px;
  cursor: pointer;
}

.tab-btn:hover {
  color: #0f172a;
}

.tab-btn[aria-selected="true"] {
  color: #2563eb;
  border-bottom-color: #2563eb;
}

.tab-btn:focus-visible,
.tab-panel:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: -2px;
}

.tab-panel {
  padding: 20px;
}

.tab-panel h2 {
  margin: 0 0 8px;
  font-size: 16px;
}

.tab-panel p {
  margin: 0;
  font-size: 14px;
  color: #475569;
  line-height: 1.5;
}`,
      solutionJs: `const tablist = document.querySelector('[role="tablist"]');
const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));

function activateTab(nextTab, moveFocus = false) {
  tabs.forEach((tab) => {
    const isActive = tab === nextTab;
    tab.setAttribute('aria-selected', String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    if (panel) panel.hidden = !isActive;
  });
  if (moveFocus) nextTab.focus();
}

tablist.addEventListener('click', (e) => {
  const clicked = e.target.closest('[role="tab"]');
  if (clicked) activateTab(clicked);
});

tablist.addEventListener('keydown', (e) => {
  const currentIdx = tabs.indexOf(document.activeElement);
  if (currentIdx === -1) return;

  let nextIdx = currentIdx;
  if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % tabs.length;
  else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
  else if (e.key === 'Home') nextIdx = 0;
  else if (e.key === 'End') nextIdx = tabs.length - 1;
  else return;

  e.preventDefault();
  activateTab(tabs[nextIdx], true);
});`,
      walkthroughChapters: [
        {
          id: 'fe-ch-04-w1',
          title: 'ARIA Roles & Roving Tabindex',
          durationSec: 180,
          summary: 'Link tabs to panels programmatically and keep Tab navigation concise.',
          keyPoints: [
            'Roving tabindex makes the entire tablist a single Tab stop, while Left/Right arrows move between tabs.',
            'Using the native hidden attribute removes inactive panels from both layout and the accessibility tree.',
          ],
          transcript:
            'Following the WAI-ARIA Authoring Practices for Tabs ensures keyboard users do not have to press Tab ten times to get past a tab bar into the content panel.',
        },
        {
          id: 'fe-ch-04-w2',
          title: 'Styling Active State from ARIA Attributes',
          durationSec: 150,
          summary: 'Drive CSS active borders directly off [aria-selected="true"] so visual and accessible state never drift.',
          keyPoints: [
            'Attribute selectors like .tab-btn[aria-selected="true"] make accessibility state the single source of truth.',
          ],
          transcript:
            'Styling directly from aria-selected removes duplicate .is-active classes and guarantees your visual indicator always matches what screen readers announce.',
        },
      ],
    },
    {
      id: 'fe-ch-05-kanban-board',
      title: 'Interactive Kanban Board',
      category: 'DOM Manipulation',
      difficulty: 'Hard',
      prompt:
        'Build a 3-column engineering Kanban board (Backlog, In Progress, Done) supporting adding new tasks, moving tasks across columns via both drag-and-drop and accessible move buttons, and live column counts.',
      requirements: [
        'Render three columns (Backlog, In Progress, Done) with live task count badges.',
        'Allow users to add a new task to Backlog via an inline form.',
        'Support HTML5 Drag and Drop between columns with drop-zone highlight feedback.',
        'Provide keyboard-accessible Move Left / Move Right buttons on every task card.',
      ],
      starterHtml: `<div class="board-app">
  <form id="add-task-form" class="add-form">
    <input id="task-input" type="text" placeholder="Add engineering task..." required />
    <button type="submit">Add Task</button>
  </form>
  <div id="board" class="board"></div>
</div>`,
      starterCss: `body {
  font-family: Inter, system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
  padding: 20px;
}
.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}`,
      starterJs: `// Maintain board state, render 3 columns, and wire drag-and-drop + move buttons`,
      solutionHtml: `<div class="board-app">
  <header class="board-header">
    <h1>Sprint Board</h1>
    <form id="add-task-form" class="add-form">
      <input id="task-input" class="task-input" type="text" placeholder="Add new engineering task..." required />
      <button type="submit" class="btn-add">Add Task</button>
    </form>
  </header>
  <div id="board" class="board"></div>
</div>`,
      solutionCss: `* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
  padding: 20px;
}

.board-app {
  max-width: 960px;
  margin: 0 auto;
}

.board-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.board-header h1 {
  margin: 0;
  font-size: 18px;
}

.add-form {
  display: flex;
  gap: 8px;
}

.task-input {
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font: inherit;
  font-size: 13px;
  width: 240px;
  background: #ffffff;
}

.btn-add {
  padding: 8px 14px;
  border: none;
  border-radius: 6px;
  background: #2563eb;
  color: #ffffff;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.board {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.column {
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 12px;
  min-height: 260px;
  transition: border-color 150ms ease, background 150ms ease;
}

.column.is-dragover {
  border-color: #2563eb;
  background: #eff6ff;
}

.col-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.col-title {
  font-size: 13px;
  font-weight: 700;
  color: #334155;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.col-count {
  font-size: 12px;
  font-weight: 600;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  padding: 1px 8px;
  color: #475569;
}

.card-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.task-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 10px 12px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  cursor: grab;
}

.task-title {
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 500;
  color: #0f172a;
}

.task-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}

.move-btn {
  font: inherit;
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 5px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #334155;
  cursor: pointer;
}

.move-btn:hover {
  background: #e2e8f0;
}`,
      solutionJs: `const COLUMNS = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'progress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
];

let tasks = [
  { id: 't1', title: 'Add Redis Lua token bucket script', status: 'backlog' },
  { id: 't2', title: 'Audit WCAG focus rings on modals', status: 'progress' },
  { id: 't3', title: 'Enable Brotli compression at edge', status: 'done' },
];

const boardEl = document.getElementById('board');
const formEl = document.getElementById('add-task-form');
const inputEl = document.getElementById('task-input');

function moveTask(taskId, targetStatus) {
  tasks = tasks.map((t) => (t.id === taskId ? { ...t, status: targetStatus } : t));
  render();
}

function render() {
  boardEl.innerHTML = '';
  COLUMNS.forEach((col, colIdx) => {
    const colTasks = tasks.filter((t) => t.status === col.id);
    const colEl = document.createElement('section');
    colEl.className = 'column';
    colEl.dataset.status = col.id;

    colEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      colEl.classList.add('is-dragover');
    });
    colEl.addEventListener('dragleave', () => colEl.classList.remove('is-dragover'));
    colEl.addEventListener('drop', (e) => {
      e.preventDefault();
      colEl.classList.remove('is-dragover');
      const taskId = e.dataTransfer.getData('text/plain');
      if (taskId) moveTask(taskId, col.id);
    });

    const header = document.createElement('div');
    header.className = 'col-header';
    const title = document.createElement('span');
    title.className = 'col-title';
    title.textContent = col.label;
    const count = document.createElement('span');
    count.className = 'col-count';
    count.textContent = String(colTasks.length);
    header.append(title, count);

    const list = document.createElement('div');
    list.className = 'card-list';

    colTasks.forEach((task) => {
      const card = document.createElement('article');
      card.className = 'task-card';
      card.draggable = true;
      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', task.id);
      });

      const p = document.createElement('p');
      p.className = 'task-title';
      p.textContent = task.title;

      const actions = document.createElement('div');
      actions.className = 'task-actions';

      if (colIdx > 0) {
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'move-btn';
        prevBtn.textContent = '< Prev';
        prevBtn.addEventListener('click', () => moveTask(task.id, COLUMNS[colIdx - 1].id));
        actions.appendChild(prevBtn);
      }
      if (colIdx < COLUMNS.length - 1) {
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'move-btn';
        nextBtn.textContent = 'Next >';
        nextBtn.addEventListener('click', () => moveTask(task.id, COLUMNS[colIdx + 1].id));
        actions.appendChild(nextBtn);
      }

      card.append(p, actions);
      list.appendChild(card);
    });

    colEl.append(header, list);
    boardEl.appendChild(colEl);
  });
}

formEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = inputEl.value.trim();
  if (!title) return;
  tasks.push({ id: 't-' + Date.now(), title, status: 'backlog' });
  inputEl.value = '';
  render();
});

render();`,
      walkthroughChapters: [
        {
          id: 'fe-ch-05-w1',
          title: 'Single Source of Truth State Rendering',
          durationSec: 210,
          summary: 'Drive all three columns and count badges from one flat tasks array.',
          keyPoints: [
            'Storing status on each task object makes moving cards a single immutable array map.',
            'Re-rendering from state guarantees column counts never go out of sync with visible cards.',
          ],
          transcript:
            'Instead of manually moving DOM nodes between column containers and patching count badges separately, update the tasks array and re-render cleanly from one source of truth.',
        },
        {
          id: 'fe-ch-05-w2',
          title: 'Accessible Drag-and-Drop Alternative',
          durationSec: 180,
          summary: 'Pair HTML5 drag events with explicit Prev/Next buttons so keyboard and touch users have full parity.',
          keyPoints: [
            'Call e.preventDefault() inside dragover so the browser permits dropping onto the column.',
            'Always provide button controls alongside drag-and-drop for accessibility.',
          ],
          transcript:
            'Drag-and-drop alone excludes keyboard users and can be finicky on mobile screens. Providing compact Prev and Next buttons on every card ensures complete keyboard parity.',
        },
      ],
    },
    {
      id: 'fe-ch-06-stopwatch-laps',
      title: 'Stopwatch with Lap Tracker',
      category: 'JavaScript',
      difficulty: 'Medium',
      prompt:
        'Build a drift-free high-precision stopwatch with Start/Pause, Lap recording, and Reset controls, displaying tabular monospace digits (MM:SS.ms) and a list of lap splits.',
      requirements: [
        'Use performance.now() delta math rather than incrementing a counter inside setInterval to eliminate timer drift.',
        'Format elapsed time as MM:SS.cc with font-variant-numeric: tabular-nums so digits never jitter.',
        'Record individual lap split duration and cumulative time when clicking Lap.',
        'Reset cleanly to 00:00.00 and clear recorded laps.',
      ],
      starterHtml: `<section class="stopwatch">
  <div id="display" class="display">00:00.00</div>
  <div class="controls">
    <button id="start-stop">Start</button>
    <button id="lap" disabled>Lap</button>
    <button id="reset">Reset</button>
  </div>
  <ol id="laps"></ol>
</section>`,
      starterCss: `body {
  font-family: Inter, system-ui, sans-serif;
  background: #f8fafc;
  padding: 28px;
}
.display {
  font-size: 42px;
  font-variant-numeric: tabular-nums;
}`,
      starterJs: `// Implement drift-free stopwatch using performance.now() and requestAnimationFrame`,
      solutionHtml: `<section class="stopwatch">
  <header class="sw-header">
    <h1>Precision Stopwatch</h1>
    <span id="state-pill" class="state-pill">Ready</span>
  </header>
  <div id="display" class="display" aria-live="off">00:00.00</div>
  <div class="controls">
    <button id="start-stop" type="button" class="btn btn-primary">Start</button>
    <button id="lap" type="button" class="btn btn-secondary" disabled>Lap</button>
    <button id="reset" type="button" class="btn btn-secondary">Reset</button>
  </div>
  <ol id="laps" class="laps"></ol>
</section>`,
      solutionCss: `* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: Inter, system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
  padding: 28px;
}

.stopwatch {
  max-width: 400px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 22px;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);
}

.sw-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.sw-header h1 {
  margin: 0;
  font-size: 15px;
  color: #334155;
}

.state-pill {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #475569;
}

.display {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-variant-numeric: tabular-nums;
  font-size: 44px;
  font-weight: 700;
  text-align: center;
  padding: 16px 0;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  margin-bottom: 16px;
}

.controls {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.btn {
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  padding: 9px 12px;
  border-radius: 7px;
  cursor: pointer;
}

.btn-primary {
  background: #2563eb;
  color: #ffffff;
  border: 1px solid #2563eb;
}

.btn-secondary {
  background: #ffffff;
  color: #334155;
  border: 1px solid #cbd5e1;
}

.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.laps {
  list-style: none;
  margin: 16px 0 0;
  padding: 0;
  max-height: 180px;
  overflow-y: auto;
  border-top: 1px solid #f1f5f9;
}

.lap-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 4px;
  border-bottom: 1px solid #f1f5f9;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.lap-num { color: #64748b; }
.lap-split { font-weight: 600; color: #0f172a; }`,
      solutionJs: `const displayEl = document.getElementById('display');
const startStopBtn = document.getElementById('start-stop');
const lapBtn = document.getElementById('lap');
const resetBtn = document.getElementById('reset');
const lapsEl = document.getElementById('laps');
const statePill = document.getElementById('state-pill');

let running = false;
let accumulatedMs = 0;
let startTimestamp = 0;
let lastLapTotalMs = 0;
let lapCount = 0;
let rafId = null;

function formatTime(ms) {
  const totalCs = Math.floor(ms / 10);
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60);
  const pad = (n) => String(n).padStart(2, '0');
  return \`\${pad(min)}:\${pad(sec)}.\${pad(cs)}\`;
}

function getElapsedMs() {
  return running ? accumulatedMs + (performance.now() - startTimestamp) : accumulatedMs;
}

function tick() {
  displayEl.textContent = formatTime(getElapsedMs());
  if (running) {
    rafId = requestAnimationFrame(tick);
  }
}

startStopBtn.addEventListener('click', () => {
  if (!running) {
    running = true;
    startTimestamp = performance.now();
    startStopBtn.textContent = 'Pause';
    statePill.textContent = 'Running';
    lapBtn.disabled = false;
    tick();
  } else {
    accumulatedMs = getElapsedMs();
    running = false;
    cancelAnimationFrame(rafId);
    startStopBtn.textContent = 'Resume';
    statePill.textContent = 'Paused';
    lapBtn.disabled = true;
  }
});

lapBtn.addEventListener('click', () => {
  if (!running) return;
  const totalMs = getElapsedMs();
  const splitMs = totalMs - lastLapTotalMs;
  lastLapTotalMs = totalMs;
  lapCount += 1;

  const li = document.createElement('li');
  li.className = 'lap-row';
  const label = document.createElement('span');
  label.className = 'lap-num';
  label.textContent = \`Lap \${lapCount}\`;
  const split = document.createElement('span');
  split.className = 'lap-split';
  split.textContent = \`+\${formatTime(splitMs)} (\${formatTime(totalMs)})\`;
  li.append(label, split);
  lapsEl.prepend(li);
});

resetBtn.addEventListener('click', () => {
  running = false;
  cancelAnimationFrame(rafId);
  accumulatedMs = 0;
  lastLapTotalMs = 0;
  lapCount = 0;
  displayEl.textContent = '00:00.00';
  startStopBtn.textContent = 'Start';
  statePill.textContent = 'Ready';
  lapBtn.disabled = true;
  lapsEl.innerHTML = '';
});`,
      walkthroughChapters: [
        {
          id: 'fe-ch-06-w1',
          title: 'Eliminating Drift with Monotonic Clocks',
          durationSec: 180,
          summary: 'Compute elapsed time from performance.now() deltas instead of trusting setInterval ticks.',
          keyPoints: [
            'setInterval(fn, 10) throttles in background tabs and drifts under main-thread load.',
            'Adding (performance.now() - startTimestamp) to accumulatedMs stays accurate even if frames drop.',
          ],
          transcript:
            'Never build a stopwatch by doing elapsed += 10 inside setInterval. Measuring deltas against performance.now() guarantees monotonic accuracy unaffected by system clock adjustments or frame drops.',
        },
        {
          id: 'fe-ch-06-w2',
          title: 'Tabular Numerals & Clean Pause/Resume State',
          durationSec: 150,
          summary: 'Use tabular-nums to prevent horizontal digit jitter and track cumulative lap offsets cleanly.',
          keyPoints: [
            'font-variant-numeric: tabular-nums gives every digit equal width so 00:01.11 does not wobble.',
            'Cancel requestAnimationFrame on Pause and Reset to avoid idle CPU usage.',
          ],
          transcript:
            'Cancelling requestAnimationFrame whenever the stopwatch pauses keeps battery and CPU usage at zero while preserving the exact millisecond offset for Resume.',
        },
      ],
    },
  ],
  glossary: [
    {
      id: 'fe-g-01',
      term: 'Semantic HTML',
      category: 'HTML',
      definition: 'Writing HTML using elements that convey the meaning and role of content (such as nav, main, article, button) rather than generic divs.',
    },
    {
      id: 'fe-g-02',
      term: 'ARIA Live Region',
      category: 'HTML',
      definition: 'An element marked with aria-live="polite" or "assertive" whose dynamic text updates are announced automatically by screen readers.',
    },
    {
      id: 'fe-g-03',
      term: 'Stacking Context',
      category: 'CSS',
      definition: 'A three-dimensional conceptualization of HTML elements along the z-axis created by properties like transform, opacity < 1, or position + z-index.',
    },
    {
      id: 'fe-g-04',
      term: 'CSS Cascade Layers (@layer)',
      category: 'CSS',
      definition: 'A CSS feature that groups rules into explicit precedence layers so higher layers override lower layers regardless of selector specificity.',
    },
    {
      id: 'fe-g-05',
      term: 'Container Query',
      category: 'CSS',
      definition: 'A responsive CSS rule (@container) that adapts component styles based on the size of a parent container rather than the full browser viewport.',
    },
    {
      id: 'fe-g-06',
      term: 'Microtask Queue',
      category: 'JavaScript',
      definition: 'A high-priority queue (Promise callbacks, queueMicrotask) drained completely after each synchronous script turn before the next macrotask or paint.',
    },
    {
      id: 'fe-g-07',
      term: 'Lexical Closure',
      category: 'JavaScript',
      definition: 'The combination of a function and its surrounding lexical environment, allowing inner functions to retain access to outer variables after the outer function returns.',
    },
    {
      id: 'fe-g-08',
      term: 'Event Delegation',
      category: 'JavaScript',
      definition: 'Attaching a single event listener to a common ancestor element and inspecting event.target to handle events from many dynamic descendants.',
    },
    {
      id: 'fe-g-09',
      term: 'Debounce vs Throttle',
      category: 'JavaScript',
      definition: 'Debounce delays execution until activity stops for a set interval; throttle guarantees a function runs at most once per fixed interval during continuous activity.',
    },
    {
      id: 'fe-g-10',
      term: 'Layout Thrashing',
      category: 'Web Fundamentals',
      definition: 'Performance degradation caused by alternating DOM style writes and geometric reads inside a loop, forcing repeated synchronous reflows.',
    },
    {
      id: 'fe-g-11',
      term: 'Reconciliation',
      category: 'React',
      definition: 'React diffing algorithm that compares the new element tree against the previous fiber tree using element types and keys to compute minimal DOM updates.',
    },
    {
      id: 'fe-g-12',
      term: 'State Colocation',
      category: 'React',
      definition: 'Placing React state as close as possible to the components that actually read it to minimize unnecessary parent and sibling re-renders.',
    },
    {
      id: 'fe-g-13',
      term: 'Largest Contentful Paint (LCP)',
      category: 'Web Fundamentals',
      definition: 'A Core Web Vital measuring the time until the largest visible image or text block finishes rendering in the viewport (good target: <= 2.5s).',
    },
    {
      id: 'fe-g-14',
      term: 'Interaction to Next Paint (INP)',
      category: 'Web Fundamentals',
      definition: 'A Core Web Vital measuring the latency from a user click, tap, or keypress until the browser paints the resulting visual frame (good target: <= 200ms).',
    },
    {
      id: 'fe-g-15',
      term: 'Content Security Policy (CSP)',
      category: 'Web Fundamentals',
      definition: 'An HTTP response header that restricts which origins may load or execute scripts, styles, and frames, serving as a primary defense against XSS.',
    },
  ],
  quiz: [
    {
      id: 'fe-q-01',
      prompt: 'What is the console output order of: console.log("A"); setTimeout(() => console.log("B"), 0); Promise.resolve().then(() => console.log("C")); console.log("D");?',
      options: [
        'A, B, C, D',
        'A, D, B, C',
        'A, D, C, B',
        'A, C, D, B',
      ],
      correctIndex: 2,
      explanation: 'Synchronous logs A and D run first, then the Promise microtask C drains before the setTimeout macrotask B executes.',
      topic: 'JavaScript',
    },
    {
      id: 'fe-q-02',
      prompt: 'Why does a flex item containing a long unbroken string often refuse to truncate with text-overflow: ellipsis?',
      options: [
        'Flexbox disables overflow: hidden on child nodes',
        'Flex items default to min-width: auto, preventing them from shrinking below intrinsic content width unless min-width: 0 is set',
        'text-overflow: ellipsis only works inside CSS Grid',
        'Flexbox requires display: inline-block on text spans',
      ],
      correctIndex: 1,
      explanation: 'Setting min-width: 0 overrides the default min-width: auto on flex children, allowing the container to shrink and apply ellipsis truncation.',
      topic: 'CSS',
    },
    {
      id: 'fe-q-03',
      prompt: 'Which CSS properties can be animated smoothly on the browser GPU compositor without triggering Layout or Paint?',
      options: [
        'width and height',
        'top and left',
        'transform and opacity',
        'margin and border-width',
      ],
      correctIndex: 2,
      explanation: 'Animating transform and opacity allows the browser to composite layers directly on the GPU, skipping expensive Layout and Paint stages.',
      topic: 'Web Fundamentals',
    },
    {
      id: 'fe-q-04',
      prompt: 'In an accessible Tabs component following WAI-ARIA practices, what should the tabindex values be for the tab buttons?',
      options: [
        'tabindex="1" on all tabs',
        'tabindex="0" on the active tab and tabindex="-1" on inactive tabs',
        'tabindex="-1" on all tabs',
        'tabindex="0" on every tab and every hidden panel',
      ],
      correctIndex: 1,
      explanation: 'Roving tabindex sets tabindex="0" on the active tab so Tab enters the tablist cleanly once, while ArrowLeft and ArrowRight move focus across sibling tabs.',
      topic: 'HTML & Accessibility',
    },
    {
      id: 'fe-q-05',
      prompt: 'What is the main benefit of pairing a debounced search input with AbortController?',
      options: [
        'AbortController compresses JSON responses',
        'AbortController cancels stale in-flight requests so older slow responses cannot overwrite newer search results',
        'AbortController replaces the need for CORS headers',
        'AbortController caches responses in IndexedDB automatically',
      ],
      correctIndex: 1,
      explanation: 'Debouncing reduces request frequency, while AbortController prevents out-of-order network race conditions by cancelling superseded fetches.',
      topic: 'JavaScript',
    },
    {
      id: 'fe-q-06',
      prompt: 'Why should you generally avoid storing derived values (like filteredList) in separate React useState synchronized via useEffect?',
      options: [
        'React forbids calling .filter() inside components',
        'It causes an unnecessary extra render pass and risks stale state if dependencies drift',
        'useEffect cannot read props',
        'useState cannot store arrays',
      ],
      correctIndex: 1,
      explanation: 'Computing derived values directly during render (or with useMemo if genuinely expensive) keeps state minimal and eliminates redundant effect-driven re-renders.',
      topic: 'React',
    },
    {
      id: 'fe-q-07',
      prompt: 'Why is an HttpOnly, Secure, SameSite=Lax cookie preferred over localStorage for storing authentication session tokens?',
      options: [
        'Cookies can store up to 50 MB of data',
        'HttpOnly cookies cannot be read by JavaScript, mitigating session token theft if an XSS vulnerability occurs',
        'localStorage is cleared on every page reload',
        'Cookies automatically encrypt GraphQL queries',
      ],
      correctIndex: 1,
      explanation: 'Any injected script can read localStorage, whereas HttpOnly cookies are inaccessible to document.cookie and JavaScript.',
      topic: 'Security',
    },
    {
      id: 'fe-q-08',
      prompt: 'What causes layout thrashing in DOM-heavy JavaScript code?',
      options: [
        'Using DocumentFragment to append nodes',
        'Interleaving DOM style writes with layout metric reads (like offsetHeight) inside a loop',
        'Attaching a single delegated click listener to a parent container',
        'Using CSS custom properties for colors',
      ],
      correctIndex: 1,
      explanation: 'Reading a layout property immediately after mutating styles forces the browser to run synchronous layout recalculation on every iteration.',
      topic: 'Web Fundamentals',
    },
    {
      id: 'fe-q-09',
      prompt: 'Which Core Web Vital specifically measures how quickly the page visually responds to user clicks, taps, and keyboard input?',
      options: [
        'Largest Contentful Paint (LCP)',
        'Cumulative Layout Shift (CLS)',
        'Interaction to Next Paint (INP)',
        'Time to First Byte (TTFB)',
      ],
      correctIndex: 2,
      explanation: 'INP evaluates the responsiveness of all user interactions throughout a page visit, targeting 200ms or less at the 75th percentile.',
      topic: 'Web Fundamentals',
    },
    {
      id: 'fe-q-10',
      prompt: 'How can you prevent an expensive child component from re-rendering when a parent wrapper toggles its own local UI state, without even using React.memo?',
      options: [
        'Store the child JSX in localStorage',
        'Pass the expensive component as a children prop from an outer parent component',
        'Wrap the child in a setTimeout callback',
        'Use array index keys on all sibling elements',
      ],
      correctIndex: 1,
      explanation: 'Because the children element reference is created by the outer owner, updating state inside the wrapper component reuses the exact same children React element without re-rendering it.',
      topic: 'React',
    },
  ],
};
