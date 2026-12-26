import type { TrackCatalog } from '../../shared/suiteTypes';

export const INFRA_TRACK: TrackCatalog = {
  id: 'infra',
  name: 'Infrastructure & DevOps',
  shortName: 'Infra',
  tagline: 'Linux internals, networking protocols, Kubernetes orchestration, GitOps automation, and SRE reliability.',
  description:
    'Build and operate resilient cloud infrastructure: trace syscalls and TLS handshakes, master container isolation and Kubernetes scheduling, automate deployments with IaC and GitOps, and run disciplined incident response.',
  lessons: [
    {
      id: 'infra-linux-kernel-process',
      trackId: 'infra',
      moduleGroup: 'Systems & Networking',
      order: 1,
      title: 'Linux Kernel & Process Internals',
      durationLabel: '24 min',
      summary:
        'Understand virtual memory, the CFS/EEVDF scheduler, file descriptors, epoll I/O multiplexing, and diagnosing load spikes.',
      chapters: [
        {
          id: 'infra-ch-1-1',
          title: 'Processes, Virtual Memory, and OOM Mechanics',
          durationSec: 720,
          summary:
            'Trace how Linux manages address spaces, page cache, RSS vs VSZ, copy-on-write forks, and the kernel OOM killer.',
          keyPoints: [
            'Virtual memory (VSZ) represents reserved address space, while Resident Set Size (RSS) tracks physical RAM pages currently mapped.',
            'Linux aggressively uses free RAM as page cache for disk I/O and reclaims it automatically under memory pressure.',
            'fork() uses Copy-on-Write (CoW) so child processes share parent pages until a write triggers a page fault.',
            'When memory is exhausted, the OOM killer terminates the process with the highest oom_score, often inside a constrained cgroup.'
          ],
          codeSnippet: {
            language: 'bash',
            code: `# Inspect memory breakdown, page faults, and recent OOM kills
free -h
pidstat -r -u 1 5
dmesg -T | grep -iE "killed process|oom-killer"
cat /sys/fs/cgroup/memory.current /sys/fs/cgroup/memory.max`
          },
          transcript:
            'Many production alerts misread Linux memory graphs. High memory utilization is often healthy page cache rather than a leak. Focus on available memory, anonymous RSS growth, major page faults, and cgroup memory.events to tell the difference between normal caching and an impending OOM kill.'
        },
        {
          id: 'infra-ch-1-2',
          title: 'CPU Scheduling, Load Average, and Non-Blocking I/O',
          durationSec: 720,
          summary:
            'Interpret Linux load averages, context switches, and why epoll powers high-concurrency network servers.',
          keyPoints: [
            'Linux load average counts both runnable (R) and uninterruptible disk/NFS sleep (D) tasks, so high load with low CPU often indicates I/O stalls.',
            'Excessive voluntary or involuntary context switches degrade cache locality and inflate tail latency.',
            'epoll monitors tens of thousands of socket file descriptors in O(1) per ready event without scanning idle connections.',
            'Use strace, perf, and eBPF tools (bpftrace) to pinpoint syscall latency and kernel lock contention.'
          ],
          transcript:
            'When a host shows a load average of 30 on an 8-core box, check whether threads are burning CPU in user space or stuck in uninterruptible D state waiting on saturated storage. Combining vmstat, iostat, and perf isolates CPU versus I/O bottlenecks in minutes.'
        }
      ],
      keyTakeaways: [
        'Distinguish reclaimable page cache from anonymous RSS when investigating memory pressure.',
        'Linux load average includes uninterruptible I/O wait tasks, not just CPU-bound threads.',
        'epoll enables single-threaded or worker-pool servers to handle tens of thousands of concurrent sockets efficiently.'
      ]
    },
    {
      id: 'infra-networking-dns-tls',
      trackId: 'infra',
      moduleGroup: 'Systems & Networking',
      order: 2,
      title: 'Networking DNS & TLS Handshakes',
      durationLabel: '25 min',
      summary:
        'Follow a packet end to end across DNS resolution, TCP congestion control, TLS 1.3 handshakes, and L4/L7 load balancing.',
      chapters: [
        {
          id: 'infra-ch-2-1',
          title: 'DNS Resolution, Anycast, and TCP Handshakes',
          durationSec: 750,
          summary:
            'Trace recursive DNS caching, TTL trade-offs, BGP Anycast routing, and TCP connection lifecycle states.',
          keyPoints: [
            'DNS resolution traverses stub resolver, recursive resolver, root, TLD, and authoritative nameservers, cached according to record TTL.',
            'Short TTLs (30 to 60s) speed up failover but increase query volume and resolver latency; BGP Anycast routes users to the nearest healthy edge PoP without waiting on DNS TTL.',
            'TCP three-way handshake (SYN, SYN-ACK, ACK) establishes sequence numbers, MSS, and window scaling.',
            'High TIME_WAIT counts are normal on busy proxies; tune ephemeral port ranges and keep-alive connection pools instead of disabling TCP safety checks.'
          ],
          transcript:
            'Every millisecond before the first application byte counts. DNS lookups, TCP SYN round trips, and misconfigured connection pools compound under cross-region RTT. Persistent HTTP/2 or HTTP/3 connections paired with Anycast edge termination cut connection setup overhead dramatically.'
        },
        {
          id: 'infra-ch-2-2',
          title: 'TLS 1.3 Handshake and L4 vs L7 Load Balancing',
          durationSec: 750,
          summary:
            'Compare TLS 1.2 and TLS 1.3 round trips, certificate chain validation, and transport vs application load balancers.',
          keyPoints: [
            'TLS 1.3 completes full handshake in 1 RTT by sending key shares in ClientHello and drops legacy non-PFS ciphers.',
            'Mutual TLS (mTLS) authenticates both server and client certificates for zero-trust service-to-service traffic.',
            'L4 load balancers route on IP/TCP tuples with ultra-low overhead and preserve end-to-end TLS; L7 proxies terminate TLS to inspect HTTP paths, headers, and retries.',
            'Automate certificate rotation (ACME / cert-manager) with alerts well ahead of expiration.'
          ],
          codeSnippet: {
            language: 'bash',
            code: `# Inspect TLS 1.3 negotiation, certificate chain, and timing breakdown
curl -w "dns:%{time_namelookup}s tcp:%{time_connect}s tls:%{time_appconnect}s ttfb:%{time_starttransfer}s\n" \
  -o /dev/null -s https://api.example.com/health
openssl s_client -connect api.example.com:443 -servername api.example.com -tls1_3 </dev/null | head -n 25`
          },
          transcript:
            'TLS 1.3 cuts a full round trip from connection setup while mandating Perfect Forward Secrecy. At the edge, L4 load balancers spread raw TCP flows across fleets of L7 Envoy or NGINX proxies that terminate TLS, enforce rate limits, and route HTTP requests.'
        }
      ],
      keyTakeaways: [
        'Use BGP Anycast for fast edge failover rather than relying solely on low DNS TTLs.',
        'TLS 1.3 achieves 1-RTT handshakes with mandatory Perfect Forward Secrecy.',
        'Pair L4 load balancers for raw throughput with L7 proxies for HTTP-aware routing and mTLS.'
      ]
    },
    {
      id: 'infra-containers-oci',
      trackId: 'infra',
      moduleGroup: 'Container Orchestration',
      order: 3,
      title: 'Containers & OCI Runtimes',
      durationLabel: '22 min',
      summary:
        'Demystify containers as Linux primitives: namespaces, cgroups v2, OverlayFS image layers, and hardened distroless builds.',
      chapters: [
        {
          id: 'infra-ch-3-1',
          title: 'Namespaces, cgroups v2, and OverlayFS',
          durationSec: 660,
          summary:
            'Understand how the Linux kernel isolates container processes without hypervisor overhead.',
          keyPoints: [
            'Linux namespaces (pid, net, mnt, ipc, uts, user) isolate what a process can see.',
            'cgroups v2 enforce hierarchical limits on what a process can use (CPU quota, memory.max, pids.max, I/O weight).',
            'OverlayFS stacks read-only image layers (lowerdir) beneath a writable container layer (upperdir) using copy-on-write.',
            'containerd manages image pulls and lifecycle, delegating actual container creation to OCI runtimes like runc or sandboxed gVisor/Firecracker.'
          ],
          transcript:
            'A container is not a lightweight virtual machine; it is an ordinary Linux process wrapped in kernel namespaces and cgroups sharing the host kernel. That is why container startups take milliseconds, and why kernel-level hardening like seccomp, read-only root filesystems, and non-root UIDs are critical for multi-tenant security.'
        },
        {
          id: 'infra-ch-3-2',
          title: 'Multi-Stage Builds and Container Hardening',
          durationSec: 660,
          summary:
            'Produce minimal, reproducible, low-CVE container images for production deployment.',
          keyPoints: [
            'Use multi-stage Dockerfiles to compile binaries in a full SDK image and copy only the static binary into a distroless or scratch runtime image.',
            'Order Dockerfile instructions from least-frequently changed (OS deps, lockfiles) to most-frequently changed (app source) to maximize build cache hits.',
            'Run as a non-root user, drop all Linux capabilities (CAP_DROP: ALL), and mount the root filesystem read-only.',
            'Pin base images by immutable SHA-256 digest rather than mutable tags like :latest.'
          ],
          codeSnippet: {
            language: 'dockerfile',
            code: `FROM golang:1.23-alpine AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/server ./cmd/server

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=builder /out/server /server
USER 65532:65532
ENTRYPOINT ["/server"]`
          },
          transcript:
            'Shipping compilers, shells, and package managers into production increases image pull times and gives attackers tools if a vulnerability is exploited. Multi-stage distroless images shrink attack surface to near zero and start significantly faster during autoscaling spikes.'
        }
      ],
      keyTakeaways: [
        'Namespaces isolate visibility while cgroups v2 enforce CPU, memory, and PID quotas.',
        'Multi-stage distroless builds minimize CVE exposure and accelerate pod startup times.',
        'Always pin base images by digest and run workloads as non-root with dropped capabilities.'
      ]
    },
    {
      id: 'infra-kubernetes-scheduling',
      trackId: 'infra',
      moduleGroup: 'Container Orchestration',
      order: 4,
      title: 'Kubernetes Scheduling & Control Plane',
      durationLabel: '26 min',
      summary:
        'Trace the reconciliation loop across kube-apiserver, etcd, scheduler, and kubelet, and configure resilient workload policies.',
      chapters: [
        {
          id: 'infra-ch-4-1',
          title: 'Control Plane Architecture and Reconciliation Loops',
          durationSec: 780,
          summary:
            'Follow how declarative desired state converges through etcd watches, controllers, and the kube-scheduler.',
          keyPoints: [
            'kube-apiserver is the sole gateway to etcd, enforcing authn, authz (RBAC), admission webhooks, and optimistic concurrency via resourceVersion.',
            'Controllers run level-triggered reconciliation loops watching Informer caches rather than fragile edge-triggered scripts.',
            'kube-scheduler places pending pods in two phases: Filtering (taints, node selectors, resource fit) and Scoring (spread, affinity, bin-packing).',
            'kubelet on each node talks to the CRI runtime, CNI network plugin, and CSI storage driver to keep pods healthy.'
          ],
          transcript:
            'Kubernetes achieves resilience through level-triggered reconciliation: every controller continuously compares desired state in etcd with observed cluster reality and drives them together. If a controller crashes and restarts, it simply reads the current state and resumes converging without losing work.'
        },
        {
          id: 'infra-ch-4-2',
          title: 'Production Pod Resilience: Requests, Probes, and PDBs',
          durationSec: 780,
          summary:
            'Prevent cascading outages with proper QoS classes, graceful shutdown hooks, PodDisruptionBudgets, and topology spread.',
          keyPoints: [
            'Set CPU requests accurately for scheduling, and avoid overly tight CPU limits that trigger CFS throttling on bursty workloads; set memory requests equal to limits for Guaranteed QoS on critical stateful services.',
            'Configure startupProbe for slow-booting apps, readinessProbe to gate Service traffic, and livenessProbe cautiously to avoid restart loops during dependency outages.',
            'Add preStop sleep hooks (e.g., 5s) so kube-proxy and ingress controllers drain endpoints before the app stops accepting requests on SIGTERM.',
            'Use PodDisruptionBudgets (PDBs) and topologySpreadConstraints to maintain availability across AZs during node upgrades.'
          ],
          codeSnippet: {
            language: 'yaml',
            code: `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: payments-api-pdb
spec:
  minAvailable: 80%
  selector:
    matchLabels:
      app: payments-api`
          },
          transcript:
            'Zero-downtime Kubernetes rollouts depend on coordinated shutdown. When a pod terminates, endpoint removal in kube-proxy happens asynchronously alongside SIGTERM. Adding a short preStop hook while continuing to serve in-flight requests eliminates 502 errors during every deployment.'
        }
      ],
      keyTakeaways: [
        'Kubernetes relies on level-triggered reconciliation loops backed by etcd and Informer caches.',
        'Coordinate readiness probes, preStop hooks, and SIGTERM handlers for zero-downtime deployments.',
        'Use PodDisruptionBudgets and topology spread constraints to survive AZ failures and cluster upgrades.'
      ]
    },
    {
      id: 'infra-iac-gitops',
      trackId: 'infra',
      moduleGroup: 'Delivery & Reliability',
      order: 5,
      title: 'Infrastructure as Code & GitOps CI/CD',
      durationLabel: '22 min',
      summary:
        'Manage cloud state safely with Terraform modules, drift detection, progressive delivery, and pull-based GitOps.',
      chapters: [
        {
          id: 'infra-ch-5-1',
          title: 'Terraform State Management and Blast-Radius Isolation',
          durationSec: 660,
          summary:
            'Structure IaC repositories to avoid monolithic state lockups and catastrophic accidental destroys.',
          keyPoints: [
            'Store Terraform state remotely (S3/GCS) with encryption, versioning, and state locking to prevent concurrent corruption.',
            'Split state by environment and lifecycle boundary (networking, data stores, compute clusters) to minimize blast radius and plan times.',
            'Run automated terraform plan on pull requests and require peer review before apply in CI, never from developer laptops.',
            'Guard stateful resources (databases, KMS keys) with prevent_destroy lifecycle rules and scheduled drift detection.'
          ],
          transcript:
            'A single monolithic Terraform state file covering VPCs, databases, and 40 microservices turns every routine edit into a high-risk bottleneck. Partition state by ownership and rate of change, lock state remotely, and treat infrastructure changes with the same CI review rigor as application code.'
        },
        {
          id: 'infra-ch-5-2',
          title: 'Pull-Based GitOps and Progressive Delivery',
          durationSec: 660,
          summary:
            'Deliver software safely using Argo CD / Flux reconciliation, canary analysis, and automated rollbacks.',
          keyPoints: [
            'Pull-based GitOps agents inside the cluster reconcile desired Git manifests continuously, eliminating the need to expose cluster admin credentials to external CI runners.',
            'Promote immutable image digests across dev, staging, and prod environments via Git commits for a complete audit trail.',
            'Use canary or blue-green rollouts (Argo Rollouts / Flagger) that shift traffic incrementally (5% -> 25% -> 100%) gated on Prometheus error-rate and latency queries.',
            'Never store plaintext secrets in Git; integrate External Secrets Operator with cloud secret managers or Vault.'
          ],
          transcript:
            'Push-based CI scripts fire and forget, leaving clusters to drift whenever someone runs kubectl edit during an outage. Pull-based GitOps makes Git the single source of truth, continuously self-heals drift, and pairs naturally with metric-driven canary rollbacks.'
        }
      ],
      keyTakeaways: [
        'Partition IaC state by environment and lifecycle boundary to contain blast radius.',
        'Pull-based GitOps improves security posture and continuously reconciles configuration drift.',
        'Gate progressive canary rollouts on automated golden-signal metrics with instant rollback.'
      ]
    },
    {
      id: 'infra-sre-incident-response',
      trackId: 'infra',
      moduleGroup: 'Delivery & Reliability',
      order: 6,
      title: 'SRE Error Budgets & Incident Response',
      durationLabel: '23 min',
      summary:
        'Define meaningful SLIs and SLOs, alert on error-budget burn rates, and lead calm, blameless incident response.',
      chapters: [
        {
          id: 'infra-ch-6-1',
          title: 'SLIs, SLOs, and Multi-Window Burn-Rate Alerts',
          durationSec: 690,
          summary:
            'Align engineering velocity with reliability targets using quantitative error budgets.',
          keyPoints: [
            'SLIs measure user-perceived quality (good requests / valid requests, p99 checkout latency); SLOs set the target (e.g., 99.9% over 30 days = 43.2 minutes error budget).',
            'Page on-call engineers on symptom-based SLO burn rates rather than noisy cause-based alerts like high CPU.',
            'Multi-window burn-rate alerts (e.g., 14.4x burn over 1h AND 5m) catch acute outages rapidly while suppressing transient blips.',
            'When the error budget is exhausted, freeze non-critical feature launches and prioritize reliability remediation.'
          ],
          transcript:
            'Targeting 100% reliability is almost always the wrong engineering goal because the last fraction of a percent costs exponentially more and slows product iteration. Error budgets turn reliability from an emotional argument between product and ops into a shared, objective contract.'
        },
        {
          id: 'infra-ch-6-2',
          title: 'Incident Command and Blameless Postmortems',
          durationSec: 690,
          summary:
            'Run structured Sev-1 bridges and convert outages into durable systemic safeguards.',
          keyPoints: [
            'Separate roles during major incidents: Incident Commander (IC) coordinates, Communications Lead updates stakeholders, and Operations Leads debug and mitigate.',
            'Prioritize mitigation (rollback, traffic shift, feature-flag kill) before deep root-cause forensics.',
            'Write blameless postmortems focused on systemic contributing factors, detection gaps, and time-to-mitigate rather than individual mistakes.',
            'Track concrete action items with owners and due dates that prevent recurrence or shrink blast radius.'
          ],
          transcript:
            'During a high-severity outage, chaos compounds downtime. A clear Incident Commander keeps engineers focused on fast mitigation while shielding them from executive status pings. Afterward, blameless postmortems build psychological safety so teams surface hidden fragility instead of burying near-misses.'
        }
      ],
      keyTakeaways: [
        'Base alerts on multi-window SLO burn rates tied to user impact rather than raw host CPU.',
        'Mitigate customer impact first (rollback or fail over) before investigating deep root causes.',
        'Blameless postmortems turn incidents into prioritized systemic engineering improvements.'
      ]
    }
  ],
  designQuestions: [
    {
      id: 'infra-design-multiregion-k8s',
      trackId: 'infra',
      title: 'Multi-Region Active-Active Kubernetes Platform',
      difficulty: 'Very Hard',
      category: 'Cloud Architecture',
      prompt:
        'Design a multi-region active-active Kubernetes platform serving a global SaaS API with a 99.99% availability SLO, surviving complete single-region outages with RPO < 5 seconds and RTO < 60 seconds.',
      clarifyingQuestions: [
        {
          question: 'Should clusters span regions as one federated control plane or remain independent per region?',
          answer:
            'Independent regional clusters (cell-based shared-nothing control planes) so a single etcd corruption or bad upgrade never takes down the global fleet.'
        },
        {
          question: 'How is stateful data replicated across regions?',
          answer:
            'Stateless API pods run active-active in every region; transactional state uses a globally distributed SQL database (CockroachDB/Spanner) or regional write-leaders with sub-second async replication depending on tenant residency.'
        },
        {
          question: 'How should traffic be routed during normal operation and regional failure?',
          answer:
            'Global Anycast L4/L7 edge routes users to the nearest healthy region based on real-time synthetic and passive health checks, evacuating an unhealthy region within 30 seconds.'
        }
      ],
      capacityEstimates: [
        'Global peak traffic: 120,000 RPS distributed across 3 regions (US-East, US-West, EU-Central).',
        'Headroom requirement: N+1 regional capacity (each region sized to absorb 50% spillover traffic, i.e., 60,000 RPS/region during a single-region loss).',
        '3 clusters x 150 worker nodes (m6i.4xlarge) = 450 nodes total, with Cluster Autoscaler / Karpenter provisioning burst nodes in under 60 seconds.',
        '99.99% SLO allows only 4.3 minutes of global downtime per 30-day window.'
      ],
      apiEndpoints: [
        'GET /healthz/live -> 200 OK (local process liveness)',
        'GET /healthz/ready -> 200 OK | 503 Service Unavailable (checks local DB/cache reachability for edge drain)',
        'POST /v1/traffic/evacuate { region, drainWeightPct, reason } -> 202 Accepted (global traffic controller)'
      ],
      dataModel: [
        'ClusterRegistry (GitOps Repo): region -> { cluster_endpoint, release_wave, capacity_tier, status }',
        'TenantRoutingMap (Global Edge KV): tenant_id -> { home_region, failover_region, data_residency_policy }',
        'DistributedDB (Multi-Region SQL): Raft-replicated ranges with regional leaseholders for low-latency local reads'
      ],
      architectureDiagram: {
        title: 'Active-Active Multi-Region Kubernetes Platform',
        nodes: [
          { id: 'users', label: 'Global Clients', sublabel: '120k peak RPS', x: 40, y: 145, kind: 'client' },
          { id: 'edge', label: 'Anycast Edge + WAF', sublabel: 'Geo / Health Routing', x: 190, y: 145, kind: 'cdn' },
          { id: 'us', label: 'Region US-East K8s', sublabel: 'Ingress + API Pods', x: 375, y: 55, kind: 'service' },
          { id: 'eu', label: 'Region EU-Central K8s', sublabel: 'Ingress + API Pods', x: 375, y: 235, kind: 'service' },
          { id: 'db', label: 'Global SQL / Data Tier', sublabel: 'Multi-Region Raft', x: 560, y: 145, kind: 'database' },
          { id: 'gitops', label: 'GitOps Control', sublabel: 'Wave Rollouts', x: 640, y: 40, kind: 'gateway' },
          { id: 'obs', label: 'Global Observability', sublabel: 'SLO Burn Alerts', x: 640, y: 255, kind: 'queue' }
        ],
        edges: [
          { from: 'users', to: 'edge', label: 'HTTPS' },
          { from: 'edge', to: 'us', label: 'US traffic' },
          { from: 'edge', to: 'eu', label: 'EU traffic' },
          { from: 'us', to: 'db', label: 'Local lease' },
          { from: 'eu', to: 'db', label: 'Local lease' },
          { from: 'gitops', to: 'us', label: 'Wave 1' },
          { from: 'gitops', to: 'eu', label: 'Wave 2' },
          { from: 'us', to: 'obs', label: 'Metrics' },
          { from: 'eu', to: 'obs', label: 'Metrics' }
        ]
      },
      walkthroughChapters: [
        {
          id: 'infra-des-1-ch1',
          title: 'Cell Isolation, Edge Evacuation, and Capacity Headroom',
          durationSec: 540,
          summary:
            'Avoid shared-fate control planes and design fast regional failover without causing thundering-herd overload.',
          keyPoints: [
            'Run fully independent Kubernetes clusters per region with regional IAM, ECR/registry mirrors, and local secret caches so one region outage cannot block another.',
            'Maintain warm N+1 compute headroom in every region because autoscaling from scratch takes minutes while failover traffic arrives in seconds.',
            'Use progressive wave deployments (Canary -> Region 1 -> bake 30 min -> Region 2 -> Region 3) so a bad release never hits all regions simultaneously.',
            'Practice scheduled regional evacuation game days to verify failover paths stay healthy.'
          ],
          transcript:
            'The biggest mistake in multi-region Kubernetes is stretching a single control plane across regions or deploying changes globally at once. True 99.99% availability requires independent regional cells, staggered rollout waves, and pre-warmed failover headroom verified by regular chaos drills.'
        },
        {
          id: 'infra-des-1-ch2',
          title: 'Cross-Region Data Consistency and Split-Brain Prevention',
          durationSec: 540,
          summary:
            'Handle database writes, tenant data residency, and network partitions cleanly.',
          keyPoints: [
            'Pin EU tenant data to EU regional ranges while keeping global metadata replicated with read-local replicas.',
            'Use Raft or Paxos consensus across 3+ regions (or 3 AZs + witness) to guarantee linearizable failover without split-brain.',
            'Keep cross-region writes out of the hot path where possible by routing each tenant to its home region during normal operation.',
            'Implement shed-load priority queues at the edge so critical traffic survives sudden spillover surges.'
          ],
          transcript:
            'Stateless Kubernetes failover is easy; stateful failover is where outages happen. By aligning tenant routing with regional Raft leaseholders, normal requests stay local at single-digit millisecond DB latency while regional failures trigger deterministic quorum elections in seconds.'
        }
      ],
      tradeoffs: [
        'Keeping warm N+1 capacity across 3 regions increases baseline cloud spend by ~35% to 50%, but guarantees sub-60-second RTO without cold-start autoscaling lag.',
        'Synchronous cross-region consensus protects RPO = 0 at the cost of higher write latency; regional leaseholders with async standby lower latency but risk seconds of data loss on hard regional crash.',
        'Independent regional clusters add fleet management complexity compared to a single giant cluster, but eliminate global control-plane blast radius.'
      ]
    },
    {
      id: 'infra-design-db-migration',
      trackId: 'infra',
      title: 'Zero-Downtime Relational Database Migration',
      difficulty: 'Hard',
      category: 'Data Infrastructure',
      prompt:
        'Design a zero-downtime migration plan to move a 4 TB live PostgreSQL transactional database serving 12,000 QPS (30% writes) to a new cloud region and major PostgreSQL version with zero data loss and instant rollback capability.',
      clarifyingQuestions: [
        {
          question: 'Can we tolerate a brief write pause (e.g., 5 to 15 seconds) during final cutover?',
          answer:
            'Yes, up to 10 seconds of queued or briefly paused writes is acceptable if read traffic stays up and zero committed transactions are lost.'
        },
        {
          question: 'Are there schema changes bundled with this migration?',
          answer:
            'No breaking schema changes during the engine/region move; isolate infrastructure migration from application schema refactors.'
        },
        {
          question: 'What is our rollback requirement if the new database exhibits latency regressions after cutover?',
          answer:
            'We must be able to fail back to the original database within 2 minutes without losing writes accepted on the new primary.'
        }
      ],
      capacityEstimates: [
        'Database size: 4 TB logical data (~5.5 TB with indexes and WAL overhead).',
        'Write rate: 3,600 writes/sec generating ~40 MB/s of WAL stream.',
        'Initial snapshot transfer over 10 Gbps private interconnect (~800 MB/s effective): ~1.5 to 2 hours for base copy + index builds.',
        'Logical replication lag target before cutover: < 50 ms.'
      ],
      apiEndpoints: [
        'POST /internal/cutover/fence-source -> sets source DB default_transaction_read_only = on',
        'GET /internal/replication/lag -> { lsnDeltaBytes, lagMs, conflictCount }',
        'POST /internal/proxy/switch-target { poolName, targetCluster } -> 200 OK (PgBouncer / ProxySQL pause & reload)'
      ],
      dataModel: [
        'LogicalReplicationSlot (Source PG): streams row-level WAL changes via pgoutput protocol',
        'ChecksumAuditTable: (table_name, pk_range, source_hash, target_hash, checked_at) for continuous parity verification',
        'ReverseReplicationSlot (Target PG): initialized immediately post-cutover to stream new writes back to source for safe rollback'
      ],
      architectureDiagram: {
        title: 'Zero-Downtime Logical Replication Cutover',
        nodes: [
          { id: 'apps', label: 'App Fleet', sublabel: '12k QPS', x: 40, y: 140, kind: 'client' },
          { id: 'proxy', label: 'Connection Proxy', sublabel: 'PgBouncer PAUSE/RESUME', x: 195, y: 140, kind: 'gateway' },
          { id: 'src', label: 'Source Primary PG', sublabel: 'Old Region / v13', x: 380, y: 60, kind: 'database' },
          { id: 'dst', label: 'Target Primary PG', sublabel: 'New Region / v16', x: 380, y: 220, kind: 'database' },
          { id: 'cdc', label: 'Logical Replication', sublabel: 'pgoutput / DMS', x: 545, y: 140, kind: 'queue' },
          { id: 'verify', label: 'Parity Verifier', sublabel: 'Row Checksums', x: 640, y: 60, kind: 'service' },
          { id: 'shadow', label: 'Read Shadowing', sublabel: 'Query Plan Check', x: 640, y: 220, kind: 'service' }
        ],
        edges: [
          { from: 'apps', to: 'proxy', label: 'SQL traffic' },
          { from: 'proxy', to: 'src', label: 'Active (pre-cutover)' },
          { from: 'proxy', to: 'dst', label: 'Active (post-cutover)' },
          { from: 'src', to: 'cdc', label: 'WAL stream' },
          { from: 'cdc', to: 'dst', label: 'Apply changes' },
          { from: 'src', to: 'verify', label: 'Sample hashes' },
          { from: 'dst', to: 'verify', label: 'Compare hashes' },
          { from: 'proxy', to: 'shadow', label: 'Mirror reads' }
        ]
      },
      walkthroughChapters: [
        {
          id: 'infra-des-2-ch1',
          title: 'Logical Replication, Parity Checks, and Read Shadowing',
          durationSec: 540,
          summary:
            'Prepare the target database across major versions without impacting live production throughput.',
          keyPoints: [
            'Physical streaming replication cannot cross major PostgreSQL versions; use native logical replication (pgoutput) or CDC tooling.',
            'Provision the target with matching schema, drop non-unique secondary indexes during initial bulk load, then rebuild them concurrently.',
            'Run continuous row-range checksum verification between source and target to prove 100% data parity before cutover.',
            'Shadow a slice of production read queries against the target to warm caches and validate v16 query planner regressions.'
          ],
          transcript:
            'Never cut over blindly to a cold database. Before touching live writes, verify that logical replication keeps up at peak load, prove row-level checksum parity across every table, and replay production read traffic so query plans and buffer caches are already warm.'
        },
        {
          id: 'infra-des-2-ch2',
          title: 'Fenced Cutover Sequence and Reverse-Replication Rollback',
          durationSec: 540,
          summary:
            'Execute a deterministic 5-second cutover with sequence synchronization and instant failback safety.',
          keyPoints: [
            'Issue PAUSE on the PgBouncer connection pool to hold incoming write queries cleanly in memory for a few seconds.',
            'Set source database to read-only, wait for the target LSN to catch up to the exact final source LSN, and synchronize all PostgreSQL sequences (with a safety buffer).',
            'Start reverse logical replication from target back to source before resuming traffic on the target.',
            'Reload PgBouncer config pointing to the new primary and issue RESUME; monitor error rates and p99 latency for 24 hours before decommissioning source.'
          ],
          transcript:
            'The trick to zero-data-loss cutover is fencing the source and pausing connections at the proxy layer rather than bouncing every application pod. Synchronizing sequences and enabling reverse replication immediately gives you a true safety net if unexpected query regressions appear post-cutover.'
        }
      ],
      tradeoffs: [
        'Logical replication works across major versions and cloud providers, but requires primary keys on all tables and does not replicate DDL or sequence increments automatically.',
        'Dual-writing from application code avoids DB replication slots, but introduces partial-failure inconsistency and complex reconciliation compared to WAL-based CDC.',
        'Keeping reverse replication active for 48 hours adds modest write overhead on the new primary, but is far cheaper than an unrecoverable rollback.'
      ]
    },
    {
      id: 'infra-design-observability-pipeline',
      trackId: 'infra',
      title: 'Centralized Metrics & Log Ingestion Pipeline',
      difficulty: 'Hard',
      category: 'Observability & Telemetry',
      prompt:
        'Design a multi-tenant observability pipeline ingesting 2M metric data points/sec and 15 TB/day of structured logs across 5,000 microservices, supporting real-time alerting (< 30s latency) and 30-day interactive search.',
      clarifyingQuestions: [
        {
          question: 'What is the biggest cost and reliability risk in metrics systems?',
          answer:
            'Unbounded high-cardinality labels (such as user_id or request_id accidentally attached to Prometheus metrics) that blow up time-series memory.'
        },
        {
          question: 'Do all 15 TB/day of logs need full-text inverted indexing?',
          answer:
            'No: index structured metadata fields (service, env, trace_id, level, status) and keep raw log bodies compressed in object storage with selective full-text indexing for error/audit tiers.'
        },
        {
          question: 'How should the pipeline behave during an application outage that causes a 10x log storm?',
          answer:
            'Apply per-tenant rate limits, tail-sampling, and durable Kafka buffering so one noisy service never blinds alerting for the rest of the company.'
        }
      ],
      capacityEstimates: [
        'Metrics: 2M samples/sec x ~2 bytes compressed (Gorilla/XOR) = ~4 MB/s steady (~350 GB/day), ~10.5 TB for 30 days.',
        'Logs: 15 TB/day raw (~175 MB/s average, ~1 GB/s during incident spikes); ~2.5 TB/day after zstd compression (~75 TB for 30 days).',
        'Kafka buffer tier: 24-hour retention at peak burst = ~15 TB across replicated partitions.',
        'Alert evaluation: 5,000 PromQL rules evaluated every 15 to 30 seconds against hot in-memory TSDB ingesters.'
      ],
      apiEndpoints: [
        'POST /v1/otlp/metrics (gRPC / HTTP Protobuf OpenTelemetry push) -> 202 Accepted',
        'POST /v1/otlp/logs (batched zstd-compressed OTLP logs) -> 202 Accepted',
        'GET /v1/query_range?query=<promql>&start=<ts>&end=<ts>&step=<sec> -> 200 OK'
      ],
      dataModel: [
        'MetricSeries (Mimir / VictoriaMetrics): (tenant_id, metric_name, sorted_labels) -> Gorilla-compressed (timestamp, float64) blocks in Object Storage',
        'LogChunk (Loki / ClickHouse): (tenant_id, service, level, hour_bucket) -> zstd-compressed columnar/JSON chunks + inverted metadata index',
        'CardinalityQuotaConfig: tenant_id -> { max_active_series, max_log_mb_per_sec, drop_label_rules[] }'
      ],
      architectureDiagram: {
        title: 'High-Throughput Observability Pipeline',
        nodes: [
          { id: 'agents', label: 'OTel Agents / Sidecars', sublabel: '5k Microservices', x: 40, y: 145, kind: 'client' },
          { id: 'edge', label: 'Collector Gateway', sublabel: 'Auth + Quota + Scrub', x: 190, y: 145, kind: 'gateway' },
          { id: 'kafka', label: 'Telemetry Kafka', sublabel: 'Burst Absorber', x: 350, y: 145, kind: 'queue' },
          { id: 'tsdb', label: 'Metrics TSDB', sublabel: 'Mimir / PromQL', x: 515, y: 55, kind: 'database' },
          { id: 'logs', label: 'Log Store', sublabel: 'Loki / ClickHouse', x: 515, y: 235, kind: 'database' },
          { id: 'obj', label: 'Object Storage', sublabel: 'S3 / GCS Blocks', x: 640, y: 145, kind: 'database' },
          { id: 'alert', label: 'Alerting & Dashboards', sublabel: 'Burn-Rate Rules', x: 640, y: 40, kind: 'service' }
        ],
        edges: [
          { from: 'agents', to: 'edge', label: 'OTLP zstd' },
          { from: 'edge', to: 'kafka', label: 'Validated batches' },
          { from: 'kafka', to: 'tsdb', label: '2M pts/s' },
          { from: 'kafka', to: 'logs', label: '15 TB/day' },
          { from: 'tsdb', to: 'obj', label: 'Compact blocks' },
          { from: 'logs', to: 'obj', label: 'Compressed chunks' },
          { from: 'tsdb', to: 'alert', label: 'Eval <30s' }
        ]
      },
      walkthroughChapters: [
        {
          id: 'infra-des-3-ch1',
          title: 'Ingestion Isolation, PII Scrubbing, and Cardinality Guardrails',
          durationSec: 540,
          summary:
            'Protect the observability backbone from log storms, high-cardinality explosions, and accidental secret leaks.',
          keyPoints: [
            'Standardize on OpenTelemetry Collectors at the node level to batch, compress, and attach Kubernetes metadata before shipping over the wire.',
            'Enforce per-tenant active-series limits and label-drop policies at the collector gateway so a rogue label never OOMs TSDB ingesters.',
            'Scrub PII and bearer tokens in the gateway pipeline before telemetry hits durable storage.',
            'Buffer spikes in Kafka with separate topics for critical metrics vs verbose debug logs so log storms never delay Sev-1 metric alerts.'
          ],
          transcript:
            'Your observability platform is needed most when everything else is on fire, which is the exact moment applications emit 10x more error logs. Decoupling metrics from logs into separate Kafka topics and enforcing per-tenant cardinality quotas guarantees alerting stays responsive during major incidents.'
        },
        {
          id: 'infra-des-3-ch2',
          title: 'Object-Storage-Backed Storage Tiers and Query Acceleration',
          durationSec: 540,
          summary:
            'Keep storage costs predictable while maintaining sub-second dashboard and alert query latency.',
          keyPoints: [
            'Ingest hot data into replicated in-memory ingesters for sub-30s alerting, then flush compacted immutable blocks to S3/GCS every 2 hours.',
            'Use query frontend caching and parallel time-range splitting so 30-day dashboard queries fan out across stateless queriers.',
            'Apply tiered retention: 15s raw metric resolution for 7 days, downsampled 5m rollups for 13 months; hot logs for 14 days, cold Parquet archives for compliance.',
            'Link logs, metrics, and distributed traces via shared trace_id exemplars for one-click root-cause correlation.'
          ],
          transcript:
            'Storing 75 TB of logs on NVMe SSDs costs a fortune. Moving compacted blocks to object storage paired with local NVMe index caches and query-frontend splitting cuts infrastructure spend by 70% while keeping p95 dashboard loads under two seconds.'
        }
      ],
      tradeoffs: [
        'Metadata-only log indexing (Loki style) cuts storage and CPU costs dramatically compared to full-text Elasticsearch indexing, at the cost of slower arbitrary substring scans across large time windows.',
        'Buffering through Kafka adds 1 to 3 seconds of ingestion latency and operational overhead, but prevents data loss during storage upgrades and traffic bursts.',
        'Strict cardinality limits protect platform stability, though teams must be educated to move high-cardinality fields (user_id, order_id) into logs and traces instead of metrics.'
      ]
    }
  ],
  glossary: [
    {
      id: 'infra-gloss-1',
      term: 'cgroups v2',
      category: 'Linux',
      definition: 'A unified Linux kernel hierarchy that limits, accounts for, and isolates CPU, memory, PID, and I/O resource usage of process groups.',
      example: 'Enforcing a 2 GiB memory.max limit on a Kubernetes container.'
    },
    {
      id: 'infra-gloss-2',
      term: 'Linux Namespaces',
      category: 'Linux',
      definition: 'Kernel isolation primitives (pid, net, mnt, ipc, uts, user) that give processes their own private view of system resources.',
      example: 'A container seeing its entrypoint process as PID 1 inside its own PID namespace.'
    },
    {
      id: 'infra-gloss-3',
      term: 'BGP Anycast',
      category: 'Networking',
      definition: 'A routing technique where multiple geographically distributed edge locations advertise the same IP prefix so routers direct traffic to the topologically nearest healthy PoP.',
      example: 'Cloud edges failing over traffic from a degraded datacenter in seconds without waiting for DNS TTL expiry.'
    },
    {
      id: 'infra-gloss-4',
      term: 'Mutual TLS (mTLS)',
      category: 'Security',
      definition: 'A TLS handshake where both server and client present and verify X.509 certificates to establish bidirectional cryptographic identity.',
      example: 'Service mesh sidecars authenticating every microservice-to-microservice RPC automatically.'
    },
    {
      id: 'infra-gloss-5',
      term: 'OverlayFS',
      category: 'Containers',
      definition: 'A union filesystem that layers read-only container image directories beneath a single writable copy-on-write layer.',
      example: 'Multiple containers sharing the same read-only base image layers on a host disk.'
    },
    {
      id: 'infra-gloss-6',
      term: 'Reconciliation Loop',
      category: 'Kubernetes',
      definition: 'A level-triggered control pattern that continuously compares desired declarative state against observed cluster state and applies corrective actions.',
      example: 'The Deployment controller creating a replacement Pod whenever a worker node fails.'
    },
    {
      id: 'infra-gloss-7',
      term: 'PodDisruptionBudget (PDB)',
      category: 'Kubernetes',
      definition: 'A Kubernetes policy limiting how many pods of a replicated workload may be unavailable simultaneously during voluntary disruptions like node drains.',
      example: 'Setting minAvailable: 80% so cluster upgrades drain nodes one at a time.'
    },
    {
      id: 'infra-gloss-8',
      term: 'GitOps',
      category: 'Delivery',
      definition: 'An operational model where declarative infrastructure and application state live in Git and in-cluster agents automatically reconcile live environments to match.',
      example: 'Argo CD detecting a new image digest commit and rolling out the updated Deployment.'
    },
    {
      id: 'infra-gloss-9',
      term: 'Error Budget',
      category: 'SRE',
      definition: 'The permissible amount of unreliability (100% minus the SLO target) over a rolling window, used to balance release velocity against stability work.',
      example: 'A 99.9% 30-day availability SLO grants 43.2 minutes of allowable downtime budget.'
    },
    {
      id: 'infra-gloss-10',
      term: 'Burn Rate',
      category: 'SRE',
      definition: 'The speed at which a service is consuming its error budget relative to the SLO window; a burn rate of 1 consumes 100% of the budget in 30 days.',
      example: 'Paging on-call immediately when a 14.4x burn rate consumes 2% of the monthly budget in 1 hour.'
    },
    {
      id: 'infra-gloss-11',
      term: 'High Cardinality',
      category: 'Observability',
      definition: 'A metric label with a vast or unbounded set of unique values, causing exponential growth in active time series and TSDB memory exhaustion.',
      example: 'Adding user_id or full URL query strings as Prometheus metric labels.'
    },
    {
      id: 'infra-gloss-12',
      term: 'Blameless Postmortem',
      category: 'SRE',
      definition: 'An incident review process that assumes engineers acted with good intent and focuses on systemic technical and process improvements rather than punishing individuals.',
      example: 'Replacing a manual production CLI script with an automated canary pipeline after a misconfiguration outage.'
    }
  ],
  quiz: [
    {
      id: 'infra-quiz-1',
      prompt: 'A Linux host with 8 CPU cores has a load average of 28, yet CPU utilization is only 15%. What is the most likely cause?',
      options: [
        'Memory page cache is completely empty',
        'Many threads are blocked in uninterruptible sleep (D state) waiting on slow disk or NFS I/O',
        'TLS 1.3 handshakes are consuming all kernel entropy',
        'The host has too many idle epoll descriptors'
      ],
      correctIndex: 1,
      explanation: 'Linux load average counts both runnable CPU tasks and uninterruptible I/O wait (D state) tasks, so high load with low CPU typically points to storage or network filesystem stalls.',
      topic: 'Linux Internals'
    },
    {
      id: 'infra-quiz-2',
      prompt: 'What key improvement reduces the TLS 1.3 full handshake from 2 RTT to 1 RTT compared to TLS 1.2?',
      options: [
        'Disabling certificate verification on the client',
        'Sending Diffie-Hellman key shares upfront in the initial ClientHello message',
        'Running TLS over UDP instead of TCP',
        'Skipping Perfect Forward Secrecy'
      ],
      correctIndex: 1,
      explanation: 'TLS 1.3 optimistically includes key-exchange shares in ClientHello and removes legacy cipher negotiation round trips, completing the handshake in 1 RTT.',
      topic: 'Networking & TLS'
    },
    {
      id: 'infra-quiz-3',
      prompt: 'Which Linux kernel mechanism enforces a container hard memory cap and triggers OOM kills if exceeded?',
      options: [
        'Mount namespaces',
        'OverlayFS lowerdir',
        'cgroups v2 (memory.max)',
        'iptables NAT rules'
      ],
      correctIndex: 2,
      explanation: 'Namespaces isolate visibility, while cgroups v2 enforce resource limits such as memory.max and CPU quotas.',
      topic: 'Containers'
    },
    {
      id: 'infra-quiz-4',
      prompt: 'Why do production Kubernetes deployments often include a short preStop sleep hook before handling SIGTERM?',
      options: [
        'To force the OOM killer to flush disk buffers',
        'Because kube-proxy and ingress controllers remove the pod IP from endpoints asynchronously alongside SIGTERM',
        'To prevent kube-scheduler from evicting DaemonSets',
        'To allow etcd to compact snapshots'
      ],
      correctIndex: 1,
      explanation: 'Endpoint removal propagates asynchronously across nodes; a short preStop delay lets in-flight and newly routed requests finish cleanly without 502 errors.',
      topic: 'Kubernetes'
    },
    {
      id: 'infra-quiz-5',
      prompt: 'What is the primary security advantage of pull-based GitOps (Argo CD / Flux) over push-based CI deployment scripts?',
      options: [
        'It eliminates the need for container registries',
        'External CI runners do not need long-lived cluster-admin credentials to push into production clusters',
        'It automatically encrypts all Kubernetes Secrets in plaintext Git files',
        'It disables RBAC inside the cluster'
      ],
      correctIndex: 1,
      explanation: 'In pull-based GitOps, an agent inside the cluster pulls manifests from Git, keeping cluster credentials inside the cluster boundary while continuously reconciling drift.',
      topic: 'GitOps & IaC'
    },
    {
      id: 'infra-quiz-6',
      prompt: 'Why are multi-window SLO burn-rate alerts preferred over static host CPU > 80% pages?',
      options: [
        'They directly measure user-facing error budget consumption and reduce false-positive alert fatigue',
        'They require zero metrics storage',
        'They automatically fix memory leaks without human intervention',
        'They guarantee 100% uptime'
      ],
      correctIndex: 0,
      explanation: 'High CPU does not necessarily mean users are impacted; symptom-based burn-rate alerts page engineers only when error budgets are depleting rapidly.',
      topic: 'SRE & Reliability'
    },
    {
      id: 'infra-quiz-7',
      prompt: 'Why is logical replication used instead of physical streaming replication when migrating from PostgreSQL 13 to PostgreSQL 16?',
      options: [
        'Physical replication does not support TCP connections',
        'Physical WAL formats are binary-coupled to the same major PostgreSQL version, whereas logical replication streams row-level changes across major versions',
        'Logical replication automatically migrates all DDL and sequences without configuration',
        'Physical replication only works on single-core VMs'
      ],
      correctIndex: 1,
      explanation: 'Physical replication copies raw disk blocks tied to a single major version; logical replication decodes WAL into version-independent row changes.',
      topic: 'Database Migration'
    },
    {
      id: 'infra-quiz-8',
      prompt: 'What happens if a microservice attaches an unbounded label like request_id to a Prometheus counter?',
      options: [
        'Prometheus automatically aggregates it into a histogram',
        'Active time-series cardinality explodes, exhausting TSDB memory and degrading query/alert performance',
        'It reduces network bandwidth by compressing duplicate labels',
        'It only affects log storage, not metrics'
      ],
      correctIndex: 1,
      explanation: 'Every unique label combination creates a new time series in the TSDB; unbounded IDs cause cardinality explosions and OOM crashes.',
      topic: 'Observability'
    }
  ]
};
