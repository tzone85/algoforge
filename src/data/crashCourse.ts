import type { CrashCourseLesson } from '../shared/types';

export const CRASH_COURSE_LESSONS: CrashCourseLesson[] = [
  {
    id: 'big-o-complexity',
    order: 1,
    title: 'Big O Notation & Complexity Analysis',
    subtitle: 'Measuring how runtime and memory scale as input grows',
    durationLabel: '12 min read',
    category: 'Foundations',
    summary:
      'Big O notation describes the asymptotic upper bound on how an algorithm’s time and auxiliary space grow relative to input size n, letting engineers compare approaches independent of hardware.',
    sections: [
      {
        heading: 'Why Asymptotic Growth Matters',
        body: 'Benchmarking milliseconds on a laptop depends on CPU clock speed, JIT warm-up, and background load. Big O strips away machine constants and lower-order terms so we can reason about what happens when n scales from 100 to 10,000,000. An O(n log n) algorithm running on a phone will beat an O(n^2) algorithm running on a supercomputer once n is large enough.',
      },
      {
        heading: 'Common Complexity Classes',
        body: 'From fastest to slowest growth: O(1) constant, O(log n) logarithmic (halving search space each step), O(n) linear, O(n log n) linearithmic (comparison sorting), O(n^2) quadratic (nested loops over the same array), O(2^n) exponential (subsets/recursion without memoization), and O(n!) factorial (permutations).',
        code: {
          language: 'typescript',
          snippet: `// O(1), constant access\nconst first = arr[0];\n\n// O(log n), halving the range each step\nfunction binarySearch(nums: number[], target: number): number {\n  let l = 0, r = nums.length - 1;\n  while (l <= r) {\n    const m = l + ((r - l) >> 1);\n    if (nums[m] === target) return m;\n    if (nums[m] < target) l = m + 1;\n    else r = m - 1;\n  }\n  return -1;\n}`,
        },
      },
      {
        heading: 'Time vs. Auxiliary Space & Recursion Stack',
        body: 'Space complexity counts both explicit allocations (arrays, hash maps, DP tables) and implicit call-stack frames during recursion. A recursive DFS on a balanced binary tree uses O(log n) stack space, whereas on a skewed chain it uses O(n) stack space. Always state both time and space clearly in interviews, and distinguish variables when inputs have multiple dimensions (e.g., O(V + E) for graphs or O(R * C) for matrices).',
      },
    ],
    complexityTable: [
      { operation: 'Constant O(1)', average: '1 step (n = 10^6)', worst: 'Independent of n' },
      { operation: 'Logarithmic O(log n)', average: '~20 steps (n = 10^6)', worst: 'Halves problem each step' },
      { operation: 'Linear O(n)', average: '10^6 steps (n = 10^6)', worst: 'Single pass over input' },
      { operation: 'Linearithmic O(n log n)', average: '~2*10^7 steps (n = 10^6)', worst: 'Merge Sort / Heap Sort' },
      { operation: 'Quadratic O(n^2)', average: '10^12 steps (n = 10^6)', worst: 'Nested pairs over n' },
    ],
    keyTakeaways: [
      'Drop multiplicative constants and lower-order terms: O(3n^2 + 50n + 100) simplifies to O(n^2).',
      'Keep distinct variables separate: iterating over array A of size n and array B of size m is O(n + m), not O(n).',
      'Never forget recursion call-stack depth when reporting space complexity.',
    ],
  },

  {
    id: 'memory-and-data-representation',
    order: 2,
    title: 'Memory & How Computers Store Data',
    subtitle: 'Bytes, contiguous blocks, pointers, and CPU cache locality',
    durationLabel: '10 min read',
    category: 'Foundations',
    summary:
      'Every data structure’s performance characteristics stem directly from how RAM addresses fixed-width bytes, how pointers link non-contiguous allocations, and how CPU caches prefetch contiguous memory.',
    sections: [
      {
        heading: 'RAM as an Addressable Array of Bytes',
        body: 'Random Access Memory (RAM) is conceptually one giant array of bytes, each with a numeric address. Reading or writing any known memory address takes O(1) time. Fixed-width integers (such as 32-bit or 64-bit numbers) occupy 4 or 8 consecutive bytes.',
      },
      {
        heading: 'Contiguous Blocks vs. Pointers',
        body: 'Contiguous data structures (like static arrays) store elements back-to-back, so element i lives at `baseAddress + i * elementSize`, giving instant O(1) random access and superb CPU cache locality. Pointer-based structures (linked lists, trees, graphs) scatter nodes across heap memory and store memory addresses (references) to connect them, trading cache locality for O(1) structural rewiring.',
        code: {
          language: 'typescript',
          snippet: `// Contiguous typed buffer: 4 bytes per 32-bit integer\nconst buffer = new Int32Array([10, 20, 30, 40]);\n// Element at index 2 is at byte offset 2 * 4 = 8\nconst third = buffer[2]; // 30 in O(1)`,
        },
      },
      {
        heading: 'Why Cache Locality Matters in Practice',
        body: 'Modern CPUs fetch memory in 64-byte cache lines. Scanning a contiguous array sequentially hits L1/L2 cache almost every step, whereas chasing pointers across a linked list can trigger costly cache misses, even though both traversals are theoretically O(n).',
      },
    ],
    complexityTable: [
      { operation: 'Direct Address Read', average: 'O(1)', worst: 'O(1)' },
      { operation: 'Pointer Dereference', average: 'O(1)', worst: 'O(1)' },
      { operation: 'Contiguous Block Copy (n bytes)', average: 'O(n)', worst: 'O(n)' },
    ],
    keyTakeaways: [
      'O(1) array indexing works via simple arithmetic: baseAddress + index * elementSize.',
      'Pointers enable dynamic, non-contiguous structures like linked lists, trees, and graphs.',
      'Strings in JS/Python/Java are immutable, so repeated concatenation in a loop copies memory O(n^2) times, use an array buffer and join once.',
    ],
  },

  {
    id: 'arrays-and-dynamic-arrays',
    order: 3,
    title: 'Arrays & Dynamic Arrays',
    subtitle: 'Random access, amortized doubling, and two-pointer patterns',
    durationLabel: '14 min read',
    category: 'Linear Structures',
    summary:
      'Dynamic arrays (JavaScript Arrays, Python lists, C++ std::vector) combine O(1) indexed access with amortized O(1) tail appends by doubling capacity whenever they fill up.',
    sections: [
      {
        heading: 'Static vs. Dynamic Arrays',
        body: 'A static array has a fixed capacity allocated up front. A dynamic array wraps a static buffer and tracks both `length` and `capacity`. When an append exceeds `capacity`, it allocates a new buffer of `2 * capacity`, copies all n elements in O(n), and frees the old buffer.',
      },
      {
        heading: 'Amortized O(1) Append',
        body: 'Even though an occasional resize costs O(n), resizes happen exponentially less often (at sizes 1, 2, 4, 8, ..., n). The sum of all copy operations up to size n is `1 + 2 + 4 + ... + n < 2n`, averaging less than 2 writes per append, hence amortized O(1). By contrast, inserting or deleting at index 0 shifts every remaining element and costs O(n).',
        code: {
          language: 'typescript',
          snippet: `// Classic two-pointer in-place reversal: O(n) time, O(1) space\nfunction reverseInPlace<T>(arr: T[]): T[] {\n  let left = 0, right = arr.length - 1;\n  while (left < right) {\n    [arr[left], arr[right]] = [arr[right], arr[left]];\n    left++;\n    right--;\n  }\n  return arr;\n}`,
        },
      },
      {
        heading: 'Essential Interview Patterns',
        body: 'Master three core array patterns: (1) Two Pointers (opposite ends or slow/fast writer), (2) Sliding Window for contiguous subarrays/substrings, and (3) Prefix Sums for O(1) range-sum queries after O(n) preprocessing.',
      },
    ],
    complexityTable: [
      { operation: 'Access by index', average: 'O(1)', worst: 'O(1)' },
      { operation: 'Append at end (push)', average: 'O(1) amortized', worst: 'O(n) resize' },
      { operation: 'Pop from end', average: 'O(1)', worst: 'O(1)' },
      { operation: 'Insert / Delete at index i', average: 'O(n)', worst: 'O(n)' },
      { operation: 'Linear Search (unsorted)', average: 'O(n)', worst: 'O(n)' },
    ],
    keyTakeaways: [
      'Prefer `push`/`pop` at the end over `shift`/`unshift` at the front, which cost O(n).',
      'Amortized O(1) append relies on geometric capacity growth (e.g., 2x), not fixed increments.',
      'Two pointers and sliding windows frequently turn O(n^2) brute-force array solutions into O(n).',
    ],
  },

  {
    id: 'linked-lists',
    order: 4,
    title: 'Linked Lists (Singly & Doubly)',
    subtitle: 'Pointer rewiring, sentinel nodes, and fast/slow runners',
    durationLabel: '14 min read',
    category: 'Linear Structures',
    summary:
      'Linked lists store elements in heap-allocated nodes connected by pointers, enabling O(1) insertions and deletions once you hold a reference to the target node.',
    sections: [
      {
        heading: 'Singly vs. Doubly Linked Lists',
        body: 'Each singly linked node holds `value` and `next`. Doubly linked nodes also hold `prev`, which enables O(1) deletion given only the node itself (crucial for LRU Caches) and O(1) operations at both head and tail.',
      },
      {
        heading: 'Sentinel (Dummy) Head & Fast/Slow Pointers',
        body: 'Using a dummy sentinel node pointing to `head` eliminates special-case bugs when the head itself is removed or replaced. Meanwhile, Floyd’s tortoise-and-hare technique (slow moves 1 step, fast moves 2 steps) detects cycles and locates the midpoint in O(n) time and O(1) space.',
        code: {
          language: 'typescript',
          snippet: `interface ListNode {\n  value: number;\n  next: ListNode | null;\n}\n\nfunction reverseList(head: ListNode | null): ListNode | null {\n  let prev: ListNode | null = null;\n  let curr = head;\n  while (curr !== null) {\n    const nextTemp = curr.next;\n    curr.next = prev;\n    prev = curr;\n    curr = nextTemp;\n  }\n  return prev;\n}`,
        },
      },
    ],
    complexityTable: [
      { operation: 'Access k-th element', average: 'O(n)', worst: 'O(n)' },
      { operation: 'Insert / Delete at head', average: 'O(1)', worst: 'O(1)' },
      { operation: 'Insert / Delete at tail (doubly)', average: 'O(1)', worst: 'O(1)' },
      { operation: 'Delete given node ref (doubly)', average: 'O(1)', worst: 'O(1)' },
      { operation: 'Search by value', average: 'O(n)', worst: 'O(n)' },
    ],
    keyTakeaways: [
      'Always save `curr.next` before overwriting `curr.next` when rewiring pointers.',
      'Sentinel (dummy) nodes simplify head-edge-case logic dramatically.',
      'Doubly linked list + Hash Map is the classic O(1) LRU Cache architecture.',
    ],
  },

  {
    id: 'hash-tables',
    order: 5,
    title: 'Hash Tables & Collision Resolution',
    subtitle: 'Hash functions, load factors, chaining, and open addressing',
    durationLabel: '13 min read',
    category: 'Associative Structures',
    summary:
      'Hash tables map arbitrary keys to array buckets via a deterministic hash function, delivering O(1) average lookup, insertion, and deletion.',
    sections: [
      {
        heading: 'How Hashing Works',
        body: 'A hash function converts a key (string, number, tuple) into an integer hash code, and `hashCode % bucketCount` picks a slot in an underlying array. Because infinitely many keys map into finitely many slots, collisions are inevitable.',
      },
      {
        heading: 'Separate Chaining vs. Open Addressing',
        body: 'Separate chaining stores a small linked list (or dynamic array/balanced tree) at each bucket. Open addressing (such as linear probing or Robin Hood hashing) probes alternative slots inside the array itself. When the load factor `n / bucketCount` crosses a threshold (typically ~0.75), the table resizes and rehashes all entries in O(n) to keep average operations O(1).',
        code: {
          language: 'typescript',
          snippet: `// Frequency counting pattern in O(n) time\nfunction charFrequencies(text: string): Map<string, number> {\n  const counts = new Map<string, number>();\n  for (const ch of text) {\n    counts.set(ch, (counts.get(ch) ?? 0) + 1);\n  }\n  return counts;\n}`,
        },
      },
    ],
    complexityTable: [
      { operation: 'Lookup (get / has)', average: 'O(1)', worst: 'O(n)' },
      { operation: 'Insert (set)', average: 'O(1) amortized', worst: 'O(n)' },
      { operation: 'Delete', average: 'O(1)', worst: 'O(n)' },
      { operation: 'Space', average: 'O(n)', worst: 'O(n)' },
    ],
    keyTakeaways: [
      'Hash tables are the #1 tool for reducing O(n^2) lookup-heavy loops to O(n).',
      'Worst-case O(n) happens only under pathological hash collisions or during a resize.',
      'In JavaScript, prefer `Map` and `Set` over plain objects for arbitrary keys and numeric keys.',
    ],
  },

  {
    id: 'stacks-and-queues',
    order: 6,
    title: 'Stacks & Queues',
    subtitle: 'LIFO, FIFO, monotonic stacks, and ring-buffer queues',
    durationLabel: '12 min read',
    category: 'Linear Structures',
    summary:
      'Stacks (Last-In, First-Out) and Queues (First-In, First-Out) restrict access to the ends of a sequence, powering recursion simulation, expression parsing, monotonic sweeps, and BFS.',
    sections: [
      {
        heading: 'Stacks (LIFO) & Monotonic Stacks',
        body: 'A stack supports O(1) `push`, `pop`, and `peek` at the top, trivially backed by a dynamic array. Beyond matching delimiters and undo stacks, a **monotonic stack** maintains elements in strictly increasing or decreasing order to solve "Next Greater Element" and "Largest Rectangle in Histogram" in O(n) time.',
      },
      {
        heading: 'Queues (FIFO) & Avoiding O(n) shift()',
        body: 'A queue supports O(1) `enqueue` at the back and O(1) `dequeue` at the front. Calling `Array.prototype.shift()` in JavaScript is O(n), which can silently turn an O(V + E) BFS into O(V^2)! Use a circular ring buffer, a linked list, or a head-index pointer for true O(1) dequeue.',
        code: {
          language: 'typescript',
          snippet: `// Simple O(1) amortized head-pointer queue for BFS\nclass FastQueue<T> {\n  private items: T[] = [];\n  private head = 0;\n  enqueue(val: T) { this.items.push(val); }\n  dequeue(): T | undefined {\n    if (this.head >= this.items.length) return undefined;\n    const val = this.items[this.head++];\n    if (this.head * 2 >= this.items.length) {\n      this.items = this.items.slice(this.head);\n      this.head = 0;\n    }\n    return val;\n  }\n  get size() { return this.items.length - this.head; }\n}`,
        },
      },
    ],
    complexityTable: [
      { operation: 'Stack push / pop / peek', average: 'O(1)', worst: 'O(1)' },
      { operation: 'Queue enqueue / dequeue (proper)', average: 'O(1)', worst: 'O(1)' },
      { operation: 'Array.shift() naive dequeue', average: 'O(n)', worst: 'O(n)' },
    ],
    keyTakeaways: [
      'Every recursive DFS can be rewritten iteratively using an explicit stack.',
      'Use a real queue (or head pointer / Python `collections.deque`) for BFS instead of `array.shift()`.',
      'Monotonic stacks solve nearest-greater/smaller range problems in linear time.',
    ],
  },

  {
    id: 'trees-and-bsts',
    order: 7,
    title: 'Trees & Binary Search Trees',
    subtitle: 'Hierarchical traversals, BST invariants, and balance',
    durationLabel: '16 min read',
    category: 'Trees',
    summary:
      'Trees model hierarchical data with a unique path between any two nodes. Binary Search Trees add an ordering invariant that enables O(log n) search, insert, and delete when balanced.',
    sections: [
      {
        heading: 'DFS Traversals vs. Level-Order BFS',
        body: 'Depth-First Search has three canonical orders on binary trees: Pre-order (`node, left, right`, good for copying/serializing), In-order (`left, node, right`, yields sorted order on a BST!), and Post-order (`left, right, node`, ideal for bottom-up tree DP like height or max path sum). Breadth-First Search visits level by level using a queue.',
      },
      {
        heading: 'The BST Property & Balance',
        body: 'A Binary Search Tree requires that every node in `node.left` is `< node.value` and every node in `node.right` is `>= node.value` (not just the immediate children!). Balanced BSTs (AVL, Red-Black trees) enforce height `h = O(log n)` through rotations; an unbalanced BST inserted in sorted order degenerates into a linked list of height `O(n)`.',
        code: {
          language: 'typescript',
          snippet: `interface BstNode { value: number; left: BstNode | null; right: BstNode | null; }\n\nfunction isValidBst(node: BstNode | null, min = -Infinity, max = Infinity): boolean {\n  if (node === null) return true;\n  if (node.value < min || node.value >= max) return false;\n  return isValidBst(node.left, min, node.value) &&\n         isValidBst(node.right, node.value, max);\n}`,
        },
      },
    ],
    complexityTable: [
      { operation: 'BST Search / Insert / Delete', average: 'O(log n)', worst: 'O(n) skewed' },
      { operation: 'Tree Traversal (DFS / BFS)', average: 'O(n)', worst: 'O(n)' },
      { operation: 'Balanced BST (AVL / RB)', average: 'O(log n)', worst: 'O(log n)' },
    ],
    keyTakeaways: [
      'In-order traversal of any valid BST visits all values in non-decreasing sorted order.',
      'To validate a BST, propagate `(min, max)` bounds downward, checking only direct children is a classic bug.',
      'Post-order DFS computes child subproblems before combining them at the parent.',
    ],
  },

  {
    id: 'graphs-and-traversal',
    order: 8,
    title: 'Graphs & Traversal (BFS / DFS)',
    subtitle: 'Representations, connected components, shortest paths, and DAGs',
    durationLabel: '16 min read',
    category: 'Graphs',
    summary:
      'Graphs generalize trees by allowing arbitrary connections and cycles. Mastering adjacency lists, visited tracking, BFS, DFS, and topological sort unlocks a huge share of senior interview problems.',
    sections: [
      {
        heading: 'Adjacency List vs. Adjacency Matrix',
        body: 'An adjacency list maps each vertex to a list of its neighbors using O(V + E) space, ideal for sparse real-world graphs. An adjacency matrix uses an V x V grid taking O(V^2) space, giving O(1) edge existence checks but wasting memory on sparse graphs.',
      },
      {
        heading: 'BFS vs. DFS',
        body: 'BFS explores in concentric distance rings using a queue and is guaranteed to find the **shortest path in unweighted graphs**. DFS plunges deep along one path using recursion or a stack and excels at cycle detection, connected components, backtracking, and topological sorting.',
        code: {
          language: 'typescript',
          snippet: `// Unweighted shortest path distance via BFS: O(V + E)\nfunction shortestHops(adj: Map<string, string[]>, start: string, goal: string): number {\n  const visited = new Set<string>([start]);\n  const queue: [string, number][] = [[start, 0]];\n  let head = 0;\n  while (head < queue.length) {\n    const [node, dist] = queue[head++];\n    if (node === goal) return dist;\n    for (const next of adj.get(node) ?? []) {\n      if (!visited.has(next)) {\n        visited.add(next);\n        queue.push([next, dist + 1]);\n      }\n    }\n  }\n  return -1;\n}`,
        },
      },
    ],
    complexityTable: [
      { operation: 'BFS / DFS (Adjacency List)', average: 'O(V + E)', worst: 'O(V + E)' },
      { operation: 'BFS / DFS (Adjacency Matrix)', average: 'O(V^2)', worst: 'O(V^2)' },
      { operation: "Topological Sort (Kahn's)", average: 'O(V + E)', worst: 'O(V + E)' },
      { operation: "Dijkstra's Shortest Path", average: 'O((V + E) log V)', worst: 'O((V + E) log V)' },
    ],
    keyTakeaways: [
      'Always track `visited` nodes when traversing graphs to prevent infinite loops on cycles.',
      'Mark nodes as visited when enqueuing (not when dequeuing) in BFS to avoid duplicate work.',
      'Use BFS for unweighted shortest paths, Dijkstra for non-negative weighted paths, and Kahn’s algorithm for DAG scheduling.',
    ],
  },

  {
    id: 'heaps-and-priority-queues',
    order: 9,
    title: 'Heaps & Priority Queues',
    subtitle: 'Complete binary trees packed in arrays with O(log n) sift operations',
    durationLabel: '14 min read',
    category: 'Trees & Priority',
    summary:
      'A binary heap is a complete binary tree stored compactly in a flat array that maintains the heap-order property, giving O(1) access to the minimum (or maximum) and O(log n) insertions and removals.',
    sections: [
      {
        heading: 'Array Index Math (Zero Pointer Overhead)',
        body: 'Because a binary heap is always a complete binary tree (filled top-to-bottom, left-to-right), it needs no node objects or pointers. For a node at index `i`: its parent is `Math.floor((i - 1) / 2)`, its left child is `2 * i + 1`, and its right child is `2 * i + 2`.',
      },
      {
        heading: 'Sift Up, Sift Down, and O(n) Build-Heap',
        body: 'Insertion appends to the end of the array and **sifts up** while smaller than its parent (O(log n)). Removal swaps the root with the last element, pops the end, and **sifts down** with the smaller child (O(log n)). Surprisingly, heapifying an existing array bottom-up from the last parent down to index 0 runs in linear **O(n)** time because most nodes sit near the bottom and sift down very few levels.',
        code: {
          language: 'python',
          snippet: `import heapq\n\n# Find the k largest elements in O(n log k) time\ndef k_largest(nums, k):\n    heap = []\n    for x in nums:\n        heapq.heappush(heap, x)\n        if len(heap) > k:\n            heapq.heappop(heap)\n    return sorted(heap, reverse=True)`,
        },
      },
    ],
    complexityTable: [
      { operation: 'Peek min / max', average: 'O(1)', worst: 'O(1)' },
      { operation: 'Insert (push)', average: 'O(log n)', worst: 'O(log n)' },
      { operation: 'Extract min / max (pop)', average: 'O(log n)', worst: 'O(log n)' },
      { operation: 'Build Heap (Floyd bottom-up)', average: 'O(n)', worst: 'O(n)' },
    ],
    keyTakeaways: [
      'Reach for a heap whenever a problem asks for "Top K", "K-way merge", "running median", or "Dijkstra".',
      'To maintain the Top K largest elements, use a **Min-Heap** of size K so the smallest of the top K is evicted in O(log K).',
      'Python’s `heapq` is a min-heap; negate numeric priorities to simulate a max-heap.',
    ],
  },

  {
    id: 'tries-prefix-trees',
    order: 10,
    title: 'Tries (Prefix Trees)',
    subtitle: 'Character-indexed trees for O(L) prefix queries and autocomplete',
    durationLabel: '12 min read',
    category: 'Strings & Trees',
    summary:
      'A Trie stores strings character by character along tree edges so words with shared prefixes share the same path, enabling O(L) lookup and prefix matching independent of dictionary size.',
    sections: [
      {
        heading: 'Structure of a Trie Node',
        body: 'Each Trie node maps characters to child Trie nodes (via a hash map or a 26-slot array for lowercase English) and carries a boolean or sentinel marker indicating whether a valid word ends at that node.',
      },
      {
        heading: 'When Tries Beat Hash Sets',
        body: 'While a hash set checks exact membership in O(L), it cannot answer "find all words starting with `pre`" or "match any dictionary word as a prefix while streaming characters" without scanning every word. A Trie answers prefix checks in O(L) time regardless of whether the dictionary holds 100 or 1,000,000 words.',
        code: {
          language: 'typescript',
          snippet: `class TrieNode {\n  children = new Map<string, TrieNode>();\n  isWord = false;\n}\n\nclass Trie {\n  root = new TrieNode();\n  insert(word: string) {\n    let node = this.root;\n    for (const ch of word) {\n      if (!node.children.has(ch)) node.children.set(ch, new TrieNode());\n      node = node.children.get(ch)!;\n    }\n    node.isWord = true;\n  }\n  startsWith(prefix: string): boolean {\n    let node = this.root;\n    for (const ch of prefix) {\n      if (!node.children.has(ch)) return false;\n      node = node.children.get(ch)!;\n    }\n    return true;\n  }\n}`,
        },
      },
    ],
    complexityTable: [
      { operation: 'Insert word (length L)', average: 'O(L)', worst: 'O(L)' },
      { operation: 'Exact Search (length L)', average: 'O(L)', worst: 'O(L)' },
      { operation: 'Prefix Check (length L)', average: 'O(L)', worst: 'O(L)' },
      { operation: 'Space (W words, avg len L)', average: 'O(W * L)', worst: 'O(W * L)' },
    ],
    keyTakeaways: [
      'Trie operations scale with the length L of the queried string, not the number of stored words.',
      'Prefix sharing makes Tries ideal for autocomplete, spell-checking, IP routing, and multi-word substring search.',
      'Always distinguish between reaching a node (prefix exists) and hitting an end-of-word marker (full word exists).',
    ],
  },
];
