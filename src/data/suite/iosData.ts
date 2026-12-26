import type { TrackCatalog } from '../../shared/suiteTypes';

export const IOS_TRACK: TrackCatalog = {
  id: 'ios',
  name: 'iOS & Swift Engineering',
  shortName: 'iOS',
  tagline: 'Swift structured concurrency, ARC memory mastery, fluid UIKit/SwiftUI layouts, and offline-first mobile architecture.',
  description:
    'Build responsive, crash-free iOS apps at scale: master programmatic Auto Layout and SwiftUI layout protocols, isolate mutable state with Swift actors, eliminate retain cycles, architect deterministic tests, and engineer resilient offline sync.',
  lessons: [
    {
      id: 'ios-autolayout-swiftui',
      trackId: 'ios',
      moduleGroup: 'UI & Concurrency',
      order: 1,
      title: 'Programmatic Auto Layout & SwiftUI Layout',
      durationLabel: '23 min',
      summary:
        'Build adaptive, 120 Hz interfaces across screen sizes and Dynamic Type scales using UIKit constraint priorities and SwiftUI layout passes.',
      chapters: [
        {
          id: 'ios-ch-1-1',
          title: 'Programmatic Auto Layout, Priorities, and Intrinsic Content Size',
          durationSec: 690,
          summary:
            'Eliminate constraint ambiguity and Storyboard merge conflicts with clean programmatic UIKit layouts.',
          keyPoints: [
            'Always set translatesAutoresizingMaskIntoConstraints = false before activating constraints, and batch activations with NSLayoutConstraint.activate([...]).',
            'Use contentHuggingPriority (resist growing) and contentCompressionResistancePriority (resist shrinking) to resolve multi-label horizontal collisions cleanly.',
            'Respect safeAreaLayoutGuide and readableContentGuide so content adapts to Dynamic Island, home indicators, and iPad split view.',
            'Keep cell layout passes lightweight in UICollectionViewCompositionalLayout with DiffableDataSource to hold 120 fps on ProMotion displays.'
          ],
          transcript:
            'Ambiguous constraints and heavy main-thread layout passes cause dropped frames and clipped text under Dynamic Type. Setting explicit compression resistance on price or timestamp labels while letting titles truncate gracefully prevents overlapping UI across every locale.'
        },
        {
          id: 'ios-ch-1-2',
          title: 'SwiftUI Three-Step Layout Protocol and View Identity',
          durationSec: 690,
          summary:
            'Understand how SwiftUI negotiates size proposals and preserves state across structural vs explicit identity.',
          keyPoints: [
            'SwiftUI layout runs in three steps: parent proposes a size, child chooses its own size, and parent places the child in its coordinate space.',
            'Structural identity (if/else branches) destroys and recreates view state on branch switches; prefer modifier toggles when state should persist.',
            'Provide stable, unique IDs in ForEach (never array indices for mutable lists) so diffing and animations stay predictable.',
            'Use @Observable (iOS 17+) for fine-grained property-level tracking instead of coarse ObservableObject refreshes.'
          ],
          codeSnippet: {
            language: 'swift',
            code: `@Observable
final class FeedRowModel: Identifiable {
    let id: UUID
    var title: String
    var isBookmarked: Bool

    init(id: UUID = UUID(), title: String, isBookmarked: Bool = false) {
        self.id = id
        self.title = title
        self.isBookmarked = isBookmarked
    }
}`
          },
          transcript:
            'Understanding SwiftUI view identity solves half of all mystery animation and state-reset bugs. Combined with @Observable, SwiftUI invalidates only the exact views reading a mutated property, keeping complex feeds buttery smooth.'
        }
      ],
      keyTakeaways: [
        'Use content hugging and compression resistance priorities to handle Dynamic Type and localization gracefully.',
        'SwiftUI layout is a parent-proposes, child-chooses, parent-places negotiation.',
        'Prefer stable model IDs and @Observable to avoid unnecessary view invalidations and state resets.'
      ]
    },
    {
      id: 'ios-structured-concurrency-actors',
      trackId: 'ios',
      moduleGroup: 'UI & Concurrency',
      order: 2,
      title: 'Swift Structured Concurrency & Actors',
      durationLabel: '25 min',
      summary:
        'Replace callback pyramids and thread-explosion bugs with async/await, TaskGroup, actor isolation, and Swift 6 Sendable safety.',
      chapters: [
        {
          id: 'ios-ch-2-1',
          title: 'Cooperative Thread Pool, TaskGroup, and Cancellation',
          durationSec: 750,
          summary:
            'Run parallel async work with bounded lifetime and automatic cancellation propagation.',
          keyPoints: [
            'Swift concurrency runs on a cooperative thread pool sized to CPU core count, eliminating GCD thread-explosion deadlocks.',
            'Structured concurrency (async let and withThrowingTaskGroup) ties child task lifetimes to their parent scope and propagates cancellation automatically.',
            'Cancellation in Swift is cooperative: long loops or network handlers should check Task.checkCancellation() or Task.isCancelled.',
            'Avoid Task.detached unless you explicitly need to break actor and priority inheritance.'
          ],
          codeSnippet: {
            language: 'swift',
            code: `func fetchDashboard(userId: String) async throws -> Dashboard {
    async let profile = api.fetchProfile(userId)
    async let feed = api.fetchFeed(userId)
    async let notifications = api.fetchNotifications(userId)
    return try await Dashboard(
        profile: profile,
        feed: feed,
        notifications: notifications
    )
}`
          },
          transcript:
            'With GCD, blocking threads on semaphores quickly exhausts the thread pool and freezes the app. Swift async/await suspends lightweight continuations without blocking OS threads, and structured scopes guarantee child tasks never leak past a dismissed screen.'
        },
        {
          id: 'ios-ch-2-2',
          title: 'Actors, Reentrancy, @MainActor, and Sendable',
          durationSec: 750,
          summary:
            'Eliminate data races at compile time while guarding against subtle actor reentrancy bugs.',
          keyPoints: [
            'Actors serialize access to mutable state without manual locks, and @MainActor guarantees UI mutations run safely on the main thread.',
            'Actor reentrancy means state can change across every await suspension point inside an actor; re-check invariants after awaiting.',
            'Deduplicate in-flight requests inside an actor by caching Task<Value, Error> handles rather than waiting for the result before inserting.',
            'Swift 6 strict concurrency enforces Sendable conformance across isolation boundaries so data races become compile-time errors.'
          ],
          transcript:
            'Actors prevent low-level memory corruption, not high-level logical races across suspension points. If an image loader checks a cache dictionary, awaits a network fetch, and then writes back, two concurrent callers can trigger duplicate downloads unless you cache the in-flight Task itself before the first await.'
        }
      ],
      keyTakeaways: [
        'Prefer structured async let and TaskGroup over unstructured Tasks for automatic cancellation.',
        'Always re-verify actor assumptions after any await suspension point due to actor reentrancy.',
        'Cache in-flight Task handles inside actors to coalesce duplicate concurrent work.'
      ]
    },
    {
      id: 'ios-arc-memory-leaks',
      trackId: 'ios',
      moduleGroup: 'Runtime & Quality',
      order: 3,
      title: 'ARC & Memory Leak Prevention',
      durationLabel: '22 min',
      summary:
        'Prevent retain cycles in closures, delegates, and timers, and diagnose leaks systematically using Xcode Memory Graph and Instruments.',
      chapters: [
        {
          id: 'ios-ch-3-1',
          title: 'Strong, Weak, Unowned References and Closure Capture Lists',
          durationSec: 660,
          summary:
            'Understand ARC reference counting and break ownership cycles cleanly.',
          keyPoints: [
            'ARC deallocates a class instance the instant its strong reference count drops to zero, without GC stop-the-world pauses.',
            'Retain cycles occur when two objects hold strong references to each other (e.g., ViewController -> stored escaping closure -> self).',
            'Use [weak self] for escaping asynchronous closures whose lifetime may outlive self; reserve unowned only when the captured object is guaranteed to outlive the closure.',
            'Declare delegate properties weak var delegate: SomeDelegate? (constrained to AnyObject) and invalidate repeating Timers or Combine cancellables.'
          ],
          codeSnippet: {
            language: 'swift',
            code: `final class ProfileViewModel {
    private var fetchTask: Task<Void, Never>?
    var onUpdate: ((Profile) -> Void)?

    func load(using service: ProfileService) {
        fetchTask?.cancel()
        fetchTask = Task { [weak self] in
            guard let profile = try? await service.fetch() else { return }
            self?.onUpdate?(profile)
        }
    }

    deinit {
        fetchTask?.cancel()
    }
}`
          },
          transcript:
            'Most iOS memory leaks come from three places: escaping closures stored on self, non-weak delegates, and long-lived notification observers or repeating timers. Cancelling stored Tasks in deinit and capturing [weak self] in stored callbacks stops leaks before they ship.'
        },
        {
          id: 'ios-ch-3-2',
          title: 'Profiling Leaks and Jetsam Memory Limits',
          durationSec: 660,
          summary:
            'Hunt down abandoned memory and survive iOS Jetsam termination on memory-constrained devices.',
          keyPoints: [
            'iOS has no swap space for app heaps; exceeding the per-device Jetsam memory limit terminates the app instantly with no crash stack trace.',
            'Use Xcode Debug Memory Graph to inspect live reference cycles visually and Instruments Allocations (Mark Generation) to catch abandoned memory growth.',
            'Downsample large decoded UIImages to target display pixel dimensions via ImageIO (CGImageSourceCreateThumbnailAtIndex) because a 4000x3000 JPEG expands to 48 MB of raw RGBA bitmap in RAM.',
            'Write automated deallocation unit tests (addTeardownBlock asserting weak reference == nil) for critical ViewControllers and ViewModels.'
          ],
          transcript:
            'A leak is not the only way to hit Jetsam. Decoding full-resolution camera photos directly into thumbnail image views eats tens of megabytes per cell. Downsampling at decode time with ImageIO and asserting weak teardown in unit tests keep memory footprints flat.'
        }
      ],
      keyTakeaways: [
        'Use [weak self] in stored escaping closures and weak delegates to break retain cycles.',
        'Downsample images with ImageIO before rendering to avoid massive decoded bitmap footprints and Jetsam kills.',
        'Automate leak regression checks with weak teardown assertions and Instruments Mark Generation.'
      ]
    },
    {
      id: 'ios-testing-architecture',
      trackId: 'ios',
      moduleGroup: 'Runtime & Quality',
      order: 4,
      title: 'Unit & Snapshot Testing Architecture',
      durationLabel: '22 min',
      summary:
        'Design testable iOS modules with protocol-based dependency injection, deterministic clocks, Swift Testing, and visual snapshot tests.',
      chapters: [
        {
          id: 'ios-ch-4-1',
          title: 'Dependency Injection and Deterministic Async Tests',
          durationSec: 660,
          summary:
            'Eliminate flaky sleep-based tests by injecting network, storage, and clock dependencies.',
          keyPoints: [
            'Inject dependencies through initializers using lightweight protocols or struct witnesses (e.g., struct APIClient { var fetchFeed: () async throws -> [Post] }) rather than global singletons.',
            'Inject deterministic clocks and UUID generators so debounce timers, token expirations, and retry backoffs execute instantaneously in tests.',
            'Use Swift Testing (@Test, #expect, parameterized arguments) for concise, parallel-by-default unit suites.',
            'Never hit live network endpoints in unit tests; stub URLProtocol or inject in-memory repositories.'
          ],
          transcript:
            'Flaky iOS test suites almost always trace back to global singletons, real Task.sleep delays, or shared UserDefaults state. Passing explicit dependencies and deterministic clocks turns a 10-minute flaky suite into a 3-second signal developers actually trust.'
        },
        {
          id: 'ios-ch-4-2',
          title: 'Snapshot Testing and CI Pyramid Strategy',
          durationSec: 660,
          summary:
            'Catch layout regressions, Dark Mode glitches, and Dynamic Type clipping automatically in CI.',
          keyPoints: [
            'Follow a pragmatic test pyramid: fast ViewModel/domain unit tests at the base, targeted snapshot tests for critical UI states, and a thin layer of XCUITest smoke flows.',
            'Run snapshot tests across light/dark modes, compact/regular widths, and accessibility text sizes (AX3) to catch clipped text early.',
            'Pin simulator OS version, device model, and scale factor in CI so font rendering stays pixel-deterministic across runs.',
            'Avoid over-mocking internal implementation details; assert observable state transitions and rendered outputs.'
          ],
          transcript:
            'XCUITests are slow and brittle when used to verify every UI edge case. Pairing fast ViewModel tests with pinned-simulator snapshot tests verifies empty states, error banners, Dark Mode, and accessibility text scaling in milliseconds.'
        }
      ],
      keyTakeaways: [
        'Eliminate singletons via constructor dependency injection and deterministic test clocks.',
        'Test light/dark mode and accessibility Dynamic Type variants with pinned-simulator snapshot tests.',
        'Reserve end-to-end XCUITests for high-value user journeys like login and checkout.'
      ]
    },
    {
      id: 'ios-offline-networking-persistence',
      trackId: 'ios',
      moduleGroup: 'Data & Architecture',
      order: 5,
      title: 'Offline-First Networking & Persistence',
      durationLabel: '24 min',
      summary:
        'Build snappy, offline-capable apps with SQLite/Core Data, outbox mutation queues, idempotent sync, and secure Keychain token refresh.',
      chapters: [
        {
          id: 'ios-ch-5-1',
          title: 'Single Source of Truth Storage and Outbox Sync',
          durationSec: 720,
          summary:
            'Serve UI strictly from local disk while synchronizing mutations reliably in the background.',
          keyPoints: [
            'Treat local persistence (SQLite/GRDB, Core Data, or SwiftData) as the UI single source of truth so screens open instantaneously with zero spinner flash.',
            'Persist user writes into a durable local Outbox table with client-generated idempotency keys (UUID) and optimistic UI state.',
            'Replay outbox mutations in FIFO order with exponential backoff + jitter when NWPathMonitor reports connectivity.',
            'Use cursor-based delta sync (sinceToken / updatedAfter) instead of re-fetching full collections on every launch.'
          ],
          transcript:
            'Mobile networks drop in elevators and subways every day. An offline-first architecture writes user actions to a local SQLite outbox immediately, updates the UI optimistically, and syncs idempotently in the background when connectivity returns.'
        },
        {
          id: 'ios-ch-5-2',
          title: 'URLSession Auth Refresh Coalescing and Keychain Security',
          durationSec: 720,
          summary:
            'Handle 401 token refreshes without race storms and store credentials safely on iOS.',
          keyPoints: [
            'Store OAuth refresh tokens and encryption keys in iOS Keychain (with kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly), never in UserDefaults or plist files.',
            'Coalesce concurrent 401 token refreshes inside a single TokenRefresher actor so 10 parallel requests trigger exactly one refresh API call.',
            'Use ETag / If-None-Match conditional requests to save user cellular data and battery.',
            'Schedule periodic background refreshes via BGAppRefreshTask and BGProcessingTask while respecting iOS energy budgets.'
          ],
          codeSnippet: {
            language: 'swift',
            code: `actor AuthTokenCoordinator {
    private var activeRefresh: Task<String, Error>?

    func validAccessToken() async throws -> String {
        if let task = activeRefresh {
            return try await task.value
        }
        let task = Task { try await self.performRefresh() }
        activeRefresh = task
        defer { activeRefresh = nil }
        return try await task.value
    }

    private func performRefresh() async throws -> String {
        // Exchange refresh token stored in Keychain
        return "fresh_access_token"
    }
}`
          },
          transcript:
            'When an access token expires right as a user opens the app, five API calls fail with 401 simultaneously. Without an actor coalescing the refresh Task, all five calls hit the refresh endpoint and trigger rotating-token revocation, logging the user out unexpectedly.'
        }
      ],
      keyTakeaways: [
        'Render UI from a local SQLite/Core Data source of truth and queue writes in an idempotent Outbox.',
        'Coalesce concurrent 401 OAuth token refreshes inside a single actor to prevent refresh-token races.',
        'Keep secrets exclusively in iOS Keychain with appropriate device-lock accessibility attributes.'
      ]
    }
  ],
  designQuestions: [
    {
      id: 'ios-design-social-feed-cache',
      trackId: 'ios',
      title: 'Offline-Capable Social Feed & Image Cache',
      difficulty: 'Hard',
      category: 'Mobile Client Architecture',
      prompt:
        'Design the iOS client architecture for a high-media social feed app (50M users) that launches instantly offline, scrolls smoothly at 120 fps on ProMotion devices, supports optimistic likes/bookmarks, and bounds disk and RAM usage strictly.',
      clarifyingQuestions: [
        {
          question: 'What are the hard memory and disk cache budgets?',
          answer:
            'Keep in-memory decoded image cache under 80 MB (and flush aggressively on UIApplication.didReceiveMemoryWarningNotification) and cap disk image cache at 500 MB with LRU eviction.'
        },
        {
          question: 'How should offline likes or bookmarks reconcile if the user toggles them multiple times offline?',
          answer:
            'Store mutations in a local SQLite outbox keyed by (entityId, actionType) and coalesce redundant toggles before sending the final desired state with an idempotency key.'
        },
        {
          question: 'How should cold-start latency behave on poor 3G or airplane mode?',
          answer:
            'Render the cached top 50 feed items from SQLite within 200 ms of launch, then perform a silent background delta refresh without jarring scroll jumps.'
        }
      ],
      capacityEstimates: [
        'Frame budget at 120 Hz ProMotion: 8.33 ms per frame (all image decoding, JSON parsing, and SQLite reads must run off the main thread).',
        'Local feed DB: 500 cached posts x ~2 KB metadata = ~1 MB SQLite DB (WAL mode for concurrent readers).',
        'Image memory footprint: 1 decoded 1200x1200 RGBA image = ~5.7 MB; 80 MB RAM cap holds ~14 full-size decoded images (more when downsampled to exact cell pixel size).',
        'Prefetch window: prefetch next 8 cells ahead via UICollectionViewDataSourcePrefetching and cancel tasks on cancelPrefetchingForItemsAt.'
      ],
      apiEndpoints: [
        'GET /v1/feed?cursor=<opaque>&limit=25 (supports ETag / 304 Not Modified)',
        'PUT /v1/posts/{postId}/like { idempotencyKey, liked: true|false } -> 200 OK',
        'CDN Media: GET https://cdn.example.com/img/{id}?w=780&format=heic'
      ],
      dataModel: [
        'PostEntity (SQLite / GRDB): { post_id PK, author_json, caption, media_url, aspect_ratio, server_liked, local_liked_override, sort_rank }',
        'OutboxMutation (SQLite): { mutation_id PK, entity_id, kind, payload_json, created_at, retry_count, status }',
        'ImageCache: Tier-1 NSCache<NSString, UIImage> (cost = decoded bytes) + Tier-2 FileManager LRU directory with SHA-256 filenames'
      ],
      architectureDiagram: {
        title: 'Offline-First iOS Feed & Image Pipeline',
        nodes: [
          { id: 'ui', label: 'Feed CollectionView', sublabel: '120Hz + Prefetching', x: 40, y: 145, kind: 'client' },
          { id: 'vm', label: 'Feed Repository', sublabel: '@Observable + Actor', x: 195, y: 145, kind: 'gateway' },
          { id: 'sqlite', label: 'SQLite WAL Store', sublabel: 'Posts + Outbox', x: 370, y: 55, kind: 'database' },
          { id: 'imgpipe', label: 'Image Pipeline Actor', sublabel: 'Coalesce + ImageIO', x: 370, y: 235, kind: 'service' },
          { id: 'memcache', label: 'Tier-1/2 Image Cache', sublabel: '80MB RAM / 500MB Disk', x: 545, y: 235, kind: 'cache' },
          { id: 'sync', label: 'Sync & Outbox Engine', sublabel: 'Backoff + NWPath', x: 545, y: 55, kind: 'queue' },
          { id: 'cdn', label: 'API & Media CDN', sublabel: 'ETag + Sized HEIC', x: 640, y: 145, kind: 'cdn' }
        ],
        edges: [
          { from: 'ui', to: 'vm', label: 'Observe / Mutate' },
          { from: 'ui', to: 'imgpipe', label: 'Prefetch / Cancel' },
          { from: 'vm', to: 'sqlite', label: 'Read / Write' },
          { from: 'sqlite', to: 'sync', label: 'Drain outbox' },
          { from: 'sync', to: 'cdn', label: 'Delta + PUT' },
          { from: 'imgpipe', to: 'memcache', label: 'Lookup / Store' },
          { from: 'imgpipe', to: 'cdn', label: 'Download HEIC' }
        ]
      },
      walkthroughChapters: [
        {
          id: 'ios-des-1-ch1',
          title: 'Holding 120 FPS: Off-Main Decoding, Downsampling, and Prefetching',
          durationSec: 540,
          summary:
            'Eliminate scrolling jank by moving image decoding, layout height calculation, and DB queries off the main thread.',
          keyPoints: [
            'Include image aspect_ratio in feed API metadata so cell heights are known immediately before images finish downloading, preventing scroll jumpiness.',
            'Request device-pixel-sized HEIC/WebP assets from the CDN and decode/downsample off-main using CGImageSourceCreateThumbnailAtIndex.',
            'Use an ImagePipeline actor that deduplicates concurrent requests for the same URL via an in-flight Task dictionary and cancels downloads when cells scroll off-screen.',
            'Evict NSCache automatically on memory warning notifications while preserving the 500 MB LRU disk cache.'
          ],
          transcript:
            'The number one cause of feed jank on iOS is decoding compressed images synchronously on the main thread when setting UIImageView.image. Pre-decoding downsampled bitmaps inside a background actor and pairing them with UICollectionViewDataSourcePrefetching keeps frame times well under 8 milliseconds.'
        },
        {
          id: 'ios-des-1-ch2',
          title: 'Optimistic Mutations, Outbox Coalescing, and Conflict Resolution',
          durationSec: 540,
          summary:
            'Keep local UI responsive offline while reconciling cleanly with server state.',
          keyPoints: [
            'Store server state separately from pending local overrides (server_liked vs local_liked_override) so background feed refreshes never overwrite an unsynced user tap.',
            'When the Sync Engine flushes an outbox mutation successfully, clear local_liked_override and commit the confirmed server state atomically in one SQLite transaction.',
            'If a mutation permanently fails (e.g., 404 post deleted or 403 unauthorized), remove the outbox item and roll back the local override cleanly.',
            'Preserve scroll position when prepending fresh posts by showing a "New Posts" pill instead of yanking the viewport.'
          ],
          transcript:
            'Separating confirmed server columns from pending local override columns solves the classic race where a background refresh reverts a like the user tapped two seconds ago while on flaky cellular.'
        }
      ],
      tradeoffs: [
        'SQLite via GRDB in WAL mode offers predictable SQL performance and easy concurrent background reads compared to Core Data managed-object context thread confinement, though Core Data integrates tightly with NSFetchedResultsController.',
        'Aggressive prefetching improves perceived instant image loads but increases cellular data usage; throttle prefetch distance when NWPath.isConstrained or Low Data Mode is enabled.',
        'Keeping decoded bitmaps in RAM speeds up back-scrolling at the expense of higher Jetsam pressure; cost-weighted NSCache eviction balances both.'
      ]
    },
    {
      id: 'ios-design-location-sync-sdk',
      trackId: 'ios',
      title: 'Real-Time Location & Background Sync SDK',
      difficulty: 'Hard',
      category: 'iOS System Integration',
      prompt:
        'Design an iOS SDK for a delivery and fleet-tracking app that captures driver locations continuously in foreground and background, minimizes battery drain, buffers offline GPS points safely, and uploads batched telemetry to a backend.',
      clarifyingQuestions: [
        {
          question: 'How accurate and frequent must location updates be while a driver is on an active delivery vs idle?',
          answer:
            'Active delivery requires ~10 to 20 meter accuracy uploaded every 10 to 15 seconds; idle on-duty drivers only need significant-change or coarse geofence updates to save battery.'
        },
        {
          question: 'What happens if iOS terminates the app in the background due to memory pressure?',
          answer:
            'Rely on CoreLocation background location modes and significant-location-change / CLMonitor geofencing so iOS relaunches the app automatically when movement resumes, resuming buffered uploads from disk.'
        },
        {
          question: 'How should the SDK protect user privacy and handle permission downgrades?',
          answer:
            'Handle WhenInUse vs Always and Precise vs Reduced accuracy gracefully, never track off-shift, and encrypt local telemetry buffers using NSFileProtectionCompleteUntilFirstUserAuthentication.'
        }
      ],
      capacityEstimates: [
        'GPS sample rate: 1 point every 5 seconds while moving = 720 points/hour (~70 KB/hour raw, ~15 KB/hour gzipped).',
        'Batch upload cadence: flush every 15 seconds or 20 points (whichever comes first) while active to avoid keeping the cellular radio in high-power DCH state continuously.',
        'Offline buffer capacity: retain up to 48 hours (~35,000 points, ~3.5 MB SQLite ring buffer) during dead zones or tunnels.',
        'Battery budget: < 4% battery per hour of active shift via adaptive accuracy and stationary pausing.'
      ],
      apiEndpoints: [
        'POST /v1/telemetry/locations/batch { deviceId, shiftId, batchId, points: [{ lat, lng, accuracyM, speedMps, heading, recordedAt }] } -> 200 OK',
        'GET /v1/sdk/config { shiftId } -> { sampleIntervalSec, batchWindowSec, minDisplacementM }'
      ],
      dataModel: [
        'LocationPoint (SQLite): { seq_id INTEGER PK AUTOINCREMENT, lat, lng, h_acc, speed, heading, recorded_at, uploaded_batch_id }',
        'TrackingStateMachine: enum { offDuty, idleMonitoring, activeDelivery, stationaryPaused }',
        'SDKConfiguration (UserDefaults / signed cache): remotely tunable sampling and batching thresholds'
      ],
      architectureDiagram: {
        title: 'Battery-Aware iOS Location & Sync SDK',
        nodes: [
          { id: 'cl', label: 'CoreLocation + Motion', sublabel: 'GPS + CMMotionActivity', x: 40, y: 140, kind: 'client' },
          { id: 'filter', label: 'Adaptive Filter Actor', sublabel: 'Accuracy + Stationary', x: 205, y: 140, kind: 'service' },
          { id: 'db', label: 'Encrypted SQLite Ring', sublabel: '48h Offline Buffer', x: 385, y: 60, kind: 'database' },
          { id: 'batcher', label: 'Batch Uploader', sublabel: 'URLSession Background', x: 385, y: 225, kind: 'queue' },
          { id: 'power', label: 'Power & Auth Monitor', sublabel: 'Low Power + CLAuth', x: 560, y: 225, kind: 'gateway' },
          { id: 'api', label: 'Telemetry Ingest API', sublabel: 'Idempotent Batch', x: 640, y: 100, kind: 'service' }
        ],
        edges: [
          { from: 'cl', to: 'filter', label: 'Raw fixes' },
          { from: 'filter', to: 'db', label: 'Persist valid' },
          { from: 'db', to: 'batcher', label: 'Read batch' },
          { from: 'batcher', to: 'api', label: 'Gzip POST' },
          { from: 'api', to: 'db', label: 'Ack & prune' },
          { from: 'power', to: 'filter', label: 'Tune accuracy' }
        ]
      },
      walkthroughChapters: [
        {
          id: 'ios-des-2-ch1',
          title: 'Adaptive Accuracy, Noise Filtering, and Battery Optimization',
          durationSec: 540,
          summary:
            'Combine CoreLocation, CoreMotion, and adaptive distance filters to deliver clean trajectories without draining the battery.',
          keyPoints: [
            'Discard stale cached fixes (timestamp older than 10s) and high-uncertainty fixes (horizontalAccuracy < 0 or > 65m) before persisting.',
            'Combine CMMotionActivityManager with CLLocationManager: when stationary for > 2 minutes, step down GPS accuracy and arm a 100m exit geofence to wake tracking when movement resumes.',
            'Adapt desiredAccuracy dynamically (kCLLocationAccuracyBestForNavigation while moving rapidly, kCLLocationAccuracyHundredMeters when idling or under ProcessInfo.isLowPowerModeEnabled).',
            'Batch HTTP uploads over a single reused HTTP/2 connection so the cellular modem transitions to idle quickly between flushes.'
          ],
          transcript:
            'Continuous kCLLocationAccuracyBestForNavigation plus per-second HTTP uploads will drain an iPhone battery in under three hours. Detecting stationary stops via CoreMotion, stepping down GPS with an exit geofence, and coalescing uploads into 15-second gzipped batches cuts power draw by more than 60%.'
        },
        {
          id: 'ios-des-2-ch2',
          title: 'Background Execution, Crash Recovery, and Durable Delivery',
          durationSec: 540,
          summary:
            'Guarantee zero lost telemetry across tunnels, app suspension, and OS Jetsam restarts.',
          keyPoints: [
            'Persist every accepted location fix to SQLite immediately before acknowledging in memory, surviving sudden background termination.',
            'Use a background URLSessionConfiguration (URLSessionConfiguration.background(withIdentifier:)) for large offline catch-up uploads so iOS continues transfers even if the app suspends.',
            'Attach a deterministic batchId so retries after network timeouts are idempotent on the server, deleting rows from SQLite only after HTTP 200 acknowledgement.',
            'Expose clear public delegate/AsyncStream diagnostics so host apps can prompt drivers when Precise Location or Always authorization is revoked.'
          ],
          transcript:
            'In background mode, iOS can suspend or terminate your process seconds after delivering a location callback. Writing immediately to an encrypted SQLite buffer and offloading catch-up flushes to a background URLSession ensures telemetry is neither lost nor duplicated.'
        }
      ],
      tradeoffs: [
        'Tighter batch intervals (5s) improve live map smoothness for customers but keep the cellular radio active longer; 15s batching with client-side map interpolation preserves smoothness at half the radio power.',
        'Allowing pausesLocationUpdatesAutomatically saves battery but risks iOS failing to resume automatically without an exit geofence; pairing stationary detection with an explicit CLCircularRegion exit trigger is far more reliable.',
        'Strict client-side Kalman or accuracy filtering produces cleaner routes, though logging raw accuracy metadata lets backend map-matching recover tricky urban canyon segments.'
      ]
    }
  ],
  glossary: [
    {
      id: 'ios-gloss-1',
      term: 'ARC (Automatic Reference Counting)',
      category: 'Runtime',
      definition: 'Swift compile-time memory management system that inserts retain and release calls automatically and deallocates class instances when strong reference count hits zero.',
      example: 'Breaking a closure retain cycle with [weak self] so a dismissed ViewController deallocates immediately.'
    },
    {
      id: 'ios-gloss-2',
      term: 'Actor Reentrancy',
      category: 'Concurrency',
      definition: 'The property of Swift actors where other queued messages can execute while an actor method is suspended at an await point.',
      example: 'Caching an in-flight Task inside an image loader actor before awaiting so duplicate downloads do not start.'
    },
    {
      id: 'ios-gloss-3',
      term: 'Sendable',
      category: 'Concurrency',
      definition: 'A Swift protocol marking types whose values can safely cross concurrency isolation boundaries without introducing data races.',
      example: 'Immutable value structs with Sendable stored properties passing freely between background actors and @MainActor.'
    },
    {
      id: 'ios-gloss-4',
      term: '@MainActor',
      category: 'Concurrency',
      definition: 'A global actor that guarantees annotated classes, properties, or methods execute strictly on the main UI thread.',
      example: 'Annotating a SwiftUI ViewModel with @MainActor so published UI state updates never occur on background threads.'
    },
    {
      id: 'ios-gloss-5',
      term: 'Jetsam',
      category: 'Runtime',
      definition: 'The iOS kernel memory monitor that terminates apps exceeding per-device physical RAM limits because iOS does not swap app memory to disk.',
      example: 'Preventing Jetsam kills in an image-heavy feed by downsampling photos with ImageIO.'
    },
    {
      id: 'ios-gloss-6',
      term: 'Compression Resistance',
      category: 'Layout',
      definition: 'An Auto Layout priority controlling how strongly a view resists shrinking smaller than its intrinsic content size.',
      example: 'Setting high horizontal compression resistance on a price badge so an adjacent title label truncates first.'
    },
    {
      id: 'ios-gloss-7',
      term: 'Structural Identity',
      category: 'SwiftUI',
      definition: 'SwiftUI mechanism identifying views by their position in the view type hierarchy (e.g., if/else branches), resetting state when branches change.',
      example: 'Using .opacity() or ternary modifiers instead of if/else when preserving @State across transitions.'
    },
    {
      id: 'ios-gloss-8',
      term: 'Outbox Pattern',
      category: 'Offline Sync',
      definition: 'Persisting user mutations into a local durable queue table alongside optimistic UI updates and replaying them idempotently when network connectivity is available.',
      example: 'Queueing offline post likes in SQLite and syncing them once NWPathMonitor reports online status.'
    },
    {
      id: 'ios-gloss-9',
      term: 'Keychain Services',
      category: 'Security',
      definition: 'Encrypted iOS system credential store backed by hardware security for storing tokens, passwords, and cryptographic keys.',
      example: 'Storing OAuth refresh tokens with kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly.'
    },
    {
      id: 'ios-gloss-10',
      term: 'BGProcessingTask',
      category: 'System',
      definition: 'A BackgroundTasks framework API allowing iOS apps to schedule deferrable, longer-running maintenance or sync work when the device is idle or charging.',
      example: 'Compacting a local SQLite database and uploading queued analytics batches overnight.'
    }
  ],
  quiz: [
    {
      id: 'ios-quiz-1',
      prompt: 'Two UILabels sit side by side in a horizontal UIStackView: a long product title and a short price label. How do you ensure the price is never truncated while the title truncates?',
      options: [
        'Set a higher horizontal contentCompressionResistancePriority on the price label than on the title label',
        'Set translatesAutoresizingMaskIntoConstraints = true on both labels',
        'Lower contentHuggingPriority on both labels to zero',
        'Disable Auto Layout and hardcode pixel frames'
      ],
      correctIndex: 0,
      explanation: 'Higher compression resistance instructs Auto Layout to keep the price label at its full intrinsic width while compressing/truncating the lower-priority title label.',
      topic: 'Auto Layout'
    },
    {
      id: 'ios-quiz-2',
      prompt: 'What subtle bug can occur inside a Swift actor if you check a cache dictionary, await a network request, and then insert the result?',
      options: [
        'A compile-time deadlock on the main thread',
        'Actor reentrancy allows a second caller to enter during the await, see a cache miss, and trigger a duplicate network request',
        'ARC automatically deallocates the actor during await',
        'Swift forbids calling await inside actor methods'
      ],
      correctIndex: 1,
      explanation: 'Actors are reentrant across await suspension points; storing the in-flight Task handle before awaiting deduplicates concurrent requests cleanly.',
      topic: 'Swift Concurrency'
    },
    {
      id: 'ios-quiz-3',
      prompt: 'Why does displaying ten 4000x3000 JPEG thumbnails directly in a UICollectionView often trigger a Jetsam crash on iOS?',
      options: [
        'JPEG files are not supported by UIImage',
        'Each decoded RGBA bitmap consumes ~48 MB of uncompressed RAM (~480 MB total), exceeding app memory limits',
        'UICollectionView stores images inside UserDefaults',
        'ARC cannot release UIImage instances'
      ],
      correctIndex: 1,
      explanation: 'Image memory footprint depends on decoded pixel dimensions (width x height x 4 bytes), not compressed JPEG file size; downsample using ImageIO to cell pixel dimensions.',
      topic: 'ARC & Memory'
    },
    {
      id: 'ios-quiz-4',
      prompt: 'Why is capturing [weak self] preferred over [unowned self] in an asynchronous network completion or stored Task?',
      options: [
        'unowned references cause retain cycles',
        'If self is deallocated before the async work finishes, accessing an unowned reference crashes with a runtime trap, whereas weak safely becomes nil',
        'weak references run on a faster CPU core',
        'Swift prohibits unowned in closures'
      ],
      correctIndex: 1,
      explanation: 'Because async callbacks may outlive the originating ViewController or ViewModel, [weak self] safely avoids dangling-reference crashes.',
      topic: 'ARC & Memory'
    },
    {
      id: 'ios-quiz-5',
      prompt: 'When an OAuth access token expires and 6 parallel API calls receive HTTP 401 simultaneously, what is the cleanest Swift concurrency pattern to prevent token-refresh storms?',
      options: [
        'Have each request independently call the refresh endpoint with a random sleep',
        'Coalesce concurrent refresh requests inside an actor holding a single activeRefresh Task',
        'Log the user out immediately on any 401',
        'Store the access token in UserDefaults so it never expires'
      ],
      correctIndex: 1,
      explanation: 'Sharing one in-flight refresh Task inside an actor ensures only one refresh network call executes while all 6 callers await the same fresh token.',
      topic: 'Networking & Auth'
    },
    {
      id: 'ios-quiz-6',
      prompt: 'How does SwiftUI three-step layout negotiate view sizes?',
      options: [
        'Child dictates parent frame, then parent clips all siblings',
        'Parent proposes a size, child chooses its own size, and parent places the child',
        'Constraints are solved globally via the Cassowary simplex solver',
        'Views always expand to UIScreen.main.bounds'
      ],
      correctIndex: 1,
      explanation: 'SwiftUI layout is a single-pass top-down proposal, bottom-up size choice, and top-down placement negotiation.',
      topic: 'SwiftUI Layout'
    },
    {
      id: 'ios-quiz-7',
      prompt: 'Where should an iOS app store OAuth refresh tokens and user session secrets?',
      options: [
        'UserDefaults.standard',
        'A plain JSON file in the Documents directory',
        'iOS Keychain Services with appropriate device-lock accessibility attributes',
        'Hardcoded inside Info.plist'
      ],
      correctIndex: 2,
      explanation: 'Keychain Services provides hardware-backed encrypted storage protected by iOS device-lock policies, unlike unencrypted UserDefaults or plain files.',
      topic: 'Security & Persistence'
    },
    {
      id: 'ios-quiz-8',
      prompt: 'In an offline-first social feed, why should you store server_liked separately from local_liked_override in SQLite?',
      options: [
        'SQLite does not support boolean columns',
        'So a background feed refresh never overwrites an unsynced local like sitting in the Outbox queue',
        'To double the size of the database file',
        'Because SwiftUI cannot bind to a single boolean'
      ],
      correctIndex: 1,
      explanation: 'Separating confirmed server state from pending local overrides prevents stale network responses from clobbering optimistic user actions before outbox sync completes.',
      topic: 'Offline-First Design'
    }
  ]
};
