import type { TrackCatalog } from '../../shared/suiteTypes';

export const SYSTEMS_TRACK: TrackCatalog = {
  id: 'systems',
  name: 'Systems Design',
  shortName: 'Systems',
  tagline: 'Architect resilient, low-latency distributed systems from first principles.',
  description:
    'Master networking protocols, storage engines, distributed coordination, and real-world system design case studies with interactive architecture diagrams and trade-off walkthroughs.',
  lessons: [
    {
      id: 'sys-01-client-server-protocols',
      trackId: 'systems',
      moduleGroup: 'Networking & Architecture',
      order: 1,
      title: 'Client-Server Model & Network Protocols (TCP, HTTP/2, WebSockets)',
      durationLabel: '18 min',
      summary:
        'Understand how requests travel from browsers and mobile clients to backend fleets across IP, TCP, TLS, HTTP/2, and bidirectional WebSockets.',
      diagram: {
        title: 'Client-Server Protocol Stack & Connection Flow',
        nodes: [
          { id: 'client', label: 'Web / Mobile Client', sublabel: 'DNS + TLS 1.3', x: 60, y: 140, kind: 'client' },
          { id: 'edge', label: 'Edge Proxy', sublabel: 'HTTP/2 & WS Termination', x: 250, y: 140, kind: 'gateway' },
          { id: 'api', label: 'API Service', sublabel: 'REST / gRPC', x: 450, y: 75, kind: 'service' },
          { id: 'realtime', label: 'Realtime Hub', sublabel: 'Persistent WebSockets', x: 450, y: 210, kind: 'service' },
          { id: 'store', label: 'Primary Store', sublabel: 'ACID Persistence', x: 620, y: 140, kind: 'database' },
        ],
        edges: [
          { from: 'client', to: 'edge', label: 'TCP / TLS' },
          { from: 'edge', to: 'api', label: 'HTTP/2 Multiplex' },
          { from: 'edge', to: 'realtime', label: 'WS Upgrade' },
          { from: 'api', to: 'store', label: 'SQL' },
          { from: 'realtime', to: 'store', label: 'Read/Write' },
        ],
      },
      chapters: [
        {
          id: 'sys-01-ch1',
          title: 'DNS Resolution, TCP Handshakes & TLS 1.3',
          durationSec: 360,
          summary:
            'Trace every millisecond spent before the first application byte arrives: recursive DNS lookup, TCP three-way handshake, and TLS 1.3 key exchange.',
          keyPoints: [
            'DNS resolves human-readable hostnames to routable IPv4 or IPv6 addresses, cached by TTL across resolvers.',
            'TCP guarantees ordered, lossless byte delivery using sequence numbers, ACKs, and congestion control.',
            'TLS 1.3 reduces handshake latency to 1-RTT (and 0-RTT for resumed sessions) while encrypting payloads in transit.',
          ],
          codeSnippet: {
            language: 'http',
            code: `# Inspect DNS, TCP connect, TLS handshake, and TTFB timings
curl -w "dns: %{time_namelookup}s\\ntcp: %{time_connect}s\\ntls: %{time_appconnect}s\\nttfb: %{time_starttransfer}s\\n" \\
  -o /dev/null -s https://api.example.com/v1/health`,
          },
          transcript:
            'Every network request begins before your server sees a single HTTP header. First, the client checks local caches and asks a recursive DNS resolver for the IP address. Next, the kernel initiates a TCP three-way handshake: SYN, SYN-ACK, and ACK. Over public networks we layer TLS 1.3 on top, which completes authentication and key negotiation in one round trip. Knowing these round-trip costs explains why connection pooling and keep-alive matter so much at scale.',
        },
        {
          id: 'sys-01-ch2',
          title: 'HTTP/1.1 vs HTTP/2 Multiplexing & gRPC',
          durationSec: 390,
          summary:
            'Compare sequential HTTP/1.1 pipelines against binary HTTP/2 framing, header compression (HPACK), and protobuf-backed gRPC for internal microservices.',
          keyPoints: [
            'HTTP/2 multiplexes multiple concurrent streams over a single TCP connection, removing HTTP-level head-of-line blocking.',
            'HPACK compresses repetitive headers such as Authorization tokens and cookies across requests.',
            'gRPC uses HTTP/2 plus Protocol Buffers to provide strongly typed, compact service-to-service RPCs with streaming.',
          ],
          transcript:
            'Under HTTP/1.1, browsers had to open six parallel TCP connections per origin just to load assets concurrently. HTTP/2 solves this by splitting messages into binary frames tagged with stream IDs, allowing dozens of requests and responses to share one socket. Note that TCP packet loss can still stall all streams on that socket, which is why HTTP/3 moves to QUIC over UDP.',
        },
        {
          id: 'sys-01-ch3',
          title: 'Polling, Server-Sent Events & WebSockets',
          durationSec: 330,
          summary:
            'Choose the right push mechanism for real-time features by weighing connection state, firewall compatibility, and message directionality.',
          keyPoints: [
            'Short polling wastes bandwidth and CPU; long polling holds HTTP requests open until data arrives or timeout triggers.',
            'Server-Sent Events (SSE) stream unidirectional text updates over standard HTTP with built-in browser reconnection.',
            'WebSockets upgrade an HTTP connection to a full-duplex TCP frame channel ideal for chat, trading feeds, and collaborative editing.',
          ],
          transcript:
            'When clients need sub-second updates, pick the simplest protocol that fits your traffic pattern. If only the server pushes updates, such as live ticker streams or AI token generation, Server-Sent Events work seamlessly over standard HTTP load balancers. When both client and server send frequent small frames, upgrade to WebSockets and plan for stateful connection draining during deploys.',
        },
      ],
      keyTakeaways: [
        'Reuse TCP and TLS connections with keep-alive and HTTP/2 multiplexing to cut tail latency.',
        'Prefer gRPC over HTTP/2 for high-throughput internal service calls and REST/JSON for public APIs.',
        'Use SSE for server-to-client streams and WebSockets only when true bidirectional low-latency messaging is required.',
      ],
    },
    {
      id: 'sys-02-load-balancing',
      trackId: 'systems',
      moduleGroup: 'Networking & Architecture',
      order: 2,
      title: 'Load Balancing & Reverse Proxies',
      durationLabel: '16 min',
      summary:
        'Distribute incoming traffic across healthy server pools using L4 and L7 load balancers, health checks, and adaptive routing algorithms.',
      diagram: {
        title: 'L4/L7 Load Balancing Tier',
        nodes: [
          { id: 'users', label: 'Global Clients', sublabel: 'Anycast DNS', x: 55, y: 140, kind: 'client' },
          { id: 'l4', label: 'L4 Load Balancer', sublabel: 'TCP / ECMP', x: 230, y: 140, kind: 'gateway' },
          { id: 'l7', label: 'L7 Reverse Proxy', sublabel: 'Path & Header Routing', x: 420, y: 140, kind: 'gateway' },
          { id: 'app1', label: 'App Pod A', sublabel: 'Healthy (12ms)', x: 605, y: 55, kind: 'service' },
          { id: 'app2', label: 'App Pod B', sublabel: 'Healthy (14ms)', x: 605, y: 140, kind: 'service' },
          { id: 'app3', label: 'App Pod C', sublabel: 'Draining', x: 605, y: 225, kind: 'service' },
        ],
        edges: [
          { from: 'users', to: 'l4', label: 'HTTPS' },
          { from: 'l4', to: 'l7', label: 'TCP Flow' },
          { from: 'l7', to: 'app1', label: 'Least Conn' },
          { from: 'l7', to: 'app2', label: 'Least Conn' },
          { from: 'l7', to: 'app3', label: 'Drain Only' },
        ],
      },
      chapters: [
        {
          id: 'sys-02-ch1',
          title: 'Layer 4 vs Layer 7 Load Balancing',
          durationSec: 420,
          summary:
            'Understand the performance and visibility trade-offs between transport-layer packet forwarding (L4) and application-layer HTTP proxies (L7).',
          keyPoints: [
            'L4 load balancers route based on IP addresses and TCP/UDP ports without terminating TLS or inspecting payloads.',
            'L7 reverse proxies terminate TLS, inspect URLs, cookies, and headers, and support retries, canary splits, and WAF rules.',
            'High-scale architectures often stack L4 (for raw packet throughput and failover) in front of a fleet of L7 proxies.',
          ],
          transcript:
            'A Layer 4 load balancer operates on TCP and UDP metadata alone. Because it does not decrypt TLS or parse HTTP, it can forward millions of packets per second per node with minimal CPU overhead. A Layer 7 reverse proxy like Envoy or NGINX terminates TLS and understands HTTP semantics, enabling path-based routing, header injection, and smart retries on idempotent requests.',
        },
        {
          id: 'sys-02-ch2',
          title: 'Routing Algorithms, Health Checks & Graceful Draining',
          durationSec: 480,
          summary:
            'Avoid hot spots and dropped requests by pairing least-connections or Power-of-Two-Choices routing with active and passive health checks.',
          keyPoints: [
            'Round-robin works for uniform workloads, while least-connections or weighted response time handles uneven request durations.',
            'Power of Two Random Choices (P2C) picks two healthy backends at random and routes to the less loaded one, avoiding herd effects.',
            'Active health probes verify readiness endpoints, while passive outlier detection ejects backends returning elevated 5xx rates.',
          ],
          codeSnippet: {
            language: 'nginx',
            code: `upstream checkout_pool {
  least_conn;
  server 10.0.1.11:8080 max_fails=3 fail_timeout=15s;
  server 10.0.1.12:8080 max_fails=3 fail_timeout=15s;
  keepalive 64;
}`,
          },
          transcript:
            'Simple round-robin can overload a slow server if some requests take two seconds while others take ten milliseconds. Switching to least-connections or Power of Two Random Choices balances in-flight work dynamically. During deployments, always mark pods unready first so the load balancer stops sending new requests while in-flight requests finish cleanly.',
        },
      ],
      keyTakeaways: [
        'Use L4 load balancers for ultra-high packet throughput and L7 proxies for HTTP-aware routing and TLS termination.',
        'Prefer least-connections or P2C over plain round-robin when request latencies vary significantly.',
        'Combine active readiness probes with passive circuit-breaking outlier detection to isolate degraded nodes quickly.',
      ],
    },
    {
      id: 'sys-03-caching-cdns',
      trackId: 'systems',
      moduleGroup: 'Networking & Architecture',
      order: 3,
      title: 'Caching Strategies & CDNs',
      durationLabel: '20 min',
      summary:
        'Reduce database load and cut global read latency using multi-tier caches, edge CDNs, eviction policies, and stampede protection.',
      diagram: {
        title: 'Multi-Tier Cache & Edge CDN Hierarchy',
        nodes: [
          { id: 'browser', label: 'Browser Cache', sublabel: 'Cache-Control', x: 55, y: 140, kind: 'client' },
          { id: 'cdn', label: 'Edge CDN PoP', sublabel: 'Static + Edge HTML', x: 225, y: 140, kind: 'cdn' },
          { id: 'app', label: 'App Servers', sublabel: 'L1 In-Process LRU', x: 405, y: 140, kind: 'service' },
          { id: 'redis', label: 'Redis Cluster', sublabel: 'L2 Shared Cache', x: 585, y: 65, kind: 'cache' },
          { id: 'db', label: 'Primary Database', sublabel: 'Source of Truth', x: 585, y: 215, kind: 'database' },
        ],
        edges: [
          { from: 'browser', to: 'cdn', label: 'Miss' },
          { from: 'cdn', to: 'app', label: 'Origin Pull' },
          { from: 'app', to: 'redis', label: 'Cache-Aside' },
          { from: 'app', to: 'db', label: 'DB Fallback' },
        ],
      },
      chapters: [
        {
          id: 'sys-03-ch1',
          title: 'Cache-Aside, Write-Through & Write-Back Patterns',
          durationSec: 420,
          summary:
            'Select the right read/write synchronization pattern between application memory, distributed Redis clusters, and durable databases.',
          keyPoints: [
            'Cache-aside (lazy loading) checks cache first, queries DB on miss, and populates cache with a TTL.',
            'Write-through updates cache and database synchronously, keeping reads fresh at the cost of extra write latency.',
            'Write-back buffers writes in cache and flushes asynchronously, boosting write throughput but risking data loss on crash.',
          ],
          codeSnippet: {
            language: 'typescript',
            code: `async function getUserProfile(userId: string) {
  const key = \`profile:\${userId}\`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);

  const profile = await db.users.findUnique({ where: { id: userId } });
  if (profile) {
    const jitter = Math.floor(Math.random() * 60);
    await redis.set(key, JSON.stringify(profile), 'EX', 300 + jitter);
  }
  return profile;
}`,
          },
          transcript:
            'Cache-aside is the workhorse of web architectures because only requested data consumes RAM and cache outages degrade performance rather than breaking writes. Always attach a TTL with random jitter so keys do not expire in unison. When data updates, prefer invalidating the cache key rather than racing concurrent write updates into Redis.',
        },
        {
          id: 'sys-03-ch2',
          title: 'Eviction Policies, Cache Stampedes & Hot Keys',
          durationSec: 420,
          summary:
            'Prevent cascading database meltdowns caused by thundering herds, cache penetration, and skewed hot keys.',
          keyPoints: [
            'LRU and LFU (or TinyLFU) evict cold keys when memory reaches capacity.',
            'Mitigate cache stampedes with single-flight request coalescing, probabilistic early expiration, or mutex locks.',
            'Defend against cache penetration (queries for non-existent IDs) using Bloom filters or short-TTL negative caching.',
          ],
          transcript:
            'If a viral product page key expires and ten thousand requests hit your servers simultaneously, all ten thousand will miss the cache and hammer the database. Request coalescing ensures only one worker queries the database while the other callers wait on the same in-flight promise. For extreme hot keys, replicate the key across multiple cache shards or hold a brief local in-memory cache.',
        },
        {
          id: 'sys-03-ch3',
          title: 'Content Delivery Networks (CDNs) & Edge Caching',
          durationSec: 360,
          summary:
            'Serve static assets, media segments, and cacheable API responses from Points of Presence close to end users.',
          keyPoints: [
            'Pull CDNs fetch from origin on first miss and honor Cache-Control headers like s-maxage and stale-while-revalidate.',
            'Content-hashed filenames (app.8f3a1c.js) allow immutable year-long caching without manual purge delays.',
            'Origin shield layers collapse regional PoP misses into a single upstream request to protect origin servers.',
          ],
          transcript:
            'Speed of light limits how fast a server in Virginia can answer a user in Tokyo. A CDN places edge caches in hundreds of cities so static bundles, images, and public API responses return in under thirty milliseconds. Pair immutable hashed asset URLs with stale-while-revalidate headers to keep latency flat even during cache refresh.',
        },
      ],
      keyTakeaways: [
        'Use cache-aside with TTL jitter as your default distributed caching pattern.',
        'Protect databases from thundering herds with single-flight coalescing and negative caching.',
        'Leverage CDN origin shields and immutable hashed asset URLs to maximize edge hit ratios.',
      ],
    },
    {
      id: 'sys-04-sql-vs-nosql',
      trackId: 'systems',
      moduleGroup: 'Data & Storage',
      order: 4,
      title: 'Relational vs NoSQL Databases',
      durationLabel: '19 min',
      summary:
        'Match data access patterns, consistency requirements, and write topologies to relational RDBMS, key-value, document, wide-column, or graph stores.',
      chapters: [
        {
          id: 'sys-04-ch1',
          title: 'ACID Guarantees & B-Tree Storage Engines',
          durationSec: 420,
          summary:
            'Explore why PostgreSQL and MySQL excel at transactional integrity, ad-hoc joins, and secondary indexing via B+Trees and WAL.',
          keyPoints: [
            'ACID transactions guarantee atomicity, consistency, isolation, and durability even across multi-row updates.',
            'Write-Ahead Logging (WAL) turns random page updates into sequential disk appends for crash recovery.',
            'B+Tree indexes keep keys sorted for fast point lookups and range scans, with predictable read performance.',
          ],
          transcript:
            'Relational databases remain the safest default for financial ledgers, order workflows, and any domain with complex relationships. Under the hood, engines like InnoDB and PostgreSQL append changes to a write-ahead log before modifying in-memory B+Tree pages. Understanding isolation levels such as Read Committed, Repeatable Read, and Serializable helps you prevent subtle race conditions like double spending.',
        },
        {
          id: 'sys-04-ch2',
          title: 'NoSQL Families & LSM-Tree Write Throughput',
          durationSec: 450,
          summary:
            'Learn when key-value, document, wide-column, and graph databases outperform relational schemas, and how LSM-Trees accelerate heavy writes.',
          keyPoints: [
            'Key-value stores (Redis, DynamoDB) deliver predictable single-digit millisecond access by primary key.',
            'Wide-column stores (Cassandra, ScyllaDB) use LSM-Trees (MemTable + SSTables) for massive append-heavy write throughput.',
            'Document stores (MongoDB) fit evolving nested aggregates when queries mostly target one root entity.',
          ],
          codeSnippet: {
            language: 'sql',
            code: `-- Wide-column partition + clustering key design (Cassandra CQL)
CREATE TABLE sensor_readings (
  device_id UUID,
  bucket_day DATE,
  recorded_at TIMESTAMP,
  temperature DOUBLE,
  PRIMARY KEY ((device_id, bucket_day), recorded_at)
) WITH CLUSTERING ORDER BY (recorded_at DESC);`,
          },
          transcript:
            'When write volume hits hundreds of thousands of events per second, random B-Tree page updates become disk-bound. Wide-column stores use Log-Structured Merge Trees: writes go to an in-memory MemTable and append-only commit log, then flush as immutable sorted SSTables that compact in the background. The trade-off is read amplification across SSTables, mitigated by Bloom filters and explicit query-driven schema design.',
        },
        {
          id: 'sys-04-ch3',
          title: 'Choosing the Right Store in System Design Interviews',
          durationSec: 270,
          summary:
            'Apply a structured decision matrix covering access patterns, schema stability, transaction scope, and scale targets.',
          keyPoints: [
            'Start with PostgreSQL unless scale, write pattern, or data topology clearly demands a specialized store.',
            'Polyglot persistence combines strengths: for example, PostgreSQL for billing, Elasticsearch for full-text search, and Redis for hot sessions.',
            'Always explain how data stays synchronized across stores using transactional outbox or CDC streams.',
          ],
          transcript:
            'Never pick NoSQL simply because an application is large. Modern relational databases scale to terabytes and tens of thousands of QPS with read replicas and partitioning. Reach for NoSQL when you need multi-region active-active writes, ultra-high append throughput, or flexible document hierarchies, and always state your consistency trade-offs explicitly.',
        },
      ],
      keyTakeaways: [
        'B+Trees optimize balanced reads and range queries; LSM-Trees optimize high-volume sequential writes.',
        'Default to relational databases for ACID transactions and evolving query patterns.',
        'Model NoSQL tables directly around known query access patterns, including time-bucketed partition keys.',
      ],
    },
    {
      id: 'sys-05-replication-sharding',
      trackId: 'systems',
      moduleGroup: 'Data & Storage',
      order: 5,
      title: 'Replication, Partitioning & Sharding',
      durationLabel: '22 min',
      summary:
        'Scale reads with replication topologies and scale writes across horizontal shards while managing lag, rebalancing, and cross-shard queries.',
      diagram: {
        title: 'Sharded Primary-Replica Storage Topology',
        nodes: [
          { id: 'router', label: 'Shard Router', sublabel: 'Hash(tenant_id)', x: 60, y: 140, kind: 'gateway' },
          { id: 's1p', label: 'Shard 1 Primary', sublabel: 'Writes (A-M)', x: 280, y: 65, kind: 'database' },
          { id: 's1r', label: 'Shard 1 Replica', sublabel: 'Async Read', x: 540, y: 65, kind: 'database' },
          { id: 's2p', label: 'Shard 2 Primary', sublabel: 'Writes (N-Z)', x: 280, y: 215, kind: 'database' },
          { id: 's2r', label: 'Shard 2 Replica', sublabel: 'Async Read', x: 540, y: 215, kind: 'database' },
        ],
        edges: [
          { from: 'router', to: 's1p', label: 'Write A-M' },
          { from: 'router', to: 's2p', label: 'Write N-Z' },
          { from: 's1p', to: 's1r', label: 'WAL Stream' },
          { from: 's2p', to: 's2r', label: 'WAL Stream' },
        ],
      },
      chapters: [
        {
          id: 'sys-05-ch1',
          title: 'Single-Leader, Multi-Leader & Leaderless Replication',
          durationSec: 480,
          summary:
            'Compare synchronous vs asynchronous replication, read-your-own-writes consistency, and quorum reads/writes (W + R > N).',
          keyPoints: [
            'Single-leader replication is simplest: all writes hit the primary, while replicas serve read traffic.',
            'Asynchronous replication lowers write latency but introduces replication lag and potential data loss on abrupt failover.',
            'Leaderless systems (Dynamo-style) write to W of N replicas and read from R of N; when W + R > N, reads overlap the latest write.',
          ],
          transcript:
            'Replication serves two goals: high availability and horizontal read scaling. With asynchronous single-leader replication, a user might update their profile and immediately refresh to see stale data from a lagging replica. Fix this by routing reads for recently modified entities to the primary, or by tracking the user session replication LSN.',
        },
        {
          id: 'sys-05-ch2',
          title: 'Horizontal Sharding Keys & Avoiding Hot Partitions',
          durationSec: 480,
          summary:
            'Partition datasets horizontally by hash or range while avoiding celebrity hot spots, scatter-gather queries, and painful resharding.',
          keyPoints: [
            'Range sharding enables efficient range scans but risks hot spots on monotonically increasing keys like timestamps.',
            'Hash sharding spreads writes evenly across shards but makes cross-shard range scans and joins expensive.',
            'Choose a shard key with high cardinality that aligns with your dominant query filter, such as tenant_id or user_id.',
          ],
          transcript:
            'Once a single database node hits its write IOPS or storage ceiling, you must shard horizontally. Choosing the shard key is the hardest decision because changing it later requires migrating terabytes live. Aim for a key that keeps single-user or single-tenant queries inside one shard, and salt extreme hot keys when one celebrity account generates disproportionate traffic.',
        },
        {
          id: 'sys-05-ch3',
          title: 'Cross-Shard Transactions & Secondary Indexes',
          durationSec: 360,
          summary:
            'Handle multi-shard workflows using the Saga pattern, local vs global secondary indexes, and unique ID generators like Snowflake.',
          keyPoints: [
            'Avoid distributed two-phase commit (2PC) on hot user paths; prefer idempotent Sagas with compensating actions.',
            'Local secondary indexes live on each shard (fast writes, scatter-gather reads); global secondary indexes partition by indexed attribute (fast reads, async updates).',
            'Generate globally unique, time-sortable 64-bit IDs using Snowflake (timestamp + worker ID + sequence).',
          ],
          transcript:
            'Sharding breaks auto-increment primary keys and cross-row foreign keys. Replace auto-increment integers with distributed 64-bit Snowflake IDs so shards generate unique, roughly time-ordered identifiers independently. For cross-shard workflows like moving funds between accounts on different shards, use a state machine or Saga with idempotency keys.',
        },
      ],
      keyTakeaways: [
        'Use read replicas before sharding; sharding adds significant operational and query complexity.',
        'Solve read-after-write anomalies by pinning post-write reads to the primary or checking replica LSN.',
        'Pick high-cardinality shard keys aligned with primary query patterns and use Sagas for cross-shard workflows.',
      ],
    },
    {
      id: 'sys-06-consistent-hashing',
      trackId: 'systems',
      moduleGroup: 'Data & Storage',
      order: 6,
      title: 'Consistent Hashing',
      durationLabel: '14 min',
      summary:
        'Minimize key remapping during cluster scaling and node failures using hash rings and virtual nodes.',
      chapters: [
        {
          id: 'sys-06-ch1',
          title: 'Why Modulo Hashing Breaks During Scaling',
          durationSec: 360,
          summary:
            'See why hash(key) % N invalidates nearly every cache entry whenever a server joins or crashes, and how a hash ring fixes it.',
          keyPoints: [
            'With modulo hashing, changing N from 10 to 11 remaps roughly 90% of keys, causing a massive cache miss storm.',
            'Consistent hashing maps both servers and keys onto a circular 0..2^32-1 ring; each key belongs to the first node clockwise.',
            'Adding or removing a node only moves K / N keys on average from its immediate clockwise neighbor.',
          ],
          transcript:
            'Imagine a ten-node Memcached cluster using hash(key) modulo 10. If one node crashes and N becomes 9, almost every key maps to a different server, triggering a database stampede. Consistent hashing places nodes on a circular hash ring. When a node leaves, only the keys owned by that node shift to the next node clockwise.',
        },
        {
          id: 'sys-06-ch2',
          title: 'Virtual Nodes & Weighted Capacity',
          durationSec: 480,
          summary:
            'Eliminate uneven ring segments and balance heterogeneous hardware by assigning multiple virtual tokens per physical server.',
          keyPoints: [
            'With few physical nodes, random ring placement creates skewed arc sizes and hot servers.',
            'Virtual nodes (vnodes) place 100 to 200 tokens per physical server around the ring, shrinking standard deviation of load below 5%.',
            'Assigning proportionally more vnodes to larger machines naturally balances heterogeneous hardware capacities.',
          ],
          codeSnippet: {
            language: 'typescript',
            code: `class ConsistentHashRing {
  private ring = new Map<number, string>();
  private sortedHashes: number[] = [];

  addNode(nodeId: string, vnodes = 100) {
    for (let i = 0; i < vnodes; i++) {
      const h = fnv1aHash(\`\${nodeId}#\${i}\`);
      this.ring.set(h, nodeId);
      this.sortedHashes.push(h);
    }
    this.sortedHashes.sort((a, b) => a - b);
  }

  getNode(key: string): string | undefined {
    if (this.sortedHashes.length === 0) return undefined;
    const target = fnv1aHash(key);
    const idx = binarySearchCeiling(this.sortedHashes, target);
    const hash = this.sortedHashes[idx % this.sortedHashes.length];
    return this.ring.get(hash);
  }
}`,
          },
          transcript:
            'Virtual nodes turn consistent hashing from a neat theory into a production workhorse used by DynamoDB, Cassandra, and Envoy. When a physical node fails, its hundred virtual tokens are scattered around the ring, so its traffic spreads evenly across all surviving nodes instead of doubling the load on one unlucky neighbor.',
        },
      ],
      keyTakeaways: [
        'Consistent hashing limits key movement to roughly K / N when cluster membership changes.',
        'Virtual nodes prevent uneven ring partitions and spread failover load evenly across remaining servers.',
        'Lookup takes O(log(V * N)) time using binary search on sorted ring hashes.',
      ],
    },
    {
      id: 'sys-07-rate-limiting-gateways',
      trackId: 'systems',
      moduleGroup: 'Scalability & Reliability',
      order: 7,
      title: 'Rate Limiting & API Gateways',
      durationLabel: '17 min',
      summary:
        'Protect downstream services from traffic spikes, noisy neighbors, and abuse using token buckets, sliding windows, and atomic Redis Lua scripts.',
      diagram: {
        title: 'Distributed API Gateway & Rate Limiter',
        nodes: [
          { id: 'client', label: 'API Consumers', sublabel: 'API Key / IP', x: 55, y: 140, kind: 'client' },
          { id: 'gw', label: 'API Gateway Fleet', sublabel: 'Auth + Rate Limit', x: 255, y: 140, kind: 'gateway' },
          { id: 'redis', label: 'Redis Rate Store', sublabel: 'Atomic Lua Scripts', x: 455, y: 65, kind: 'cache' },
          { id: 'rules', label: 'Policy Service', sublabel: 'Tier Quotas', x: 455, y: 220, kind: 'database' },
          { id: 'backend', label: 'Upstream APIs', sublabel: 'Protected Fleet', x: 620, y: 140, kind: 'service' },
        ],
        edges: [
          { from: 'client', to: 'gw', label: 'HTTPS' },
          { from: 'gw', to: 'redis', label: 'EVALSHA' },
          { from: 'gw', to: 'rules', label: 'Sync Rules' },
          { from: 'gw', to: 'backend', label: 'Allowed (200)' },
        ],
      },
      chapters: [
        {
          id: 'sys-07-ch1',
          title: 'Token Bucket, Leaky Bucket & Sliding Window Algorithms',
          durationSec: 450,
          summary:
            'Compare the burst tolerance, memory footprint, and edge-boundary behavior of the four classic rate limiting algorithms.',
          keyPoints: [
            'Token bucket refills at a steady rate up to a burst cap, making it ideal for interactive APIs with legitimate bursts.',
            'Leaky bucket smooths output to a fixed rate, protecting downstream systems that need steady pacing.',
            'Sliding window counter approximates a rolling window in O(1) memory by weighting the previous and current window counts.',
          ],
          transcript:
            'Fixed window counters are trivial to implement, but a client can send a full quota at 11:59:59 and another full quota at 12:00:01, doubling allowed throughput at the boundary. Token bucket and sliding window counter solve this cleanly in constant memory per user key.',
        },
        {
          id: 'sys-07-ch2',
          title: 'Atomic Distributed Counters & Failure Modes',
          durationSec: 450,
          summary:
            'Eliminate race conditions across gateway replicas using Redis Lua scripts and decide between fail-open and fail-closed policies.',
          keyPoints: [
            'A read-modify-write sequence from multiple gateways races without atomicity; Redis Lua scripts execute atomically on a single thread.',
            'Return HTTP 429 Too Many Requests with Retry-After and X-RateLimit-Remaining headers so SDKs back off cleanly.',
            'Choose fail-open for non-critical public reads and fail-closed for sensitive endpoints like login or password reset.',
          ],
          codeSnippet: {
            language: 'lua',
            code: `-- Atomic Redis Token Bucket script
local key = KEYS[1]
local rate = tonumber(ARGV[1])
local capacity = tonumber(ARGV[2])
local now = tonumber(ARGV[3])
local data = redis.call('HMGET', key, 'tokens', 'ts')
local tokens = tonumber(data[1]) or capacity
local last_ts = tonumber(data[2]) or now
tokens = math.min(capacity, tokens + (now - last_ts) * rate)
if tokens < 1 then return {0, tokens} end
redis.call('HMSET', key, 'tokens', tokens - 1, 'ts', now)
redis.call('EXPIRE', key, math.ceil(capacity / rate) * 2)
return {1, tokens - 1}`,
          },
          transcript:
            'Because gateway instances run in parallel, fetching a token count, decrementing in application code, and writing back allows concurrent requests to slip past the quota. Moving the refill and decrement math into a compact Redis Lua script guarantees atomic execution in under a millisecond.',
        },
      ],
      keyTakeaways: [
        'Use token bucket for burst-friendly APIs and sliding window counters for strict rolling quotas.',
        'Execute distributed counter checks atomically via Redis Lua scripts to avoid race conditions.',
        'Always expose standard HTTP 429 and Retry-After headers and define explicit fail-open vs fail-closed behavior.',
      ],
    },
    {
      id: 'sys-08-message-queues-pubsub',
      trackId: 'systems',
      moduleGroup: 'Scalability & Reliability',
      order: 8,
      title: 'Message Queues & Pub/Sub Streaming',
      durationLabel: '19 min',
      summary:
        'Decouple producers from consumers, absorb traffic spikes, and build event-driven pipelines with work queues, Kafka logs, and idempotent consumers.',
      diagram: {
        title: 'Partitioned Event Log & Consumer Groups',
        nodes: [
          { id: 'prod', label: 'Order Service', sublabel: 'Outbox Publisher', x: 55, y: 140, kind: 'service' },
          { id: 'broker', label: 'Kafka Topic', sublabel: '3 Partitions (Ordered)', x: 260, y: 140, kind: 'queue' },
          { id: 'c1', label: 'Billing Group', sublabel: 'Offset 48,210', x: 475, y: 65, kind: 'service' },
          { id: 'c2', label: 'Analytics Group', sublabel: 'Offset 48,195', x: 475, y: 215, kind: 'service' },
          { id: 'dlq', label: 'Dead Letter Queue', sublabel: 'Poison Pill Isolation', x: 625, y: 65, kind: 'queue' },
        ],
        edges: [
          { from: 'prod', to: 'broker', label: 'Key: order_id' },
          { from: 'broker', to: 'c1', label: 'Pull Batch' },
          { from: 'broker', to: 'c2', label: 'Independent Replay' },
          { from: 'c1', to: 'dlq', label: 'Max Retries' },
        ],
      },
      chapters: [
        {
          id: 'sys-08-ch1',
          title: 'Work Queues vs Append-Only Event Logs',
          durationSec: 480,
          summary:
            'Distinguish point-to-point task queues (SQS, RabbitMQ) from durable, replayable partitioned logs (Apache Kafka, Pulsar).',
          keyPoints: [
            'Work queues delete messages after consumer acknowledgement, fitting background jobs like thumbnailing or email delivery.',
            'Append-only event logs retain messages for days or weeks, allowing multiple consumer groups to read and replay independently.',
            'Partition keys guarantee strict message ordering within a partition while enabling parallel consumption across partitions.',
          ],
          transcript:
            'When an order is placed, you do not want checkout latency to depend on email servers, fraud scoring, and warehouse notifications. Publishing an event decouples those systems. Use a task queue like SQS when one worker should process each job once, and use a partitioned log like Kafka when multiple downstream teams need ordered, replayable event streams.',
        },
        {
          id: 'sys-08-ch2',
          title: 'Delivery Semantics, Idempotency & Dead Letter Queues',
          durationSec: 480,
          summary:
            'Design consumers that safely handle duplicate deliveries, poison messages, and transactional outbox publishing.',
          keyPoints: [
            'Distributed brokers realistically provide at-least-once delivery; consumers must be idempotent using deduplication keys.',
            'The transactional outbox pattern writes domain state and the outgoing event in the same DB transaction, avoiding dual-write drift.',
            'Route repeatedly failing messages to a Dead Letter Queue (DLQ) with alerts so one malformed payload does not block a partition.',
          ],
          transcript:
            'Exactly-once processing across external systems is achieved by combining at-least-once delivery with idempotent consumers. Store the processed event ID in a unique-constrained table within the same transaction as the state change. That way, if a worker crashes before committing its offset and receives the same message again, the duplicate is safely ignored.',
        },
      ],
      keyTakeaways: [
        'Use task queues for independent background jobs and partitioned logs for multi-consumer event streaming.',
        'Always design consumers for at-least-once delivery with idempotency keys.',
        'Pair the transactional outbox pattern with Dead Letter Queues to prevent lost events and blocked partitions.',
      ],
    },
    {
      id: 'sys-09-consensus-leader-election',
      trackId: 'systems',
      moduleGroup: 'Scalability & Reliability',
      order: 9,
      title: 'Leader Election & Distributed Consensus',
      durationLabel: '18 min',
      summary:
        'Coordinate cluster metadata, prevent split-brain failures, and understand Raft, quorums, and fencing tokens.',
      chapters: [
        {
          id: 'sys-09-ch1',
          title: 'CAP Theorem, PACELC & Split-Brain Prevention',
          durationSec: 420,
          summary:
            'Reason accurately about network partitions, consistency vs availability trade-offs, and why majority quorums prevent dual leaders.',
          keyPoints: [
            'During a network partition (P), a distributed data store must choose between linearizable consistency (C) and availability (A).',
            'PACELC adds that even without partitions (E), systems trade off latency (L) versus strong consistency (C).',
            'Requiring a strict majority quorum (floor(N/2) + 1) guarantees at most one partition can elect a leader.',
          ],
          transcript:
            'Network partitions are not theoretical: switches reboot, fibers get cut, and GC pauses freeze nodes for seconds. When a five-node cluster splits into groups of three and two, only the side with three nodes holds a majority quorum. The minority side steps down and refuses writes, preventing split-brain data divergence.',
        },
        {
          id: 'sys-09-ch2',
          title: 'Raft Consensus, Leases & Fencing Tokens',
          durationSec: 480,
          summary:
            'Trace how Raft elects leaders and replicates logs, and why distributed locks need monotonic fencing tokens to be safe.',
          keyPoints: [
            'Raft organizes time into numbered terms; a candidate becomes leader by winning votes from a majority with an up-to-date log.',
            'Entries are committed once replicated to a majority of followers, surviving up to (N - 1) / 2 node failures.',
            'Distributed locks based on leases can expire during a client pause; attach a monotonically increasing fencing token checked by the storage layer.',
          ],
          transcript:
            'Systems like etcd, Consul, and CockroachDB rely on Raft to maintain a strongly consistent replicated state machine. When using a lock service to coordinate external storage writes, remember that a paused process might wake up after its lease expired. Have the lock service issue an ever-increasing fencing token and let the storage engine reject any write carrying an older token.',
        },
      ],
      keyTakeaways: [
        'Run consensus clusters with an odd number of nodes (3 or 5) to maximize fault tolerance per node.',
        'Understand PACELC: even during normal operation, synchronous replication trades latency for consistency.',
        'Never trust time-based distributed leases alone for correctness; enforce monotonic fencing tokens at the storage tier.',
      ],
    },
    {
      id: 'sys-10-observability-reliability',
      trackId: 'systems',
      moduleGroup: 'Scalability & Reliability',
      order: 10,
      title: 'Observability, SLOs & Fault Tolerance',
      durationLabel: '16 min',
      summary:
        'Operate production systems with confidence using metrics, structured logs, distributed traces, error budgets, and resilience patterns.',
      chapters: [
        {
          id: 'sys-10-ch1',
          title: 'Golden Signals, SLIs, SLOs & Error Budgets',
          durationSec: 420,
          summary:
            'Measure user experience accurately with tail latencies, error ratios, and error budgets that balance velocity against reliability.',
          keyPoints: [
            'Track the four Golden Signals: latency (p50, p95, p99), traffic, error rate, and resource saturation.',
            'SLIs are quantitative measurements; SLOs are reliability targets (such as 99.9% of requests under 250ms over 30 days).',
            'Error budgets (100% minus SLO) govern release velocity: when budget burns too fast, teams freeze features and focus on stability.',
          ],
          transcript:
            'Averages hide pain. If 99% of requests finish in 20 milliseconds and 1% time out at 5 seconds, your average looks fine while your most active users suffer. Measure p95 and p99 latencies, define user-centric SLOs, and tie alerts to error budget burn rates so engineers only get paged when real users are impacted.',
        },
        {
          id: 'sys-10-ch2',
          title: 'Timeouts, Retries with Jitter, Bulkheads & Circuit Breakers',
          durationSec: 480,
          summary:
            'Stop partial failures from cascading across microservices by enforcing strict deadlines and isolating failure domains.',
          keyPoints: [
            'Every outbound network call must have an explicit timeout; propagate remaining request deadlines across service hops.',
            'Retry only idempotent operations using exponential backoff with full jitter to avoid synchronized retry storms.',
            'Circuit breakers trip open when a dependency fails repeatedly, failing fast while bulkhead thread pools isolate slow dependencies.',
          ],
          codeSnippet: {
            language: 'typescript',
            code: `// Exponential backoff with full jitter
function computeBackoffMs(attempt: number, baseMs = 100, capMs = 5000): number {
  const exponential = Math.min(capMs, baseMs * Math.pow(2, attempt));
  return Math.floor(Math.random() * exponential);
}`,
          },
          transcript:
            'Cascading failures usually start small: one downstream database slows down, callers hold threads waiting without timeouts, retries double the incoming traffic, and soon the entire gateway fleet runs out of workers. Combine strict timeouts, jittered backoff, circuit breakers, and bulkhead isolation so a single degraded subsystem degrades gracefully instead of taking down the platform.',
        },
      ],
      keyTakeaways: [
        'Monitor p95 and p99 tail latencies alongside error rate, traffic, and saturation.',
        'Always set bounded timeouts and use exponential backoff with full jitter on idempotent retries.',
        'Use circuit breakers, bulkheads, and distributed trace IDs to isolate and diagnose production incidents rapidly.',
      ],
    },
  ],
  designQuestions: [
    {
      id: 'case-social-news-feed',
      trackId: 'systems',
      title: 'Design a Distributed Social News Feed',
      difficulty: 'Hard',
      category: 'Consumer Scale & Fan-Out',
      prompt:
        'Design a globally distributed social news feed where users follow accounts, publish text and media posts, and load a ranked home timeline in under 200ms at p99.',
      clarifyingQuestions: [
        {
          question: 'How many daily active users and posts per day should we design for?',
          answer: 'Assume 100M DAU, 50M new posts per day, and an average user follows 300 accounts.',
        },
        {
          question: 'Should the timeline be strictly chronological or ML-ranked?',
          answer: 'Support hybrid ranking: fetch recent candidate posts quickly, then score and rank the top 200 candidates per request.',
        },
        {
          question: 'Are celebrity accounts with tens of millions of followers in scope?',
          answer: 'Yes. Celebrities with over 100k followers are common and must not stall post publishing.',
        },
        {
          question: 'Is eventual consistency acceptable for newly published posts?',
          answer: 'Yes, a 2 to 5 second propagation delay to followers is acceptable, while the author should see their own post immediately.',
        },
      ],
      capacityEstimates: [
        'Write QPS: 50M posts / 86,400s ~= 580 writes/sec average, ~2,000 writes/sec peak.',
        'Read QPS: 100M DAU * 10 feed refreshes/day / 86,400s ~= 11,500 reads/sec average, ~35,000 reads/sec peak.',
        'Fan-out volume: 580 posts/sec * 300 average followers ~= 174k timeline inserts/sec (excluding celebrities).',
        'Post metadata storage: 50M * 1 KB/post = 50 GB/day (~18 TB/year); media stored separately in object storage + CDN.',
        'Hot timeline cache: 100M active users * 500 post IDs * 8 bytes ~= 400 GB RAM across Redis cluster.',
      ],
      apiEndpoints: [
        'POST /v1/posts { text, mediaIds[], visibility } -> 201 { postId, createdAt }',
        'GET /v1/feed/home?cursor=<token>&limit=20 -> 200 { items[], nextCursor }',
        'POST /v1/graph/follow { targetUserId } -> 204 No Content',
        'POST /v1/media/presign { mimeType, sizeBytes } -> 200 { uploadUrl, mediaId }',
      ],
      dataModel: [
        'posts (post_id BIGINT PK, author_id BIGINT, body TEXT, media_keys JSONB, created_at TIMESTAMPTZ) sharded by post_id (Snowflake ID).',
        'follows (follower_id BIGINT, followee_id BIGINT, created_at TIMESTAMPTZ) stored in dual-indexed graph store for fast follower/followee lookups.',
        'home_timeline:<user_id> in Redis Sorted Set (score = timestamp/Snowflake ID, member = post_id, trimmed to latest 800 entries).',
        'celebrity_posts:<author_id> in Redis Sorted Set for pull-on-read merging of high-fanout accounts.',
      ],
      architectureDiagram: {
        title: 'Hybrid Fan-Out News Feed Architecture',
        nodes: [
          { id: 'client', label: 'Mobile / Web App', sublabel: 'Cursor Pagination', x: 50, y: 145, kind: 'client' },
          { id: 'gw', label: 'API Gateway', sublabel: 'Auth + Rate Limit', x: 205, y: 145, kind: 'gateway' },
          { id: 'postSvc', label: 'Post Service', sublabel: 'Write Path', x: 375, y: 60, kind: 'service' },
          { id: 'feedSvc', label: 'Feed Service', sublabel: 'Merge + Rank', x: 375, y: 230, kind: 'service' },
          { id: 'queue', label: 'Fan-Out Queue', sublabel: 'Kafka Topic', x: 535, y: 60, kind: 'queue' },
          { id: 'redis', label: 'Timeline Cache', sublabel: 'Redis Sorted Sets', x: 535, y: 155, kind: 'cache' },
          { id: 'db', label: 'Post & Graph DB', sublabel: 'Sharded Storage', x: 635, y: 245, kind: 'database' },
        ],
        edges: [
          { from: 'client', to: 'gw', label: 'HTTPS' },
          { from: 'gw', to: 'postSvc', label: 'POST /posts' },
          { from: 'gw', to: 'feedSvc', label: 'GET /feed' },
          { from: 'postSvc', to: 'queue', label: 'Publish Event' },
          { from: 'queue', to: 'redis', label: 'Fan-Out Write' },
          { from: 'feedSvc', to: 'redis', label: 'Read + Merge' },
          { from: 'feedSvc', to: 'db', label: 'Hydrate Posts' },
        ],
      },
      walkthroughChapters: [
        {
          id: 'case-feed-ch1',
          title: 'Write Path & Hybrid Fan-Out Strategy',
          durationSec: 420,
          summary:
            'Combine fan-out-on-write for regular users with fan-out-on-read for celebrity accounts to avoid hot write storms.',
          keyPoints: [
            'When a regular user posts, Post Service persists to the sharded Post DB and publishes an event to Kafka.',
            'Fan-out workers look up active followers and push the post ID into each follower Redis Sorted Set.',
            'If the author exceeds 100k followers, skip fan-out-on-write and append only to the author celebrity cache.',
          ],
          transcript:
            'Pure fan-out-on-write breaks when an account with 40 million followers posts, saturating Kafka and Redis for minutes. Pure fan-out-on-read makes every timeline load query hundreds of authors. The hybrid approach pushes regular posts to follower timelines asynchronously and merges followed celebrity posts dynamically during the read request.',
        },
        {
          id: 'case-feed-ch2',
          title: 'Read Path, Hydration & Ranking Pipeline',
          durationSec: 420,
          summary:
            'Assemble, deduplicate, hydrate, and rank candidate posts within a 200ms latency budget.',
          keyPoints: [
            'Feed Service fetches precomputed post IDs from home_timeline:<user_id> plus recent IDs from followed celebrities.',
            'A ranking service scores the merged candidate pool using engagement signals, recency, and affinity features.',
            'Batch-hydrate only the top 20 post objects and author profiles from cache/DB, returning a stable opaque cursor.',
          ],
          transcript:
            'Storing only 8-byte post IDs in Redis keeps RAM overhead low and ensures edits or deletes reflect immediately during hydration. For inactive users whose timeline cache was evicted, fall back to rebuilding the timeline on demand from recent followee posts.',
        },
        {
          id: 'case-feed-ch3',
          title: 'Media Offloading & Failure Isolation',
          durationSec: 300,
          summary:
            'Keep heavy binary uploads off API servers and degrade gracefully if ranking or cache clusters experience issues.',
          keyPoints: [
            'Clients upload images and video directly to object storage using short-lived pre-signed URLs and serve them via CDN.',
            'If the ML ranker times out past 60ms, fall back to reverse-chronological ordering without failing the feed.',
            'Mute, block, and privacy filters execute at read time so visibility changes take effect immediately.',
          ],
          transcript:
            'Never proxy multi-megabyte media uploads through stateless API pods. Pre-signed URLs offload bandwidth to object storage while asynchronous transcoding workers generate responsive thumbnails and HLS video renditions.',
        },
      ],
      tradeoffs: [
        'Hybrid fan-out adds routing complexity compared to pure push or pull, but eliminates celebrity write amplification while keeping read latency low.',
        'Caching post IDs instead of full post JSON saves 10x memory and avoids stale edits, at the cost of an extra batch hydration hop.',
        'Skipping inactive users during fan-out cuts Redis writes dramatically, requiring a cold-start rebuild when dormant users return.',
        'Cursor-based pagination prevents duplicate or skipped items when new posts arrive, unlike offset-based pagination.',
      ],
    },
    {
      id: 'case-cloud-file-sync',
      trackId: 'systems',
      title: 'Design Cloud File Storage & Sync',
      difficulty: 'Hard',
      category: 'Storage & Sync Systems',
      prompt:
        'Design a cloud file storage and cross-device synchronization platform (like Dropbox or Google Drive) supporting large files, delta sync, version history, and offline edits.',
      clarifyingQuestions: [
        {
          question: 'What is the maximum file size and target user base?',
          answer: 'Support files up to 50 GB for 50M total users (10M DAU) with average 200 files synced per active user.',
        },
        {
          question: 'Do we need block-level delta sync or full-file re-uploads?',
          answer: 'Block-level delta sync is required so editing a 2 GB file only uploads modified chunks.',
        },
        {
          question: 'How should concurrent offline edits from two devices be resolved?',
          answer: 'Preserve both versions without silent data loss by creating a conflicted copy for the later writer.',
        },
        {
          question: 'Should files be encrypted and deduplicated?',
          answer: 'Encrypt in transit (TLS) and at rest (AES-256), and deduplicate identical chunks using content hashing.',
        },
      ],
      capacityEstimates: [
        'Daily uploads: 10M DAU * 5 file changes/day = 50M sync operations/day (~580 ops/sec average, ~2,500 peak).',
        'Chunk size: 4 MB fixed or content-defined chunks; average delta uploads ~1 to 2 chunks per edit.',
        'Storage footprint: 50M users * 2 GB average used = 100 PB raw (reduced by ~30% with cross-version chunk deduplication).',
        'Metadata DB: 10B file rows + 50B version/chunk mappings (~15 TB structured metadata, sharded by workspace_id).',
      ],
      apiEndpoints: [
        'POST /v1/files/commit { fileId, parentVersion, chunkHashes[], fileHash } -> 200 { newVersion } | 409 Conflict',
        'POST /v1/chunks/check { hashes[] } -> 200 { missingHashes[], uploadUrls{} }',
        'GET /v1/sync/delta?cursor=<seq> -> 200 { changes[], nextCursor }',
        'WS /v1/notifications -> Server push when another device commits a new workspace sequence',
      ],
      dataModel: [
        'files (file_id UUID PK, workspace_id UUID, path TEXT, latest_version INT, is_deleted BOOL, updated_at TIMESTAMPTZ).',
        'file_versions (file_id UUID, version INT, chunk_list JSONB, size_bytes BIGINT, checksum TEXT, created_by UUID).',
        'chunks (chunk_hash CHAR(64) PK, object_key TEXT, size_bytes INT, ref_count BIGINT) stored in immutable object storage.',
        'sync_log (workspace_id UUID, seq BIGINT, file_id UUID, version INT, op_type TEXT) for ordered delta polling.',
      ],
      architectureDiagram: {
        title: 'Chunked Cloud Storage & Cross-Device Sync',
        nodes: [
          { id: 'desktop', label: 'Desktop Sync Client', sublabel: 'Watcher + Chunker', x: 50, y: 145, kind: 'client' },
          { id: 'gw', label: 'Sync API Gateway', sublabel: 'Auth + Routing', x: 215, y: 145, kind: 'gateway' },
          { id: 'blockSvc', label: 'Block Service', sublabel: 'Dedup + Presign', x: 395, y: 60, kind: 'service' },
          { id: 'metaSvc', label: 'Metadata Service', sublabel: 'OCC Version Commit', x: 395, y: 230, kind: 'service' },
          { id: 'objStore', label: 'Object Storage', sublabel: 'Immutable 4MB Chunks', x: 585, y: 60, kind: 'cdn' },
          { id: 'metaDb', label: 'Metadata DB', sublabel: 'ACID Sharded SQL', x: 585, y: 165, kind: 'database' },
          { id: 'notify', label: 'Sync Notify Hub', sublabel: 'Long Poll / WS', x: 585, y: 255, kind: 'queue' },
        ],
        edges: [
          { from: 'desktop', to: 'gw', label: 'Delta Check' },
          { from: 'gw', to: 'blockSvc', label: 'Missing Chunks' },
          { from: 'gw', to: 'metaSvc', label: 'Commit Version' },
          { from: 'desktop', to: 'objStore', label: 'Direct PUT Chunk' },
          { from: 'metaSvc', to: 'metaDb', label: 'CAS Version' },
          { from: 'metaSvc', to: 'notify', label: 'Broadcast Seq' },
        ],
      },
      walkthroughChapters: [
        {
          id: 'case-sync-ch1',
          title: 'Client Chunking, Deduplication & Resumable Uploads',
          durationSec: 420,
          summary:
            'Split files into content-addressed chunks so edits upload minimal bytes and interrupted transfers resume cleanly.',
          keyPoints: [
            'The desktop agent watches the local filesystem, splits modified files into ~4 MB chunks, and hashes each with SHA-256.',
            'Before uploading, the client calls /chunks/check so already-stored chunks are skipped entirely.',
            'Missing chunks upload directly to object storage in parallel via pre-signed URLs with checksum verification.',
          ],
          transcript:
            'Content-addressed chunking solves three hard problems at once: delta sync, resumable uploads, and instant version history. Because every chunk is immutable and identified by its SHA-256 hash, retrying an interrupted upload is naturally idempotent and rolling back to an earlier file version simply points metadata at the prior chunk list.',
        },
        {
          id: 'case-sync-ch2',
          title: 'Atomic Metadata Commits & Conflict Resolution',
          durationSec: 390,
          summary:
            'Use optimistic concurrency control (OCC) on file versions to guarantee atomic visibility and safe offline conflict handling.',
          keyPoints: [
            'Metadata commits only happen after all referenced chunks exist in object storage.',
            'The server checks expected parentVersion in a single ACID transaction; mismatches return HTTP 409 Conflict.',
            'On conflict, the client downloads the remote version and saves its own local edits as a timestamped conflicted copy.',
          ],
          transcript:
            'Separating the data plane (object storage) from the control plane (ACID metadata database) keeps commits fast and atomic. Other devices never observe half-uploaded files because the new file version only becomes visible when the metadata commit succeeds and appends a new entry to the workspace sync log.',
        },
        {
          id: 'case-sync-ch3',
          title: 'Multi-Device Delta Notification & Garbage Collection',
          durationSec: 330,
          summary:
            'Push lightweight invalidation signals to connected devices and reclaim unreferenced chunks safely in the background.',
          keyPoints: [
            'Connected clients maintain a lightweight WebSocket or long-poll channel subscribed to their workspace ID.',
            'Notifications carry only the latest sequence number; clients pull exact diffs from /sync/delta using their local cursor.',
            'Deferred mark-and-sweep garbage collection deletes unreferenced chunks after a retention grace window to prevent race conditions.',
          ],
          transcript:
            'Never push full file payloads over the notification channel. Pushing a tiny sequence number keeps the notification hub cheap and lets offline devices catch up reliably using the exact same cursor-based delta API when they reconnect.',
        },
      ],
      tradeoffs: [
        'Content-defined chunking (Rabin fingerprinting) handles byte insertions better than fixed 4 MB blocks, at higher client CPU cost.',
        'Cross-user chunk deduplication saves storage but introduces side-channel security risks; scoping dedup per tenant or workspace is safer.',
        'Creating conflicted copies avoids silent data loss for binary files, whereas operational transforms or CRDTs are needed for live collaborative docs.',
        'Cold storage tiering cuts costs for old file versions while increasing restore latency for historical rollbacks.',
      ],
    },
    {
      id: 'case-stock-order-matcher',
      trackId: 'systems',
      title: 'Design a Low-Latency Stock Order Matcher',
      difficulty: 'Very Hard',
      category: 'FinTech & Ultra-Low Latency',
      prompt:
        'Design the core order routing and matching engine for a stock exchange capable of matching 100,000 orders per second per symbol group with sub-millisecond deterministic execution and strict auditability.',
      clarifyingQuestions: [
        {
          question: 'Which order types and matching priority rules must be supported?',
          answer: 'Support Limit, Market, and Cancel orders using strict Price-Time Priority (FIFO at each price level).',
        },
        {
          question: 'What latency and durability targets apply?',
          answer: 'Matching engine p99 under 500 microseconds, with zero lost acknowledged orders and full deterministic replay.',
        },
        {
          question: 'Are pre-trade risk checks required before orders reach the book?',
          answer: 'Yes. Validate buying power, position limits, and fat-finger price collars before accepting orders.',
        },
      ],
      capacityEstimates: [
        'Throughput: 100k orders/sec per matching partition; 1M+ orders/sec exchange-wide across symbol partitions.',
        'Market data fan-out: 500k+ order book delta updates/sec broadcast via multicast or low-latency WebSockets.',
        'Memory per symbol order book: ~50k active resting orders * 128 bytes ~= 6.4 MB (fits comfortably in CPU L3 cache).',
        'Journal write throughput: 100k orders/sec * 128 bytes ~= 12.8 MB/sec sequential append per partition.',
      ],
      apiEndpoints: [
        'FIX / Binary TCP: NewOrderSingle { clientOrderId, symbol, side, priceTicks, qty, tif }',
        'FIX / Binary TCP: OrderCancelRequest { clientOrderId, origOrderId, symbol }',
        'UDP Multicast / WS: MarketDataIncrementalRefresh { seq, symbol, side, priceTicks, deltaQty }',
        'REST (Post-Trade): GET /v1/executions?accountId=<id>&fromSeq=<n>',
      ],
      dataModel: [
        'OrderBook (in-memory): Bid max-heap / sorted map + Ask min-heap / sorted map, each price level holding an intrusive doubly linked list of resting orders.',
        'OrderIndex (in-memory hash map): order_id -> pointer to order node for O(1) cancel and modify.',
        'SequencedInputLog (append-only): (seq_num BIGINT, timestamp_ns BIGINT, msg_type, payload_bytes) replicated to hot standby.',
        'ExecutionLedger (durable SQL/OLAP): (trade_id, buy_order_id, sell_order_id, symbol, price_ticks, qty, matched_at_ns).',
      ],
      architectureDiagram: {
        title: 'Deterministic Single-Threaded Matching Architecture',
        nodes: [
          { id: 'traders', label: 'Trading Gateways', sublabel: 'FIX / Binary Protocol', x: 50, y: 145, kind: 'client' },
          { id: 'risk', label: 'Pre-Trade Risk', sublabel: 'Balance & Collars', x: 205, y: 145, kind: 'gateway' },
          { id: 'seq', label: 'Sequencer Log', sublabel: 'Total Order Ring', x: 365, y: 145, kind: 'queue' },
          { id: 'engine', label: 'Matching Engine', sublabel: 'Pinned Single Thread', x: 525, y: 70, kind: 'service' },
          { id: 'standby', label: 'Hot Standby', sublabel: 'Deterministic Replay', x: 525, y: 225, kind: 'service' },
          { id: 'md', label: 'Market Data Feed', sublabel: 'L2/L3 Delta Stream', x: 635, y: 145, kind: 'cdn' },
        ],
        edges: [
          { from: 'traders', to: 'risk', label: 'Order' },
          { from: 'risk', to: 'seq', label: 'Validated' },
          { from: 'seq', to: 'engine', label: 'Seq Event' },
          { from: 'seq', to: 'standby', label: 'Mirror Stream' },
          { from: 'engine', to: 'md', label: 'Trades & Book' },
        ],
      },
      walkthroughChapters: [
        {
          id: 'case-match-ch1',
          title: 'Single-Threaded Mechanical Sympathy & Order Book Structures',
          durationSec: 450,
          summary:
            'Eliminate lock contention and GC pauses by partitioning by symbol and running each matching engine on a pinned thread.',
          keyPoints: [
            'Partition symbols across independent matching shards so each shard runs single-threaded with zero mutexes.',
            'Store prices as integer ticks (never floating point) and pre-allocate order objects in ring buffers to avoid GC.',
            'Maintain a hash map from order_id to doubly linked list node for O(1) cancellations and O(1) FIFO matching at best bid/ask.',
          ],
          transcript:
            'Trying to parallelize matching for a single stock with locks slows execution down due to cache-line bouncing and context switches. Instead, partition by symbol and run one deterministic event loop pinned to an isolated CPU core. Using intrusive doubly linked lists at each price level makes inserting, matching, and cancelling orders constant time.',
        },
        {
          id: 'case-match-ch2',
          title: 'Sequencing, Deterministic Replay & Hot Standby Failover',
          durationSec: 420,
          summary:
            'Guarantee zero lost trades and sub-second failover using a replicated input sequencer and event sourcing.',
          keyPoints: [
            'Every validated order receives a strict monotonic sequence number before reaching the matching engine.',
            'A hot standby consumes the exact same sequenced input stream, maintaining an identical in-memory order book.',
            'Because matching is 100% deterministic, replaying the sequenced log from start of day reproduces every trade identically.',
          ],
          transcript:
            'Event sourcing shines in financial exchanges. By recording every inbound command in a replicated sequenced log before matching, we eliminate database I/O from the critical path. Both the primary and hot standby process the exact same stream; if the primary fails, the standby already holds the exact book state and takes over output publishing.',
        },
        {
          id: 'case-match-ch3',
          title: 'Market Data Dissemination & Clearing Isolation',
          durationSec: 330,
          summary:
            'Broadcast low-latency order book deltas to subscribers while offloading settlement and reporting asynchronously.',
          keyPoints: [
            'Publish compact binary book deltas over a separate market data bus so slow subscribers never backpressure matching.',
            'Subscribers detect dropped UDP packets via sequence gaps and recover via snapshot + delta replay.',
            'Post-trade clearing, regulatory audit trails, and portfolio updates consume execution events asynchronously.',
          ],
          transcript:
            'The matching engine must never wait for downstream consumers. It emits execution and book-delta events into lock-free ring buffers, where dedicated publisher threads broadcast market data and persist clearing records to durable relational storage.',
        },
      ],
      tradeoffs: [
        'Single-threaded matching per symbol shard maximizes L1/L3 cache locality and eliminates locks, but requires careful symbol partitioning to balance hot tickers.',
        'Keeping the entire order book in RAM yields microsecond latency, relying on replicated append-only journals and periodic snapshots for durability.',
        'Integer tick pricing prevents floating-point rounding bugs at the cost of per-symbol tick-size metadata management.',
        'Synchronous replication to hot standby adds ~50-150 microseconds of network RTT but ensures zero data loss on primary hardware failure.',
      ],
    },
    {
      id: 'case-distributed-rate-limiter',
      trackId: 'systems',
      title: 'Design a Distributed Rate Limiter & API Gateway',
      difficulty: 'Medium',
      category: 'Edge & Traffic Control',
      prompt:
        'Design a globally distributed API Gateway and rate limiting platform enforcing per-user, per-API-key, and per-route quotas across 200+ edge nodes with under 5ms added latency.',
      clarifyingQuestions: [
        {
          question: 'What scale of incoming requests and unique quota keys must we handle?',
          answer: '1M requests/sec globally across 10M active API keys and 5,000 configurable rate limit rules.',
        },
        {
          question: 'Do we need strict global accuracy or is bounded slight over-admission acceptable?',
          answer: 'Strict enforcement within a region, and up to 2 to 5% bounded drift across continents to keep latency under 5ms.',
        },
        {
          question: 'How quickly should updated quota rules propagate to edge gateways?',
          answer: 'Within 10 seconds of saving a rule change in the control plane.',
        },
      ],
      capacityEstimates: [
        'Global request volume: 1M RPS across 10 regions (~100k RPS per region).',
        'Redis memory: 10M active keys * 64 bytes per token bucket state ~= 640 MB per regional cluster (easily fits in RAM).',
        'Rule payload size: 5,000 rules * 500 bytes ~= 2.5 MB, cached fully in-memory on every gateway node.',
        'Latency budget: < 1ms local rule evaluation + < 2ms regional Redis Lua check = ~3ms p99 overhead.',
      ],
      apiEndpoints: [
        'Proxy Plane: ANY /api/* (injects X-RateLimit-Limit, X-RateLimit-Remaining, Retry-After on 429)',
        'Control Plane: PUT /admin/v1/policies/{policyId} { keyType, ratePerSec, burst, failureMode }',
        'Internal Sync: gRPC WatchPolicies(lastRevision) -> stream PolicyDelta',
      ],
      dataModel: [
        'policies (policy_id UUID, route_pattern TEXT, tier TEXT, rate_per_sec INT, burst_cap INT, fail_mode TEXT, version BIGINT).',
        'Redis Hash rl:{policy_id}:{client_id} -> { tokens: float, last_refill_ms: int } with TTL = 2 * (burst / rate).',
        'Local gateway cache: in-memory token batch reservation { local_tokens: int, expires_at: int } for ultra-hot keys.',
      ],
      architectureDiagram: {
        title: 'Multi-Region API Gateway & Rate Limiter',
        nodes: [
          { id: 'clients', label: 'Global Clients', sublabel: 'Anycast Edge', x: 50, y: 145, kind: 'client' },
          { id: 'gw', label: 'Envoy Gateway', sublabel: 'Local Rules + Batch', x: 225, y: 145, kind: 'gateway' },
          { id: 'rlSvc', label: 'Rate Limit Svc', sublabel: 'gRPC / Local Agent', x: 410, y: 70, kind: 'service' },
          { id: 'redis', label: 'Regional Redis', sublabel: 'Lua Token Bucket', x: 595, y: 70, kind: 'cache' },
          { id: 'ctrl', label: 'Policy Control DB', sublabel: 'Config Broadcast', x: 410, y: 225, kind: 'database' },
          { id: 'upstream', label: 'Backend Services', sublabel: 'Protected APIs', x: 595, y: 225, kind: 'service' },
        ],
        edges: [
          { from: 'clients', to: 'gw', label: 'HTTPS' },
          { from: 'gw', to: 'rlSvc', label: 'Check Quota' },
          { from: 'rlSvc', to: 'redis', label: 'Atomic Lua' },
          { from: 'ctrl', to: 'gw', label: 'Push Rules' },
          { from: 'gw', to: 'upstream', label: 'Forward 200' },
        ],
      },
      walkthroughChapters: [
        {
          id: 'case-rl-ch1',
          title: 'Regional Redis Sharding & Atomic Token Buckets',
          durationSec: 360,
          summary:
            'Keep latency under 3ms by placing Redis clusters in each region and executing token bucket math atomically.',
          keyPoints: [
            'Each gateway evaluates route matching against its local in-memory rule table in microseconds.',
            'Regional Redis clusters are sharded by client_id using consistent hashing so each shard handles a slice of traffic.',
            'Atomic Lua scripts refill tokens based on Redis server time and decrement in a single network round trip.',
          ],
          transcript:
            'Making a cross-continent network call to check a rate limit would add 100 milliseconds to every API request. Instead, keep rate limit state regional and synchronize quota usage asynchronously across regions only for globally shared accounts.',
        },
        {
          id: 'case-rl-ch2',
          title: 'Local Token Batching for Hot Keys & DDoS Protection',
          durationSec: 360,
          summary:
            'Prevent a single abusive client or high-volume partner from saturating a Redis shard.',
          keyPoints: [
            'For high-throughput keys, gateways reserve small batches (e.g., 20 tokens) from Redis and decrement locally.',
            'Once a key is denied, cache a short 500ms local block flag on the gateway to drop flood traffic without hitting Redis.',
            'Emit sampled metrics to observability pipelines so ops teams can spot quota exhaustion or attacks in real time.',
          ],
          transcript:
            'During a credential stuffing attack or misconfigured retry loop, one client can send 50,000 requests per second. Caching a brief negative decision locally at the edge drops those requests in memory and shields Redis from overload.',
        },
        {
          id: 'case-rl-ch3',
          title: 'Control Plane Propagation & Failure Modes',
          durationSec: 300,
          summary:
            'Roll out quota changes safely and ensure Redis hiccups never cause an unintended platform-wide outage.',
          keyPoints: [
            'Control plane pushes versioned policy snapshots over gRPC streams with ETag fallback polling.',
            'Support per-route fail-open (default for revenue APIs) and fail-closed (for auth or billing endpoints).',
            'Support shadow mode so teams can test new stricter rate limits and inspect simulated 429s before enforcing.',
          ],
          transcript:
            'Never deploy a strict new rate limit blind. Shadow mode evaluates the exact same Lua script and logs hypothetical rejections without blocking traffic, giving product teams confidence before flipping enforcement on.',
        },
      ],
      tradeoffs: [
        'Regional counters with async global sync keep latency under 5ms but allow minor temporary burst overruns across continents.',
        'Local token batching cuts Redis QPS by 10x for heavy callers, trading slightly coarser burst granularity.',
        'Fail-open protects availability during cache outages while temporarily exposing backends to unthrottled load.',
      ],
    },
    {
      id: 'case-code-deployment-pipeline',
      trackId: 'systems',
      title: 'Design a Global Code Deployment Pipeline',
      difficulty: 'Hard',
      category: 'Developer Infrastructure & CI/CD',
      prompt:
        'Design an internal global code build and deployment system that compiles commits into immutable artifacts and distributes 5 GB container/binary bundles to 200,000 servers worldwide within 5 minutes.',
      clarifyingQuestions: [
        {
          question: 'How many builds and deployments occur daily?',
          answer: '10,000 builds per day across 500 services, with peak fan-out deploying one 5 GB release to 20,000 hosts simultaneously.',
        },
        {
          question: 'What are the security and rollback requirements?',
          answer: 'All artifacts must be cryptographically signed (checksum + provenance) and support instant rollback to prior versions.',
        },
        {
          question: 'Should rollouts support canary stages and automatic halt on error spikes?',
          answer: 'Yes: progressive waves (canary 1%, 10%, 50%, 100%) with automated health gates.',
        },
      ],
      capacityEstimates: [
        'Naive fan-out bandwidth: 20,000 hosts * 5 GB = 100 TB transferred in 5 minutes (~2.7 Tbps if pulled from one origin!).',
        'With regional caches + P2P distribution: origin only sends 1 copy per region (~10 regions * 5 GB = 50 GB total egress).',
        'Artifact storage: 10,000 builds/day * 2 GB average compressed = 20 TB/day (deduplicated by container/file layers).',
        'Heartbeat state: 200k agents * 1 heartbeat / 15s ~= 13.3k status updates/sec.',
      ],
      apiEndpoints: [
        'POST /v1/builds { repo, commitSha, target } -> 202 { buildId }',
        'POST /v1/releases { serviceId, artifactDigest, rolloutStrategy } -> 201 { releaseId }',
        'POST /v1/agents/heartbeat { hostId, activeDigest, health } -> 200 { desiredDigest, trackerPeers[] }',
        'POST /v1/releases/{releaseId}/rollback -> 202 { status: "rolling_back" }',
      ],
      dataModel: [
        'artifacts (digest CHAR(64) PK, build_id UUID, manifest_json JSONB, signature TEXT, created_at TIMESTAMPTZ).',
        'releases (release_id UUID PK, service_id TEXT, digest CHAR(64), stage TEXT, status TEXT, created_by TEXT).',
        'host_state (host_id TEXT PK, region TEXT, service_id TEXT, current_digest CHAR(64), desired_digest CHAR(64), last_seen TIMESTAMPTZ).',
      ],
      architectureDiagram: {
        title: 'Global P2P & Regional Artifact Deployment Pipeline',
        nodes: [
          { id: 'git', label: 'Build Farm', sublabel: 'Reproducible Builds', x: 50, y: 145, kind: 'client' },
          { id: 'registry', label: 'Artifact Registry', sublabel: 'Signed Layers + CAS', x: 225, y: 65, kind: 'cdn' },
          { id: 'orch', label: 'Rollout Orchestrator', sublabel: 'Canary Waves + Gates', x: 225, y: 225, kind: 'service' },
          { id: 'regCache', label: 'Regional Cache', sublabel: 'Origin Shield PoP', x: 425, y: 65, kind: 'cache' },
          { id: 'tracker', label: 'P2P Tracker', sublabel: 'Rack-Aware Peers', x: 425, y: 225, kind: 'gateway' },
          { id: 'fleet', label: 'Target Host Fleet', sublabel: '200k Agents + P2P', x: 615, y: 145, kind: 'service' },
        ],
        edges: [
          { from: 'git', to: 'registry', label: 'Push Signed' },
          { from: 'orch', to: 'fleet', label: 'Desired State' },
          { from: 'registry', to: 'regCache', label: '1x / Region' },
          { from: 'regCache', to: 'fleet', label: 'Seed Chunks' },
          { from: 'fleet', to: 'tracker', label: 'Discover Peers' },
        ],
      },
      walkthroughChapters: [
        {
          id: 'case-deploy-ch1',
          title: 'Content-Addressed Artifacts & Signed Provenance',
          durationSec: 390,
          summary:
            'Build immutable, layered artifacts verified by cryptographic signatures so hosts only fetch changed chunks.',
          keyPoints: [
            'Split 5 GB bundles into content-addressed chunks or OCI layers so unchanged OS and runtime layers stay cached on hosts.',
            'Sign every manifest with an HSM-backed build key; host agents verify signatures before unpacking.',
            'Store immutable digests in a central registry backed by geo-replicated object storage.',
          ],
          transcript:
            'If every 5 GB deployment re-downloaded unchanged libraries, even fast networks would choke. Content-addressed layers mean typical code deploys only transfer 50 to 200 MB of changed application binaries, and immutable SHA-256 digests guarantee every server runs bit-for-bit identical code.',
        },
        {
          id: 'case-deploy-ch2',
          title: 'Regional Caching & Rack-Aware P2P Distribution',
          durationSec: 420,
          summary:
            'Scale artifact fan-out to 20,000 hosts in minutes by combining regional mirrors with peer-to-peer chunk sharing.',
          keyPoints: [
            'Regional caches pull each chunk once from the central registry, eliminating cross-region WAN bottlenecks.',
            'Host agents fetch chunks via BitTorrent-style P2P, prioritizing peers in the same rack or availability zone.',
            'Agents verify every downloaded chunk hash immediately against the signed manifest, neutralizing corrupted peers.',
          ],
          transcript:
            'Peer-to-peer distribution turns scale from an enemy into an ally: the more hosts download a release, the more aggregate upload bandwidth becomes available inside the datacenter. Keeping peer selection rack-aware minimizes top-of-rack and spine switch congestion.',
        },
        {
          id: 'case-deploy-ch3',
          title: 'Declarative State, Canary Waves & Instant Rollback',
          durationSec: 360,
          summary:
            'Drive rollouts with a declarative desired-state controller and automated metric health gates.',
          keyPoints: [
            'The orchestrator updates desired_digest wave by wave (1% canary -> 10% -> 50% -> 100%) rather than pushing imperative SSH commands.',
            'Between waves, an automated verifier checks error rate, p99 latency, and crash loops; anomalies trigger immediate auto-rollback.',
            'Because hosts retain the previous 2 to 3 verified bundles on local disk, rollback flips a symlink and restarts in seconds.',
          ],
          transcript:
            'Imperative push scripts fail when hosts are temporarily unreachable or rebooting. A pull-based declarative agent continuously converges local state toward desired_digest, making rollouts, retries, and instant local rollbacks reliable at 200,000-host scale.',
        },
      ],
      tradeoffs: [
        'P2P distribution slashes origin bandwidth and speeds up large fan-outs, but adds peer-discovery complexity and firewall rules inside datacenters.',
        'Retaining previous artifact bundles on local host disks consumes extra SSD space in exchange for sub-10-second rollbacks.',
        'Pull-based declarative agents handle offline hosts gracefully compared to push-based SSH/RPC orchestration, at the cost of heartbeat polling lag.',
      ],
    },
    {
      id: 'case-realtime-messaging',
      trackId: 'systems',
      title: 'Design a Real-Time Messaging Platform',
      difficulty: 'Hard',
      category: 'Real-Time Communications',
      prompt:
        'Design a global real-time messaging platform supporting 1-on-1 chats, group channels up to 500 members, online presence indicators, delivery/read receipts, and multi-device sync.',
      clarifyingQuestions: [
        {
          question: 'What scale of concurrent connections and daily messages should we target?',
          answer: '50M daily active users, 20M peak concurrent WebSocket connections, and 40B messages/day.',
        },
        {
          question: 'Must messages be strictly ordered within a conversation and persisted indefinitely?',
          answer: 'Yes: consistent per-conversation ordering and durable history across mobile, web, and desktop devices.',
        },
        {
          question: 'How should offline users receive messages?',
          answer: 'Deliver push notifications via APNs/FCM and sync missed messages when the app reconnects.',
        },
      ],
      capacityEstimates: [
        'Message throughput: 40B messages / 86,400s ~= 460k messages/sec average, ~1.2M messages/sec peak.',
        'WebSocket fleet: 20M concurrent connections / 100k sockets per tuned gateway host ~= 200 gateway nodes (+ headroom).',
        'Storage: 40B messages/day * 200 bytes average = 8 TB/day (~2.9 PB/year, compressed in wide-column storage).',
        'Presence heartbeats: 20M users * 1 ping / 30s ~= 667k heartbeats/sec.',
      ],
      apiEndpoints: [
        'WS /v1/socket (frames: send_msg, ack_delivered, ack_read, typing, heartbeat)',
        'GET /v1/conversations/{convId}/messages?beforeSeq=<n>&limit=50',
        'GET /v1/sync/inbox?sinceSeq=<n> -> 200 { conversations[], missedMessages[] }',
        'POST /v1/conversations { memberIds[], title } -> 201 { convId }',
      ],
      dataModel: [
        'messages (conversation_id BIGINT, msg_seq BIGINT, sender_id BIGINT, client_msg_id UUID, body TEXT, created_at TIMESTAMPTZ) PRIMARY KEY ((conversation_id, month_bucket), msg_seq DESC).',
        'conversation_members (conversation_id BIGINT, user_id BIGINT, last_read_seq BIGINT, muted BOOL).',
        'session_registry (Redis): user_id -> set of { device_id, gateway_node_id } with TTL refreshed by heartbeats.',
      ],
      architectureDiagram: {
        title: 'Stateful Gateway & Durable Chat Architecture',
        nodes: [
          { id: 'devices', label: 'User Devices', sublabel: 'Mobile + Web WS', x: 50, y: 145, kind: 'client' },
          { id: 'wsGw', label: 'WebSocket Fleet', sublabel: 'Stateful Connections', x: 215, y: 145, kind: 'gateway' },
          { id: 'chatSvc', label: 'Chat Router Svc', sublabel: 'Seq + Fan-Out', x: 395, y: 75, kind: 'service' },
          { id: 'presSvc', label: 'Presence Service', sublabel: 'Heartbeat TTLs', x: 395, y: 225, kind: 'service' },
          { id: 'redis', label: 'Session & Presence', sublabel: 'Redis Cluster', x: 580, y: 225, kind: 'cache' },
          { id: 'msgDb', label: 'Message Store', sublabel: 'Cassandra / Scylla', x: 580, y: 75, kind: 'database' },
          { id: 'push', label: 'Push Worker', sublabel: 'APNs / FCM', x: 635, y: 150, kind: 'queue' },
        ],
        edges: [
          { from: 'devices', to: 'wsGw', label: 'Persistent WS' },
          { from: 'wsGw', to: 'chatSvc', label: 'gRPC Frame' },
          { from: 'wsGw', to: 'presSvc', label: 'Heartbeat' },
          { from: 'chatSvc', to: 'msgDb', label: 'Persist First' },
          { from: 'chatSvc', to: 'redis', label: 'Lookup Sockets' },
          { from: 'chatSvc', to: 'push', label: 'Offline Alert' },
          { from: 'presSvc', to: 'redis', label: 'SETEX 60s' },
        ],
      },
      walkthroughChapters: [
        {
          id: 'case-chat-ch1',
          title: 'Stateful WebSocket Gateways & Session Routing',
          durationSec: 420,
          summary:
            'Maintain 20M persistent sockets across a horizontally scaled gateway fleet and route frames to every active device of a recipient.',
          keyPoints: [
            'Each WebSocket gateway registers connected user_id -> gateway_node_id mappings in a sharded Redis session registry.',
            'A user signed into phone, tablet, and laptop has three device entries so every message fans out to all active devices.',
            'Keep gateways thin: they only manage TLS, framing, and heartbeats, delegating business logic to stateless Chat Services.',
          ],
          transcript:
            'Because WebSockets are stateful, any gateway node might hold Alice while another holds Bob. When Alice sends a message, the Chat Service persists it, queries the session registry for Bob active gateway nodes, and pushes the frame over internal gRPC to those exact gateways.',
        },
        {
          id: 'case-chat-ch2',
          title: 'Message Ordering, Idempotency & Multi-Device Sync',
          durationSec: 420,
          summary:
            'Guarantee duplicate-free, strictly ordered chat timelines even across flaky mobile networks.',
          keyPoints: [
            'Clients attach a UUID client_msg_id to every send attempt so retries on dropped networks never create duplicate messages.',
            'Assign per-conversation monotonic sequence numbers (or Snowflake IDs) at the Chat Service before storing in Cassandra/ScyllaDB.',
            'When a device reconnects after being offline, it sends its last seen sequence per conversation and fetches exact gaps.',
          ],
          transcript:
            'Mobile networks drop packets constantly. Never trust client clocks for ordering. Assign sequence numbers on the server per conversation and persist to the message store before acknowledging the sender. That guarantees every device renders the exact same history.',
        },
        {
          id: 'case-chat-ch3',
          title: 'Presence Indicators & Group Chat Fan-Out',
          durationSec: 330,
          summary:
            'Avoid presence broadcast storms and keep 500-member group chats responsive.',
          keyPoints: [
            'Store online status as a Redis key with a 60-second TTL refreshed by 30-second client heartbeats.',
            'Fetch presence lazily on demand for visible chat contacts rather than broadcasting every connect/disconnect to all friends.',
            'For group chats up to 500 members, store one message copy in the conversation partition and fan out lightweight delivery pointers.',
          ],
          transcript:
            'Presence updates can easily generate more traffic than actual chat messages if broadcast eagerly. By switching to pull-on-open plus short-lived subscriptions for currently visible conversations, you cut presence fan-out traffic by an order of magnitude.',
        },
      ],
      tradeoffs: [
        'Wide-column storage (Cassandra/ScyllaDB) handles 1.2M writes/sec cleanly via LSM-Trees, but requires time-bucketed partition keys to prevent unbounded partition growth.',
        'Persist-before-deliver adds a few milliseconds to message latency but guarantees no acknowledged message is lost on crash.',
        'Lazy presence queries drastically reduce fan-out load at the cost of a slight delay before online dots update.',
      ],
    },
  ],
  glossary: [
    {
      id: 'sys-g-01',
      term: 'Latency vs Throughput',
      category: 'Networking',
      definition: 'Latency is the time to process a single request (e.g., 25ms p99), while throughput is the volume of requests processed per unit time (e.g., 50,000 RPS).',
      example: 'Batching writes increases throughput while slightly increasing per-request latency.',
    },
    {
      id: 'sys-g-02',
      term: 'Reverse Proxy',
      category: 'Networking',
      definition: 'A server positioned in front of backend instances that intercepts client requests for TLS termination, routing, compression, caching, or rate limiting.',
      example: 'Envoy and NGINX commonly act as L7 reverse proxies at the cluster edge.',
    },
    {
      id: 'sys-g-03',
      term: 'Anycast Routing',
      category: 'Networking',
      definition: 'A network addressing scheme where multiple geographically dispersed servers share the same IP address and BGP routes users to the nearest PoP.',
      example: 'Global CDNs and DNS providers use Anycast to minimize initial connection RTT.',
    },
    {
      id: 'sys-g-04',
      term: 'Head-of-Line Blocking',
      category: 'Networking',
      definition: 'A bottleneck where a delayed packet or request at the front of a queue stalls subsequent independent messages behind it.',
      example: 'HTTP/3 over QUIC eliminates TCP-level head-of-line blocking across multiplexed streams.',
    },
    {
      id: 'sys-g-05',
      term: 'Cache Stampede',
      category: 'Storage',
      definition: 'A thundering herd event where a popular cache key expires and many concurrent requests simultaneously query the backing database.',
      example: 'Mitigated with single-flight coalescing, mutex locks, or probabilistic early refresh.',
    },
    {
      id: 'sys-g-06',
      term: 'Write-Ahead Log (WAL)',
      category: 'Storage',
      definition: 'An append-only disk log where database mutations are durably recorded before modifying in-memory index pages, enabling crash recovery.',
      example: 'PostgreSQL streams WAL segments to read replicas for physical replication.',
    },
    {
      id: 'sys-g-07',
      term: 'LSM-Tree',
      category: 'Storage',
      definition: 'Log-Structured Merge Tree: a storage engine that buffers writes in memory (MemTable) and flushes immutable sorted files (SSTables) compacted in the background.',
      example: 'RocksDB, Cassandra, and ScyllaDB rely on LSM-Trees for high write throughput.',
    },
    {
      id: 'sys-g-08',
      term: 'Horizontal Sharding',
      category: 'Storage',
      definition: 'Partitioning rows of a database across multiple independent machines so each shard stores and serves a subset of the total dataset.',
      example: 'Sharding a multi-tenant SaaS database by tenant_id isolates customer write load.',
    },
    {
      id: 'sys-g-09',
      term: 'Bloom Filter',
      category: 'Storage',
      definition: 'A compact probabilistic data structure that tests set membership with zero false negatives and a tunable false positive rate.',
      example: 'SSTable readers check Bloom filters to skip disk reads for keys that do not exist.',
    },
    {
      id: 'sys-g-10',
      term: 'Consistent Hashing',
      category: 'Distributed Systems',
      definition: 'A partitioning technique mapping nodes and keys onto a hash ring so adding or removing a node remaps only K/N keys on average.',
      example: 'Distributed caches use consistent hashing with virtual nodes to rebalance traffic smoothly.',
    },
    {
      id: 'sys-g-11',
      term: 'Quorum (W + R > N)',
      category: 'Distributed Systems',
      definition: 'A replica coordination rule where write quorum W plus read quorum R exceeds total replicas N, ensuring reads observe at least one up-to-date replica.',
      example: 'With N=3, setting W=2 and R=2 tolerates one node failure while preserving strong reads.',
    },
    {
      id: 'sys-g-12',
      term: 'Eventual Consistency',
      category: 'Distributed Systems',
      definition: 'A consistency model guaranteeing that if no new updates occur to a data item, all replicas will eventually converge to the same value.',
      example: 'DNS records and social like counters commonly rely on eventual consistency.',
    },
    {
      id: 'sys-g-13',
      term: 'Linearizability',
      category: 'Distributed Systems',
      definition: 'Strong single-object consistency where every operation appears to take effect atomically at a single point between its invocation and completion.',
      example: 'Leader election leases in etcd require linearizable reads and compare-and-swap writes.',
    },
    {
      id: 'sys-g-14',
      term: 'Idempotency Key',
      category: 'Distributed Systems',
      definition: 'A client-generated unique token attached to a mutating request so retries produce the exact same state change without duplicate side effects.',
      example: 'Payment APIs require an Idempotency-Key header to prevent double-charging cards.',
    },
    {
      id: 'sys-g-15',
      term: 'Transactional Outbox',
      category: 'Distributed Systems',
      definition: 'A pattern that writes business data and outgoing event records in the same local database transaction, then relays events asynchronously to a broker.',
      example: 'Prevents dual-write inconsistencies between PostgreSQL and Kafka.',
    },
    {
      id: 'sys-g-16',
      term: 'Fencing Token',
      category: 'Distributed Systems',
      definition: 'A monotonically increasing number issued with a distributed lock so storage servers can reject stale writes from paused former lock holders.',
    },
    {
      id: 'sys-g-17',
      term: 'Circuit Breaker',
      category: 'Reliability',
      definition: 'A fault-tolerance wrapper that detects rising downstream failures and temporarily trips open to fail fast, giving the dependency time to recover.',
    },
    {
      id: 'sys-g-18',
      term: 'Bulkhead Pattern',
      category: 'Reliability',
      definition: 'Isolating resources such as thread pools or connection pools per dependency so one slow subsystem cannot exhaust capacity for unrelated features.',
    },
    {
      id: 'sys-g-19',
      term: 'Error Budget',
      category: 'Reliability',
      definition: 'The permissible amount of unreliability (100% minus SLO) over a rolling window, used to balance feature velocity against stability work.',
      example: 'A 99.9% monthly availability SLO yields an error budget of about 43.2 minutes.',
    },
    {
      id: 'sys-g-20',
      term: 'Backpressure',
      category: 'Reliability',
      definition: 'A flow-control mechanism allowing overloaded downstream consumers to signal upstream producers to slow down, drop, or buffer work safely.',
    },
  ],
  quiz: [
    {
      id: 'sys-q-01',
      prompt: 'Why does HTTP/2 still experience head-of-line blocking under packet loss on a single connection?',
      options: [
        'HTTP/2 sends headers in plain uncompressed ASCII text',
        'HTTP/2 multiplexes streams over a single TCP connection, which enforces strict byte-order delivery',
        'HTTP/2 disables TLS session resumption by default',
        'HTTP/2 cannot pipeline more than six concurrent requests',
      ],
      correctIndex: 1,
      explanation: 'HTTP/2 removes HTTP-level head-of-line blocking via binary framing, but because all streams share one TCP socket, a single dropped TCP packet stalls delivery of all streams until retransmitted. HTTP/3 solves this with QUIC over UDP.',
      topic: 'Networking',
    },
    {
      id: 'sys-q-02',
      prompt: 'Which load balancing algorithm best handles a backend pool where request processing times vary widely between 5ms and 2,000ms?',
      options: [
        'Static Round Robin',
        'Source IP Modulo Hashing',
        'Least Connections (or Power of Two Choices)',
        'DNS Round Robin with 1-hour TTL',
      ],
      correctIndex: 2,
      explanation: 'Least Connections and Power of Two Random Choices route new requests to servers with fewer active in-flight requests, preventing slow requests from piling up on one backend.',
      topic: 'Load Balancing',
    },
    {
      id: 'sys-q-03',
      prompt: 'A viral cache key expires at 12:00:00 and 15,000 concurrent requests miss Redis and overwhelm PostgreSQL. Which technique directly prevents this?',
      options: [
        'Increasing TCP keep-alive timeout',
        'Single-flight request coalescing with TTL jitter',
        'Switching from cache-aside to write-back without TTLs',
        'Removing secondary indexes on PostgreSQL',
      ],
      correctIndex: 1,
      explanation: 'Single-flight coalescing ensures only one worker queries the database for a missing key while concurrent callers share the in-flight result, and TTL jitter spreads expirations over time.',
      topic: 'Caching',
    },
    {
      id: 'sys-q-04',
      prompt: 'Why do wide-column databases like Cassandra and ScyllaDB achieve very high write throughput?',
      options: [
        'They lock the entire table in memory during writes',
        'They use LSM-Trees that append writes sequentially to a commit log and in-memory MemTable',
        'They store every column in a separate B+Tree file on disk',
        'They disable replication until midnight compaction',
      ],
      correctIndex: 1,
      explanation: 'LSM-Trees turn random writes into fast sequential appends to a commit log and in-memory MemTable, flushing sorted SSTables asynchronously.',
      topic: 'Databases',
    },
    {
      id: 'sys-q-05',
      prompt: 'In consistent hashing, what is the primary purpose of adding virtual nodes (vnodes) for each physical server?',
      options: [
        'To encrypt keys stored in the hash ring',
        'To smooth out uneven key distribution and spread failover load evenly across surviving nodes',
        'To eliminate the need for a hash function',
        'To guarantee ACID transactions across shards',
      ],
      correctIndex: 1,
      explanation: 'Virtual nodes place many tokens per physical server around the ring, drastically reducing load variance and distributing traffic across all remaining nodes if one server fails.',
      topic: 'Consistent Hashing',
    },
    {
      id: 'sys-q-06',
      prompt: 'In a leaderless database with N = 5 replicas, which write (W) and read (R) quorum pair guarantees reads overlap with the latest write?',
      options: [
        'W = 2, R = 2',
        'W = 1, R = 3',
        'W = 3, R = 3',
        'W = 2, R = 3',
      ],
      correctIndex: 2,
      explanation: 'Strong quorum overlap requires W + R > N. With N = 5, W = 3 and R = 3 gives 6 > 5 (whereas 2+3=5 does not guarantee overlap).',
      topic: 'Replication',
    },
    {
      id: 'sys-q-07',
      prompt: 'Why should distributed token-bucket rate limit checks in Redis run inside a Lua script rather than separate GET and SET calls from gateways?',
      options: [
        'Lua scripts compress HTTP response bodies automatically',
        'Lua scripts execute atomically on Redis, preventing concurrent gateways from racing past the quota',
        'Redis does not support GET and SET on hash keys',
        'Lua scripts bypass network round trips completely',
      ],
      correctIndex: 1,
      explanation: 'Running the refill calculation and token decrement inside a single Redis Lua script guarantees atomic execution without race conditions across concurrent gateway replicas.',
      topic: 'Rate Limiting',
    },
    {
      id: 'sys-q-08',
      prompt: 'How does the Transactional Outbox pattern prevent inconsistencies between a database and Apache Kafka?',
      options: [
        'It disables Kafka replication until the consumer acknowledges',
        'It writes domain state and the outgoing event row in the same local DB transaction, then relays events asynchronously',
        'It runs a global two-phase commit across all consumer microservices',
        'It stores Kafka offsets inside browser localStorage',
      ],
      correctIndex: 1,
      explanation: 'By committing domain changes and an outbox event row in a single ACID transaction, the system guarantees the event will eventually be published if and only if the database commit succeeded.',
      topic: 'Messaging',
    },
    {
      id: 'sys-q-09',
      prompt: 'In a distributed social news feed, why do large platforms use a hybrid fan-out model instead of pure fan-out-on-write?',
      options: [
        'Pure fan-out-on-write cannot store timestamps',
        'Celebrity accounts with millions of followers would cause massive write amplification and queue backlogs on every post',
        'Redis cannot store more than 100 keys per cluster',
        'Pulling posts at read time is always slower than pushing for every user',
      ],
      correctIndex: 1,
      explanation: 'Pushing a celebrity post to tens of millions of follower timelines saturates queues and caches. Hybrid fan-out pushes regular user posts on write and merges followed celebrity posts on read.',
      topic: 'System Design',
    },
    {
      id: 'sys-q-10',
      prompt: 'Why is a monotonic fencing token needed when using a lease-based distributed lock to protect writes to a storage server?',
      options: [
        'To reduce the byte size of JSON payloads',
        'To reject delayed writes from a client whose process paused past its lock lease expiration',
        'To speed up DNS resolution between microservices',
        'To convert asynchronous replication into synchronous replication',
      ],
      correctIndex: 1,
      explanation: 'A client holding a lock can experience a long GC pause and wake up after its lease expired and another client acquired the lock. Checking a monotonic fencing token at the storage layer safely rejects the stale write.',
      topic: 'Distributed Consensus',
    },
  ],
};
