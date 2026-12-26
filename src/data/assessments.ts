import type { Assessment } from '../shared/types';

export const CURATED_ASSESSMENTS: Assessment[] = [
  {
    id: 'assessment-beginner-fundamentals',
    title: 'Core Fundamentals Screen',
    subtitle: 'Arrays, Strings & Linear Traversals',
    durationMinutes: 45,
    difficulty: 'Beginner',
    questionIds: [
      'pair-sum-indices',
      'sorted-squares-merge',
      'run-length-compressor',
    ],
    description:
      'Simulates an initial technical phone screen focused on hash tables, two-pointer scans, and clean string manipulation under a 45-minute clock.',
  },
  {
    id: 'assessment-intermediate-structures',
    title: 'Data Structures & Search Round',
    subtitle: 'Stacks, BSTs, Binary Search & Graphs',
    durationMinutes: 60,
    difficulty: 'Intermediate',
    questionIds: [
      'balanced-delimiters',
      'bst-closest-target',
      'rotated-array-search',
      'river-basin-sizes',
    ],
    description:
      'A 60-minute mid-level coding round testing stack validation, binary search tree pruning, modified binary search, and 2D grid flood-fill.',
  },
  {
    id: 'assessment-advanced-algorithms',
    title: 'Algorithms & Optimization Gauntlet',
    subtitle: 'Heaps, Dynamic Programming, Greedy & Trees',
    durationMinutes: 75,
    difficulty: 'Advanced',
    questionIds: [
      'k-way-sorted-merge',
      'coin-change-min-count',
      'minimum-platform-scheduling',
      'tree-max-path-sum',
    ],
    description:
      'A demanding 75-minute senior engineering round covering K-way heap merges, bottom-up dynamic programming, sweep-line scheduling, and tree DP.',
  },
  {
    id: 'assessment-onsite-simulation',
    title: 'Full Onsite Coding Simulation',
    subtitle: 'Tries, Topological Graphs, Shortest Paths & 2D DP',
    durationMinutes: 90,
    difficulty: 'Onsite Simulation',
    questionIds: [
      'multi-pattern-trie-matcher',
      'topological-task-planner',
      'dijkstra-shortest-routes',
      'edit-distance-weighted',
    ],
    description:
      'An intensive 90-minute staff-level onsite simulation spanning prefix trees, deterministic topological sorting, Dijkstra shortest paths, and space-optimized edit distance.',
  },
];
