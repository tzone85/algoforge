import type { Question } from '../shared/types';

export const QUESTIONS_PART_2: Question[] = [
  {
    id: 'k-way-sorted-merge',
    slug: 'k-way-sorted-merge',
    title: 'Merge K Sorted Streams',
    difficulty: 'Medium',
    category: 'Heaps',
    functionName: 'mergeSortedStreams',
    parameterNames: ['streams'],
    prompt: `Given an array \`streams\` containing \`k\` individually sorted (non-decreasing) integer arrays, merge all elements into a single sorted integer array and return it.

Some of the input arrays in \`streams\` may be empty. Aim for \`O(n log k)\` time where \`n\` is the total number of elements across all streams and \`k\` is the number of streams.`,
    sampleInput: `streams = [[1, 5, 9], [0, 2, 10], [-3, 6]]`,
    sampleOutput: `[-3, 0, 1, 2, 5, 6, 9, 10]`,
    constraints: [
      '0 <= streams.length <= 500',
      '0 <= total elements n <= 10^5',
      'Each individual stream is sorted in non-decreasing order',
    ],
    hints: [
      'At any moment, the smallest remaining element overall must be the head element of one of the k streams.',
      'Use a Min-Heap storing tuples of (value, streamIndex, elementIndex) initialized with the first element of every non-empty stream.',
      'Repeatedly pop the smallest tuple from the heap, append its value to the output, and if that stream has a next element, push it onto the heap.',
    ],
    optimalComplexity: {
      time: 'O(n log k)',
      space: 'O(n + k)',
      notes: 'Each of the n elements is pushed and popped from a min-heap of size at most k.',
    },
    starterCode: {
      javascript: `function mergeSortedStreams(streams) {\n  // Write your code here.\n  return [];\n}\n`,
      typescript: `function mergeSortedStreams(streams: number[][]): number[] {\n  // Write your code here.\n  return [];\n}\n`,
      python: `def mergeSortedStreams(streams):\n    # Write your code here.\n    return []\n`,
      go: `package main\n\nfunc mergeSortedStreams(streams [][]int) []int {\n\t// Write your code here.\n\treturn []int{}\n}\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public List<Integer> mergeSortedStreams(int[][] streams) {\n        // Write your code here.\n        return new ArrayList<>();\n    }\n}\n`,
      cpp: `#include <vector>\nusing namespace std;\n\nvector<int> mergeSortedStreams(vector<vector<int>> streams) {\n    // Write your code here.\n    return {};\n}\n`,
    },
    solutions: [
      {
        name: 'Min-Heap K-Way Merge',
        timeComplexity: 'O(n log k)',
        spaceComplexity: 'O(n + k)',
        explanation:
          'Maintain a binary min-heap holding the current frontier element from each non-empty stream. Each pop yields the global minimum in O(log k), and we push the next item from that same stream.',
        code: {
          javascript: `function mergeSortedStreams(streams) {\n  const heap = [];\n  const swap = (i, j) => { const t = heap[i]; heap[i] = heap[j]; heap[j] = t; };\n  const push = (item) => {\n    heap.push(item);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (heap[p][0] <= heap[i][0]) break;\n      swap(i, p);\n      i = p;\n    }\n  };\n  const pop = () => {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length > 0) {\n      heap[0] = last;\n      let i = 0;\n      while (true) {\n        let smallest = i;\n        const l = 2 * i + 1;\n        const r = 2 * i + 2;\n        if (l < heap.length && heap[l][0] < heap[smallest][0]) smallest = l;\n        if (r < heap.length && heap[r][0] < heap[smallest][0]) smallest = r;\n        if (smallest === i) break;\n        swap(i, smallest);\n        i = smallest;\n      }\n    }\n    return top;\n  };\n\n  for (let s = 0; s < streams.length; s++) {\n    if (streams[s].length > 0) {\n      push([streams[s][0], s, 0]);\n    }\n  }\n\n  const result = [];\n  while (heap.length > 0) {\n    const [val, sIdx, eIdx] = pop();\n    result.push(val);\n    if (eIdx + 1 < streams[sIdx].length) {\n      push([streams[sIdx][eIdx + 1], sIdx, eIdx + 1]);\n    }\n  }\n  return result;\n}\n`,
          typescript: `function mergeSortedStreams(streams: number[][]): number[] {\n  const heap: [number, number, number][] = [];\n  const swap = (i: number, j: number) => {\n    const t = heap[i];\n    heap[i] = heap[j];\n    heap[j] = t;\n  };\n  const push = (item: [number, number, number]) => {\n    heap.push(item);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (heap[p][0] <= heap[i][0]) break;\n      swap(i, p);\n      i = p;\n    }\n  };\n  const pop = (): [number, number, number] => {\n    const top = heap[0];\n    const last = heap.pop()!;\n    if (heap.length > 0) {\n      heap[0] = last;\n      let i = 0;\n      while (true) {\n        let smallest = i;\n        const l = 2 * i + 1;\n        const r = 2 * i + 2;\n        if (l < heap.length && heap[l][0] < heap[smallest][0]) smallest = l;\n        if (r < heap.length && heap[r][0] < heap[smallest][0]) smallest = r;\n        if (smallest === i) break;\n        swap(i, smallest);\n        i = smallest;\n      }\n    }\n    return top;\n  };\n\n  for (let s = 0; s < streams.length; s++) {\n    if (streams[s].length > 0) {\n      push([streams[s][0], s, 0]);\n    }\n  }\n\n  const result: number[] = [];\n  while (heap.length > 0) {\n    const [val, sIdx, eIdx] = pop();\n    result.push(val);\n    if (eIdx + 1 < streams[sIdx].length) {\n      push([streams[sIdx][eIdx + 1], sIdx, eIdx + 1]);\n    }\n  }\n  return result;\n}\n`,
          python: `import heapq\n\ndef mergeSortedStreams(streams):\n    heap = []\n    for s_idx, stream in enumerate(streams):\n        if stream:\n            heapq.heappush(heap, (stream[0], s_idx, 0))\n    result = []\n    while heap:\n        val, s_idx, e_idx = heapq.heappop(heap)\n        result.append(val)\n        if e_idx + 1 < len(streams[s_idx]):\n            heapq.heappush(heap, (streams[s_idx][e_idx + 1], s_idx, e_idx + 1))\n    return result\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Concatenating all streams and sorting takes O(n log n), which ignores the fact that each stream is already sorted.',
        'With a min-heap of size at most `k`, we only track the single smallest unconsumed item from each stream.',
        'Every time we pop the minimum item, we advance only that stream by one index and insert its next item, resulting in O(log k) work per element.',
      ],
      codeWalkthrough: [
        'Implement a lightweight binary min-heap (or use `heapq` in Python) ordered by the numeric value.',
        'Seed the heap with `[stream[0], streamIndex, 0]` for every non-empty stream.',
        'While the heap is non-empty, pop `[val, sIdx, eIdx]`, append `val` to `result`, and push `[streams[sIdx][eIdx + 1], sIdx, eIdx + 1]` if available.',
        'Return `result`.',
      ],
      keyTakeaways: [
        'K-way merge is a foundational building block in external sorting and LSM-tree database compaction.',
        'Keeping the heap size bounded by `k` instead of `n` is what lowers complexity from O(n log n) to O(n log k).',
        'Always skip empty sub-arrays before seeding the heap.',
      ],
    },
    testCases: [
      { id: 'tc-1', name: 'Sample Three Streams', input: { streams: [[1, 5, 9], [0, 2, 10], [-3, 6]] }, expected: [-3, 0, 1, 2, 5, 6, 9, 10] },
      { id: 'tc-2', name: 'With Empty Streams', input: { streams: [[], [4, 7], [], [1, 4, 8]] }, expected: [1, 4, 4, 7, 8] },
      { id: 'tc-3', name: 'All Empty', input: { streams: [[], []] }, expected: [] },
      { id: 'tc-4', name: 'Single Stream', input: { streams: [[-5, -1, 0, 3]] }, expected: [-5, -1, 0, 3] },
      { id: 'tc-5', name: 'Five Overlapping Streams', input: { streams: [[1, 10], [2, 9], [3, 8], [4, 7], [5, 6]] }, expected: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], isHidden: true },
      { id: 'tc-6', name: 'Empty Outer Array', input: { streams: [] }, expected: [], isHidden: true },
    ],
  },

  {
    id: 'three-way-partition-sort',
    slug: 'three-way-partition-sort',
    title: 'Three-Tier Priority Sort',
    difficulty: 'Medium',
    category: 'Sorting',
    functionName: 'sortByTierOrder',
    parameterNames: ['items', 'order'],
    prompt: `You are given an array of integers \`items\` and a 3-element array \`order = [first, second, third]\` containing three **distinct** integers. Every element in \`items\` is guaranteed to be one of those three values.

Rearrange \`items\` in-place (and return it) so that all occurrences of \`first\` appear before all occurrences of \`second\`, which appear before all occurrences of \`third\`.

Solve this in **O(n) time** and **O(1) extra space** in a single pass.`,
    sampleInput: `items = [1, 0, 0, -1, -1, 0, 1, 1]\norder = [0, 1, -1]`,
    sampleOutput: `[0, 0, 0, 1, 1, 1, -1, -1]`,
    constraints: [
      '0 <= items.length <= 10^5',
      'order.length === 3 with 3 distinct integers',
      'Every element in items is present in order',
    ],
    hints: [
      'Partition the array into four regions using three pointers: `low`, `mid`, and `high`.',
      'Maintain the invariants: indices `< low` hold `order[0]`, indices `[low, mid)` hold `order[1]`, indices `[mid, high]` are unclassified, and indices `> high` hold `order[2]`.',
      'When `items[mid] === order[2]`, swap with `high` and decrement `high` WITHOUT incrementing `mid`, because the swapped-in element has not been inspected yet.',
    ],
    optimalComplexity: {
      time: 'O(n)',
      space: 'O(1)',
      notes: 'Single-pass Dutch National Flag three-way partition.',
    },
    starterCode: {
      javascript: `function sortByTierOrder(items, order) {\n  // Write your code here.\n  return items;\n}\n`,
      typescript: `function sortByTierOrder(items: number[], order: number[]): number[] {\n  // Write your code here.\n  return items;\n}\n`,
      python: `def sortByTierOrder(items, order):\n    # Write your code here.\n    return items\n`,
      go: `package main\n\nfunc sortByTierOrder(items []int, order []int) []int {\n\t// Write your code here.\n\treturn items\n}\n`,
      java: `class Solution {\n    public int[] sortByTierOrder(int[] items, int[] order) {\n        // Write your code here.\n        return items;\n    }\n}\n`,
      cpp: `#include <vector>\nusing namespace std;\n\nvector<int> sortByTierOrder(vector<int> items, vector<int> order) {\n    // Write your code here.\n    return items;\n}\n`,
    },
    solutions: [
      {
        name: 'Dutch National Flag (Three-Pointer Partition)',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        explanation:
          'Maintain low, mid, and high boundaries. Swap order[0] elements to low (advancing both low and mid), leave order[1] elements in place (advancing mid), and swap order[2] elements to high (decrementing only high).',
        code: {
          javascript: `function sortByTierOrder(items, order) {\n  const [first, second] = order;\n  let low = 0;\n  let mid = 0;\n  let high = items.length - 1;\n  while (mid <= high) {\n    if (items[mid] === first) {\n      [items[low], items[mid]] = [items[mid], items[low]];\n      low++;\n      mid++;\n    } else if (items[mid] === second) {\n      mid++;\n    } else {\n      [items[mid], items[high]] = [items[high], items[mid]];\n      high--;\n    }\n  }\n  return items;\n}\n`,
          typescript: `function sortByTierOrder(items: number[], order: number[]): number[] {\n  const [first, second] = order;\n  let low = 0;\n  let mid = 0;\n  let high = items.length - 1;\n  while (mid <= high) {\n    if (items[mid] === first) {\n      [items[low], items[mid]] = [items[mid], items[low]];\n      low++;\n      mid++;\n    } else if (items[mid] === second) {\n      mid++;\n    } else {\n      [items[mid], items[high]] = [items[high], items[mid]];\n      high--;\n    }\n  }\n  return items;\n}\n`,
          python: `def sortByTierOrder(items, order):\n    first, second = order[0], order[1]\n    low, mid, high = 0, 0, len(items) - 1\n    while mid <= high:\n        if items[mid] == first:\n            items[low], items[mid] = items[mid], items[low]\n            low += 1\n            mid += 1\n        elif items[mid] == second:\n            mid += 1\n        else:\n            items[mid], items[high] = items[high], items[mid]\n            high -= 1\n    return items\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Edsger Dijkstra’s Dutch National Flag algorithm sorts three distinct buckets in a single linear pass with O(1) extra space.',
        'The secret is maintaining clean loop invariants across three pointers: everything left of `low` is `first`, everything between `low` and `mid` is `second`, everything right of `high` is `third`, and `[mid, high]` is the unknown middle.',
        'Every iteration shrinks the unknown window `high - mid + 1` by exactly 1, guaranteeing termination in at most `n` steps.',
      ],
      codeWalkthrough: [
        'Initialize `low = 0`, `mid = 0`, `high = items.length - 1`.',
        'Loop while `mid <= high`.',
        'If `items[mid] === order[0]`, swap `items[low]` and `items[mid]` and increment both `low` and `mid`.',
        'If `items[mid] === order[1]`, just increment `mid`. Otherwise (`order[2]`), swap `items[mid]` and `items[high]` and decrement `high` (re-check the new `items[mid]` on the next iteration).',
      ],
      keyTakeaways: [
        'Never increment `mid` after swapping with `high`, because the element coming from `high` has not been examined yet.',
        'Three-way partitioning is also the core technique behind Quicksort with many duplicate keys.',
        'Explicitly writing down pointer invariants prevents off-by-one bugs.',
      ],
    },
    testCases: [
      { id: 'tc-1', name: 'Sample Custom Order', input: { items: [1, 0, 0, -1, -1, 0, 1, 1], order: [0, 1, -1] }, expected: [0, 0, 0, 1, 1, 1, -1, -1] },
      { id: 'tc-2', name: 'Missing Middle Tier', input: { items: [9, 2, 9, 2, 2], order: [2, 5, 9] }, expected: [2, 2, 2, 9, 9] },
      { id: 'tc-3', name: 'Already Sorted', input: { items: [7, 7, 3, 1, 1], order: [7, 3, 1] }, expected: [7, 7, 3, 1, 1] },
      { id: 'tc-4', name: 'Empty Array', input: { items: [], order: [1, 2, 3] }, expected: [] },
      { id: 'tc-5', name: 'Reverse Order Input', input: { items: [3, 3, 2, 2, 1, 1], order: [1, 2, 3] }, expected: [1, 1, 2, 2, 3, 3], isHidden: true },
      { id: 'tc-6', name: 'Single Element', input: { items: [42], order: [10, 42, 99] }, expected: [42], isHidden: true },
    ],
  },

  {
    id: 'rotated-array-search',
    slug: 'rotated-array-search',
    title: 'Search Rotated Sorted Array',
    difficulty: 'Medium',
    category: 'Searching',
    functionName: 'searchRotatedIndex',
    parameterNames: ['nums', 'target'],
    prompt: `An array of **distinct** integers \`nums\` was originally sorted in strictly ascending order and then cyclically rotated at some unknown pivot index (for example, \`[0, 1, 2, 4, 5, 6, 7]\` might become \`[4, 5, 6, 7, 0, 1, 2]\`).

Given \`nums\` and an integer \`target\`, return the **index** of \`target\` in \`nums\`, or \`-1\` if it is not present.

Your algorithm must run in **O(log n)** time.`,
    sampleInput: `nums = [45, 61, 71, 72, 73, 0, 1, 21, 33, 37]\ntarget = 33`,
    sampleOutput: `8`,
    constraints: [
      '0 <= nums.length <= 10^5',
      'All elements in nums are distinct',
      'Must run in O(log n) time',
    ],
    hints: [
      'In a rotated sorted array, whenever you split at `mid`, at least one of the two halves `[left..mid]` or `[mid..right]` is guaranteed to be strictly sorted.',
      'Check if `nums[left] <= nums[mid]`. If true, the left half is sorted; check whether `target` falls within `[nums[left], nums[mid])`.',
      'Otherwise, the right half is sorted; check whether `target` falls within `(nums[mid], nums[right]]`. Discard the half that cannot contain `target`.',
    ],
    optimalComplexity: {
      time: 'O(log n)',
      space: 'O(1)',
      notes: 'Modified binary search halves the search range every iteration.',
    },
    starterCode: {
      javascript: `function searchRotatedIndex(nums, target) {\n  // Write your code here.\n  return -1;\n}\n`,
      typescript: `function searchRotatedIndex(nums: number[], target: number): number {\n  // Write your code here.\n  return -1;\n}\n`,
      python: `def searchRotatedIndex(nums, target):\n    # Write your code here.\n    return -1\n`,
      go: `package main\n\nfunc searchRotatedIndex(nums []int, target int) int {\n\t// Write your code here.\n\treturn -1\n}\n`,
      java: `class Solution {\n    public int searchRotatedIndex(int[] nums, int target) {\n        // Write your code here.\n        return -1;\n    }\n}\n`,
      cpp: `#include <vector>\nusing namespace std;\n\nint searchRotatedIndex(vector<int> nums, int target) {\n    // Write your code here.\n    return -1;\n}\n`,
    },
    solutions: [
      {
        name: 'Single-Pass Modified Binary Search',
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(1)',
        explanation:
          'At each step, determine which half around mid is cleanly sorted. If target lies within that sorted half’s bounds, narrow into it; otherwise search the opposite half.',
        code: {
          javascript: `function searchRotatedIndex(nums, target) {\n  let left = 0;\n  let right = nums.length - 1;\n  while (left <= right) {\n    const mid = left + ((right - left) >> 1);\n    if (nums[mid] === target) return mid;\n    if (nums[left] <= nums[mid]) {\n      if (target >= nums[left] && target < nums[mid]) {\n        right = mid - 1;\n      } else {\n        left = mid + 1;\n      }\n    } else {\n      if (target > nums[mid] && target <= nums[right]) {\n        left = mid + 1;\n      } else {\n        right = mid - 1;\n      }\n    }\n  }\n  return -1;\n}\n`,
          typescript: `function searchRotatedIndex(nums: number[], target: number): number {\n  let left = 0;\n  let right = nums.length - 1;\n  while (left <= right) {\n    const mid = left + ((right - left) >> 1);\n    if (nums[mid] === target) return mid;\n    if (nums[left] <= nums[mid]) {\n      if (target >= nums[left] && target < nums[mid]) {\n        right = mid - 1;\n      } else {\n        left = mid + 1;\n      }\n    } else {\n      if (target > nums[mid] && target <= nums[right]) {\n        left = mid + 1;\n      } else {\n        right = mid - 1;\n      }\n    }\n  }\n  return -1;\n}\n`,
          python: `def searchRotatedIndex(nums, target):\n    left, right = 0, len(nums) - 1\n    while left <= right:\n        mid = left + (right - left) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[left] <= nums[mid]:\n            if nums[left] <= target < nums[mid]:\n                right = mid - 1\n            else:\n                left = mid + 1\n        else:\n            if nums[mid] < target <= nums[right]:\n                left = mid + 1\n            else:\n                right = mid - 1\n    return -1\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'A rotated sorted array has at most one "cliff" where the sequence drops from the maximum value back to the minimum value.',
        'When we compute `mid`, that cliff lies in either the left half or the right half, meaning the OTHER half is completely monotonic (sorted).',
        'We can test in O(1) whether `target` falls inside the sorted half’s `[min, max]` range. If yes, search there; if no, it must be in the other half.',
      ],
      codeWalkthrough: [
        'Initialize `left = 0`, `right = nums.length - 1` and loop while `left <= right`.',
        'Compute `mid` and return immediately if `nums[mid] === target`.',
        'Use `nums[left] <= nums[mid]` (note the `<=` to handle 2-element windows where `left === mid`) to check if the left half is sorted.',
        'Compare `target` against the sorted half’s endpoints to decide whether to move `left = mid + 1` or `right = mid - 1`.',
      ],
      keyTakeaways: [
        'Use `<=` in `nums[left] <= nums[mid]` so two-element subarrays classify the left half properly.',
        'Binary search applies whenever you can reliably eliminate half of the remaining candidates per comparison.',
        'Always test unrotated arrays (rotation = 0), 1-element arrays, and missing targets.',
      ],
    },
    testCases: [
      { id: 'tc-1', name: 'Sample Rotated Array', input: { nums: [45, 61, 71, 72, 73, 0, 1, 21, 33, 37], target: 33 }, expected: 8 },
      { id: 'tc-2', name: 'Target In Left Sorted Half', input: { nums: [45, 61, 71, 72, 73, 0, 1, 21, 33, 37], target: 61 }, expected: 1 },
      { id: 'tc-3', name: 'Target Not Found', input: { nums: [4, 5, 6, 7, 0, 1, 2], target: 3 }, expected: -1 },
      { id: 'tc-4', name: 'Two Elements Rotated', input: { nums: [3, 1], target: 1 }, expected: 1 },
      { id: 'tc-5', name: 'Unrotated Array', input: { nums: [1, 3, 5, 7, 9], target: 7 }, expected: 3, isHidden: true },
      { id: 'tc-6', name: 'Empty Array', input: { nums: [], target: 5 }, expected: -1, isHidden: true },
    ],
  },

  {
    id: 'phone-digit-mnemonics',
    slug: 'phone-digit-mnemonics',
    title: 'Keypad Letter Combinations',
    difficulty: 'Hard',
    category: 'Recursion',
    functionName: 'generateMnemonics',
    parameterNames: ['digits'],
    prompt: `On a classic telephone keypad, each digit maps to a fixed set of characters:
- \`"0"\` -> \`"0"\`, \`"1"\` -> \`"1"\`
- \`"2"\` -> \`"abc"\`, \`"3"\` -> \`"def"\`, \`"4"\` -> \`"ghi"\`, \`"5"\` -> \`"jkl"\`
- \`"6"\` -> \`"mno"\`, \`"7"\` -> \`"pqrs"\`, \`"8"\` -> \`"tuv"\`, \`"9"\` -> \`"wxyz"\`

Given a non-empty string of digits \`digits\`, return an array of all possible mnemonic strings that the digit sequence can represent, ordered lexicographically (following the keypad character order above).`,
    sampleInput: `digits = "1905"`,
    sampleOutput: `["1w0j", "1w0k", "1w0l", "1x0j", "1x0k", "1x0l", "1y0j", "1y0k", "1y0l", "1z0j", "1z0k", "1z0l"]`,
    constraints: [
      '1 <= digits.length <= 10',
      'digits consists only of characters "0" through "9"',
      'Order matches the natural keypad letter ordering',
    ],
    hints: [
      'At position `idx` in `digits`, there are between 1 and 4 character choices. This forms a decision tree of depth `digits.length`.',
      'Use backtracking: maintain a mutable character array `current` of length `digits.length`.',
      'When `idx === digits.length`, join `current` into a string and push it to `results`. Otherwise, iterate over the mapped letters for `digits[idx]`, set `current[idx] = letter`, and recurse on `idx + 1`.',
    ],
    optimalComplexity: {
      time: 'O(4^n * n)',
      space: 'O(4^n * n)',
      notes: 'Up to 4 choices per digit (7 and 9), and each of the up to 4^n output strings has length n.',
    },
    starterCode: {
      javascript: `function generateMnemonics(digits) {\n  // Write your code here.\n  return [];\n}\n`,
      typescript: `function generateMnemonics(digits: string): string[] {\n  // Write your code here.\n  return [];\n}\n`,
      python: `def generateMnemonics(digits):\n    # Write your code here.\n    return []\n`,
      go: `package main\n\nfunc generateMnemonics(digits string) []string {\n\t// Write your code here.\n\treturn []string{}\n}\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public List<String> generateMnemonics(String digits) {\n        // Write your code here.\n        return new ArrayList<>();\n    }\n}\n`,
      cpp: `#include <vector>\n#include <string>\nusing namespace std;\n\nvector<string> generateMnemonics(string digits) {\n    // Write your code here.\n    return {};\n}\n`,
    },
    solutions: [
      {
        name: 'Backtracking Recursion',
        timeComplexity: 'O(4^n * n)',
        spaceComplexity: 'O(4^n * n)',
        explanation:
          'Recursively assign one mapped character at index idx, advance to idx + 1, and snapshot the buffer into results whenever idx reaches digits.length.',
        code: {
          javascript: `function generateMnemonics(digits) {\n  const KEYPAD = {\n    '0': '0', '1': '1', '2': 'abc', '3': 'def', '4': 'ghi',\n    '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz',\n  };\n  const results = [];\n  const buffer = new Array(digits.length);\n  function backtrack(idx) {\n    if (idx === digits.length) {\n      results.push(buffer.join(''));\n      return;\n    }\n    const letters = KEYPAD[digits[idx]];\n    for (let i = 0; i < letters.length; i++) {\n      buffer[idx] = letters[i];\n      backtrack(idx + 1);\n    }\n  }\n  backtrack(0);\n  return results;\n}\n`,
          typescript: `function generateMnemonics(digits: string): string[] {\n  const KEYPAD: Record<string, string> = {\n    '0': '0', '1': '1', '2': 'abc', '3': 'def', '4': 'ghi',\n    '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz',\n  };\n  const results: string[] = [];\n  const buffer = new Array<string>(digits.length);\n  function backtrack(idx: number): void {\n    if (idx === digits.length) {\n      results.push(buffer.join(''));\n      return;\n    }\n    const letters = KEYPAD[digits[idx]];\n    for (let i = 0; i < letters.length; i++) {\n      buffer[idx] = letters[i];\n      backtrack(idx + 1);\n    }\n  }\n  backtrack(0);\n  return results;\n}\n`,
          python: `def generateMnemonics(digits):\n    keypad = {\n        '0': '0', '1': '1', '2': 'abc', '3': 'def', '4': 'ghi',\n        '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz',\n    }\n    results = []\n    buffer = [''] * len(digits)\n    def backtrack(idx):\n        if idx == len(digits):\n            results.append(''.join(buffer))\n            return\n        for ch in keypad[digits[idx]]:\n            buffer[idx] = ch\n            backtrack(idx + 1)\n    backtrack(0)\n    return results\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Each position in `digits` independently branches into 1, 3, or 4 possible characters, making this a Cartesian product naturally solved with recursive backtracking.',
        'Reusing a single fixed-length `buffer` array avoids allocating intermediate prefix strings at every internal node of the recursion tree.',
        'Because the keypad strings (`"abc"`, `"wxyz"`, etc.) are already sorted alphabetically, visiting them in order automatically produces lexicographically sorted output.',
      ],
      codeWalkthrough: [
        'Define the `KEYPAD` mapping for digits `"0"` through `"9"`.',
        'Allocate `buffer` of size `digits.length` and `results = []`.',
        'In `backtrack(idx)`, if `idx === digits.length`, join `buffer` and append to `results`.',
        'Otherwise loop over every character in `KEYPAD[digits[idx]]`, write it to `buffer[idx]`, and recurse on `idx + 1`.',
      ],
      keyTakeaways: [
        'For exponential generation problems, output size itself sets the lower bound on time and space complexity.',
        'Overwriting `buffer[idx]` in place keeps backtracking clean and eliminates push/pop bugs.',
        'Digits `0` and `1` act as pass-through characters with branching factor 1.',
      ],
    },
    testCases: [
      {
        id: 'tc-1',
        name: 'Sample 1905',
        input: { digits: '1905' },
        expected: ['1w0j', '1w0k', '1w0l', '1x0j', '1x0k', '1x0l', '1y0j', '1y0k', '1y0l', '1z0j', '1z0k', '1z0l'],
      },
      {
        id: 'tc-2',
        name: 'Two Letter Digits',
        input: { digits: '23' },
        expected: ['ad', 'ae', 'af', 'bd', 'be', 'bf', 'cd', 'ce', 'cf'],
      },
      {
        id: 'tc-3',
        name: 'Only Zeros And Ones',
        input: { digits: '1010' },
        expected: ['1010'],
      },
      {
        id: 'tc-4',
        name: 'Single Four-Letter Digit',
        input: { digits: '7' },
        expected: ['p', 'q', 'r', 's'],
      },
      {
        id: 'tc-5',
        name: 'Mixed Digit 8 and 0',
        input: { digits: '802' },
        expected: ['t0a', 't0b', 't0c', 'u0a', 'u0b', 'u0c', 'v0a', 'v0b', 'v0c'],
        isHidden: true,
      },
      {
        id: 'tc-6',
        name: 'Single Digit 1',
        input: { digits: '1' },
        expected: ['1'],
        isHidden: true,
      },
    ],
  },

  {
    id: 'minimum-platform-scheduling',
    slug: 'minimum-platform-scheduling',
    title: 'Minimum Meeting Rooms Needed',
    difficulty: 'Hard',
    category: 'Greedy Algorithms',
    functionName: 'minMeetingRooms',
    parameterNames: ['intervals'],
    prompt: `You are given an array of meeting time intervals \`intervals\` where each entry is \`[start, end]\` with \`start < end\`.

Return the **minimum number of conference rooms** required so that every meeting can take place without overlap.

If one meeting ends at time \`t\` and another meeting starts at exact time \`t\`, they **do not** conflict and may reuse the same room.`,
    sampleInput: `intervals = [[0, 4], [2, 6], [4, 7], [5, 9], [8, 10]]`,
    sampleOutput: `3`,
    constraints: [
      '0 <= intervals.length <= 10^5',
      '0 <= start < end <= 10^9',
      'Back-to-back meetings [a, t] and [t, b] share 1 room',
    ],
    hints: [
      'The minimum number of rooms equals the maximum number of meetings happening simultaneously at any instant.',
      'Separate the start times and end times into two independent arrays and sort both in ascending order.',
      'Use two pointers (`s` and `e`): whenever `starts[s] < ends[e]`, a new room is needed (`rooms++`, `s++`); otherwise a meeting has ended before or at `starts[s]`, freeing a room (`rooms--`, `e++`). Track the peak `rooms`.',
    ],
    optimalComplexity: {
      time: 'O(n log n)',
      space: 'O(n)',
      notes: 'Sorting start and end timestamps dominates; the sweep-line scan runs in O(n).',
    },
    starterCode: {
      javascript: `function minMeetingRooms(intervals) {\n  // Write your code here.\n  return 0;\n}\n`,
      typescript: `function minMeetingRooms(intervals: [number, number][]): number {\n  // Write your code here.\n  return 0;\n}\n`,
      python: `def minMeetingRooms(intervals):\n    # Write your code here.\n    return 0\n`,
      go: `package main\n\nfunc minMeetingRooms(intervals [][]int) int {\n\t// Write your code here.\n\treturn 0\n}\n`,
      java: `class Solution {\n    public int minMeetingRooms(int[][] intervals) {\n        // Write your code here.\n        return 0;\n    }\n}\n`,
      cpp: `#include <vector>\nusing namespace std;\n\nint minMeetingRooms(vector<vector<int>> intervals) {\n    // Write your code here.\n    return 0;\n}\n`,
    },
    solutions: [
      {
        name: 'Chronological Two-Pointer Sweep',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
        explanation:
          'Sort all start times and all end times independently. Walk chronologically: if the next start is strictly before the earliest active end, we need another room; otherwise a room frees up first.',
        code: {
          javascript: `function minMeetingRooms(intervals) {\n  if (intervals.length === 0) return 0;\n  const starts = intervals.map((iv) => iv[0]).sort((a, b) => a - b);\n  const ends = intervals.map((iv) => iv[1]).sort((a, b) => a - b);\n  let s = 0;\n  let e = 0;\n  let active = 0;\n  let maxRooms = 0;\n  while (s < starts.length) {\n    if (starts[s] < ends[e]) {\n      active++;\n      if (active > maxRooms) maxRooms = active;\n      s++;\n    } else {\n      active--;\n      e++;\n    }\n  }\n  return maxRooms;\n}\n`,
          typescript: `function minMeetingRooms(intervals: [number, number][]): number {\n  if (intervals.length === 0) return 0;\n  const starts = intervals.map((iv) => iv[0]).sort((a, b) => a - b);\n  const ends = intervals.map((iv) => iv[1]).sort((a, b) => a - b);\n  let s = 0;\n  let e = 0;\n  let active = 0;\n  let maxRooms = 0;\n  while (s < starts.length) {\n    if (starts[s] < ends[e]) {\n      active++;\n      if (active > maxRooms) maxRooms = active;\n      s++;\n    } else {\n      active--;\n      e++;\n    }\n  }\n  return maxRooms;\n}\n`,
          python: `def minMeetingRooms(intervals):\n    if not intervals:\n        return 0\n    starts = sorted(iv[0] for iv in intervals)\n    ends = sorted(iv[1] for iv in intervals)\n    s = e = active = max_rooms = 0\n    while s < len(starts):\n        if starts[s] < ends[e]:\n            active += 1\n            if active > max_rooms:\n                max_rooms = active\n            s += 1\n        else:\n            active -= 1\n            e += 1\n    return max_rooms\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'We do not care which specific meeting finishes, only how many meetings are active at the same moment. Decoupling start events from end events turns the problem into a clean chronological sweep.',
        'At any timestamp where a meeting ends and another starts simultaneously (`starts[s] === ends[e]`), processing the end event first (`else` branch) frees the room before the new meeting occupies it.',
        'The peak value of `active` across the sweep is both necessary (all those meetings overlap at once) and sufficient (we can greedily assign any free room to the next starting meeting).',
      ],
      codeWalkthrough: [
        'Return `0` if `intervals` is empty.',
        'Extract `starts` and `ends` into two sorted arrays.',
        'Use pointers `s` and `e`: while `s < starts.length`, compare `starts[s]` with `ends[e]`.',
        'If `starts[s] < ends[e]`, increment `active`, update `maxRooms`, and advance `s`. Otherwise decrement `active` and advance `e`.',
      ],
      keyTakeaways: [
        'Interval overlap count problems often simplify dramatically when split into sorted start and end event streams.',
        'Strict `<` vs `<=` controls whether touching endpoints `[a, t]` and `[t, b]` conflict.',
        'This greedy sweep achieves the exact same O(n log n) bound as a min-heap of end times, with simpler code.',
      ],
    },
    testCases: [
      { id: 'tc-1', name: 'Sample Staggered Meetings', input: { intervals: [[0, 4], [2, 6], [4, 7], [5, 9], [8, 10]] }, expected: 3 },
      { id: 'tc-2', name: 'All Overlapping', input: { intervals: [[1, 10], [2, 9], [3, 8], [4, 7]] }, expected: 4 },
      { id: 'tc-3', name: 'Back-To-Back Chain', input: { intervals: [[0, 2], [2, 5], [5, 8], [8, 12]] }, expected: 1 },
      { id: 'tc-4', name: 'Empty Schedule', input: { intervals: [] }, expected: 0 },
      { id: 'tc-5', name: 'Unsorted Input Peak 3', input: { intervals: [[10, 15], [1, 5], [2, 6], [4, 8], [6, 10]] }, expected: 3, isHidden: true },
      { id: 'tc-6', name: 'Single Meeting', input: { intervals: [[7, 9]] }, expected: 1, isHidden: true },
    ],
  },

  {
    id: 'tree-max-path-sum',
    slug: 'tree-max-path-sum',
    title: 'Maximum Binary Tree Path Sum',
    difficulty: 'Hard',
    category: 'Binary Trees',
    functionName: 'maxTreePathSum',
    parameterNames: ['tree'],
    prompt: `Given a non-empty binary tree represented as nested objects:
\`{ value: number, left: TreeNode | null, right: TreeNode | null }\`
return the **maximum sum of any non-empty path** in the tree.

A **path** is a sequence of connected nodes where each node appears at most once. It may start and end at **any** nodes in the tree (it does not need to pass through the root or end at a leaf). Node values may be negative.`,
    sampleInput: `tree = {\n  value: -10,\n  left: { value: 9, left: null, right: null },\n  right: {\n    value: 20,\n    left: { value: 15, left: null, right: null },\n    right: { value: 7, left: null, right: null }\n  }\n}`,
    sampleOutput: `42`,
    constraints: [
      '1 <= number of nodes <= 10^4',
      '-10^4 <= node.value <= 10^4',
      'Paths must contain at least one node',
    ],
    hints: [
      'For any node acting as the highest point (turning point) of a path, the best path through it is `node.value + max(0, leftGain) + max(0, rightGain)`.',
      'However, when returning a gain upward to the node’s parent, a path cannot split into both branches, it can only continue down ONE side: `node.value + max(0, leftGain, rightGain)`.',
      'Use post-order DFS to compute each subtree’s single-branch gain while updating a global `bestSum` with the split path sum at every node.',
    ],
    optimalComplexity: {
      time: 'O(n)',
      space: 'O(h)',
      notes: 'Single post-order DFS traversal; call stack space equals tree height h.',
    },
    starterCode: {
      javascript: `function maxTreePathSum(tree) {\n  // Write your code here.\n  return 0;\n}\n`,
      typescript: `interface TreeNode {\n  value: number;\n  left: TreeNode | null;\n  right: TreeNode | null;\n}\n\nfunction maxTreePathSum(tree: TreeNode): number {\n  // Write your code here.\n  return 0;\n}\n`,
      python: `def maxTreePathSum(tree):\n    # Write your code here.\n    return 0\n`,
      go: `package main\n\ntype TreeNode struct {\n\tValue int\n\tLeft  *TreeNode\n\tRight *TreeNode\n}\n\nfunc maxTreePathSum(tree *TreeNode) int {\n\t// Write your code here.\n\treturn 0\n}\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int maxTreePathSum(Map<String, Object> tree) {\n        // Write your code here.\n        return 0;\n    }\n}\n`,
      cpp: `struct TreeNode { int value; TreeNode* left; TreeNode* right; };\n\nint maxTreePathSum(TreeNode* tree) {\n    // Write your code here.\n    return 0;\n}\n`,
    },
    solutions: [
      {
        name: 'Post-Order DFS Gain Tracking',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
        explanation:
          'At every node, compute the best positive downward branch gain from left and right children. Update the global maximum with the arch path (leftGain + node.value + rightGain), and return the best single-branch gain to the parent.',
        code: {
          javascript: `function maxTreePathSum(tree) {\n  let best = -Infinity;\n  function maxGain(node) {\n    if (node === null) return 0;\n    const leftGain = Math.max(0, maxGain(node.left));\n    const rightGain = Math.max(0, maxGain(node.right));\n    const archSum = node.value + leftGain + rightGain;\n    if (archSum > best) best = archSum;\n    return node.value + Math.max(leftGain, rightGain);\n  }\n  maxGain(tree);\n  return best;\n}\n`,
          typescript: `interface TreeNode {\n  value: number;\n  left: TreeNode | null;\n  right: TreeNode | null;\n}\n\nfunction maxTreePathSum(tree: TreeNode): number {\n  let best = -Infinity;\n  function maxGain(node: TreeNode | null): number {\n    if (node === null) return 0;\n    const leftGain = Math.max(0, maxGain(node.left));\n    const rightGain = Math.max(0, maxGain(node.right));\n    const archSum = node.value + leftGain + rightGain;\n    if (archSum > best) best = archSum;\n    return node.value + Math.max(leftGain, rightGain);\n  }\n  maxGain(tree);\n  return best;\n}\n`,
          python: `def maxTreePathSum(tree):\n    best = float('-inf')\n    def max_gain(node):\n        nonlocal best\n        if node is None:\n            return 0\n        left_gain = max(0, max_gain(node["left"]))\n        right_gain = max(0, max_gain(node["right"]))\n        arch_sum = node["value"] + left_gain + right_gain\n        if arch_sum > best:\n            best = arch_sum\n        return node["value"] + max(left_gain, right_gain)\n    max_gain(tree)\n    return best\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Every path in a binary tree has a unique highest node (its lowest common ancestor). At that turning point, the path can include both a left downward branch and a right downward branch.',
        'If a child subtree’s best downward gain is negative, we are better off excluding it completely, hence `Math.max(0, maxGain(child))`.',
        'Crucially, we initialize `best = -Infinity` (not `0`), because if every node in the tree is negative, the optimal non-empty path is the single least-negative node.',
      ],
      codeWalkthrough: [
        'Initialize `best = -Infinity`.',
        'In `maxGain(node)`, return `0` for `null` nodes.',
        'Recursively compute `leftGain = max(0, maxGain(node.left))` and `rightGain = max(0, maxGain(node.right))`.',
        'Update `best = max(best, node.value + leftGain + rightGain)`, then return `node.value + max(leftGain, rightGain)` upward.',
      ],
      keyTakeaways: [
        'Distinguish clearly between what a node can contribute *as a turning point* vs. *as a single branch to its parent*.',
        'Never initialize a maximum-sum accumulator to `0` when all inputs can be negative.',
        'Post-order DFS is the standard pattern for bottom-up tree DP.',
      ],
    },
    testCases: [
      {
        id: 'tc-1',
        name: 'Sample Arch Through 20',
        input: {
          tree: {
            value: -10,
            left: { value: 9, left: null, right: null },
            right: {
              value: 20,
              left: { value: 15, left: null, right: null },
              right: { value: 7, left: null, right: null },
            },
          },
        },
        expected: 42,
      },
      {
        id: 'tc-2',
        name: 'All Negative Values',
        input: {
          tree: {
            value: -8,
            left: { value: -3, left: null, right: null },
            right: { value: -12, left: null, right: null },
          },
        },
        expected: -3,
      },
      {
        id: 'tc-3',
        name: 'Single Positive Node',
        input: { tree: { value: 7, left: null, right: null } },
        expected: 7,
      },
      {
        id: 'tc-4',
        name: 'Full Positive Tree',
        input: {
          tree: {
            value: 1,
            left: { value: 2, left: { value: 4, left: null, right: null }, right: { value: 5, left: null, right: null } },
            right: { value: 3, left: { value: 6, left: null, right: null }, right: { value: 7, left: null, right: null } },
          },
        },
        expected: 18,
      },
      {
        id: 'tc-5',
        name: 'Skip Negative Subtrees',
        input: {
          tree: {
            value: 5,
            left: { value: -4, left: { value: 10, left: null, right: null }, right: null },
            right: { value: 3, left: null, right: { value: -2, left: null, right: null } },
          },
        },
        expected: 14,
        isHidden: true,
      },
      {
        id: 'tc-6',
        name: 'Deep Subtree Beats Root',
        input: {
          tree: {
            value: -50,
            left: {
              value: 10,
              left: { value: 12, left: null, right: null },
              right: { value: 15, left: null, right: null },
            },
            right: { value: 2, left: null, right: null },
          },
        },
        expected: 37,
        isHidden: true,
      },
    ],
  },

  {
    id: 'multi-pattern-trie-matcher',
    slug: 'multi-pattern-trie-matcher',
    title: 'Multi-Word Prefix & Substring Scanner',
    difficulty: 'Hard',
    category: 'Tries',
    functionName: 'matchDictionaryWords',
    parameterNames: ['document', 'words'],
    prompt: `Given a string \`document\` and an array of non-empty target strings \`words\`, return an array of booleans of the same length as \`words\` where index \`i\` is \`true\` if \`words[i]\` occurs as a **contiguous substring** inside \`document\`, and \`false\` otherwise.

Build a **Trie (Prefix Tree)** from \`words\` and scan \`document\` against it rather than calling built-in substring search repeatedly for every word.`,
    sampleInput: `document = "algoforge builds sharp engineers"\nwords = ["forge", "sharp", "algo", "binary", "engineer"]`,
    sampleOutput: `[true, true, true, false, true]`,
    constraints: [
      '0 <= document.length <= 5 * 10^4',
      '0 <= words.length <= 10^3',
      '1 <= words[i].length <= 100',
    ],
    hints: [
      'Insert every word from `words` into a Trie, marking the terminal node with the word string (or its index/indices).',
      'For every starting index `i` in `document`, walk down the Trie following `document[j]` for `j = i, i + 1, ...` until a character is missing from the current Trie node.',
      'Whenever you step onto a node marked as an end-of-word, record that word as found. Handle duplicate entries in `words` cleanly by checking a `found` Set at the end.',
    ],
    optimalComplexity: {
      time: 'O(N * L + W * L)',
      space: 'O(W * L)',
      notes: 'N = document.length, W = words.length, L = max word length. Stops early as soon as a prefix mismatches.',
    },
    starterCode: {
      javascript: `function matchDictionaryWords(document, words) {\n  // Write your code here.\n  return [];\n}\n`,
      typescript: `function matchDictionaryWords(document: string, words: string[]): boolean[] {\n  // Write your code here.\n  return [];\n}\n`,
      python: `def matchDictionaryWords(document, words):\n    # Write your code here.\n    return []\n`,
      go: `package main\n\nfunc matchDictionaryWords(document string, words []string) []bool {\n\t// Write your code here.\n\treturn []bool{}\n}\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public List<Boolean> matchDictionaryWords(String document, String[] words) {\n        // Write your code here.\n        return new ArrayList<>();\n    }\n}\n`,
      cpp: `#include <vector>\n#include <string>\nusing namespace std;\n\nvector<bool> matchDictionaryWords(string document, vector<string> words) {\n    // Write your code here.\n    return {};\n}\n`,
    },
    solutions: [
      {
        name: 'Word Trie + Document Prefix Scan',
        timeComplexity: 'O(N * L + W * L)',
        spaceComplexity: 'O(W * L)',
        explanation:
          'Insert all target words into a Trie, storing the completed word at terminal nodes. For each starting index in document, descend the Trie character by character, recording any completed word into a Set.',
        code: {
          javascript: `function matchDictionaryWords(document, words) {\n  const root = {};\n  const END = '*';\n  for (const word of words) {\n    let node = root;\n    for (const ch of word) {\n      if (!(ch in node)) node[ch] = {};\n      node = node[ch];\n    }\n    node[END] = word;\n  }\n\n  const found = new Set();\n  for (let i = 0; i < document.length; i++) {\n    let node = root;\n    for (let j = i; j < document.length; j++) {\n      const ch = document[j];\n      if (!(ch in node)) break;\n      node = node[ch];\n      if (END in node) {\n        found.add(node[END]);\n      }\n    }\n  }\n\n  return words.map((w) => found.has(w));\n}\n`,
          typescript: `interface TrieNode {\n  [key: string]: TrieNode | string | undefined;\n}\n\nfunction matchDictionaryWords(document: string, words: string[]): boolean[] {\n  const root: TrieNode = {};\n  const END = '*';\n  for (const word of words) {\n    let node = root;\n    for (const ch of word) {\n      if (!node[ch]) node[ch] = {};\n      node = node[ch] as TrieNode;\n    }\n    node[END] = word;\n  }\n\n  const found = new Set<string>();\n  for (let i = 0; i < document.length; i++) {\n    let node = root;\n    for (let j = i; j < document.length; j++) {\n      const ch = document[j];\n      if (!node[ch]) break;\n      node = node[ch] as TrieNode;\n      if (typeof node[END] === 'string') {\n        found.add(node[END] as string);\n      }\n    }\n  }\n\n  return words.map((w) => found.has(w));\n}\n`,
          python: `def matchDictionaryWords(document, words):\n    root = {}\n    end_key = None\n    for word in words:\n        node = root\n        for ch in word:\n            if ch not in node:\n                node[ch] = {}\n            node = node[ch]\n        node[end_key] = word\n\n    found = set()\n    n = len(document)\n    for i in range(n):\n        node = root\n        for j in range(i, n):\n            ch = document[j]\n            if ch not in node:\n                break\n            node = node[ch]\n            if end_key in node:\n                found.add(node[end_key])\n\n    return [w in found for w in words]\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Searching `W` dictionary words independently against a document takes O(W * N * L) time in the worst case.',
        'Inserting all `W` words into a single Trie shares common prefixes and lets us test all `W` words simultaneously from any starting position `i` in `document`.',
        'Notice that we do NOT stop when we hit an `END` marker, a shorter word (like `"algo"`) might be a prefix of a longer word (like `"algoforge"`), so we keep descending until a character misses.',
      ],
      codeWalkthrough: [
        'Build a dictionary-based Trie from `words`, marking terminal nodes with a sentinel key storing the word.',
        'Create a `found` set to record matched words.',
        'For each start index `i` in `document`, walk `j` forward while `document[j]` exists in the current Trie node, adding any `END` words encountered.',
        'Map the original `words` array to `found.has(word)` so ordering and duplicates are preserved.',
      ],
      keyTakeaways: [
        'Tries shine whenever multiple patterns share prefixes or must be matched simultaneously against a stream.',
        'Never `break` upon finding a terminal marker, longer words may continue beneath the same node.',
        'For even larger alphabets/documents, Aho-Corasick extends this Trie with failure links for O(N + total matches) time.',
      ],
    },
    testCases: [
      {
        id: 'tc-1',
        name: 'Sample Tech Sentence',
        input: { document: 'algoforge builds sharp engineers', words: ['forge', 'sharp', 'algo', 'binary', 'engineer'] },
        expected: [true, true, true, false, true],
      },
      {
        id: 'tc-2',
        name: 'Prefix Inside Longer Word',
        input: { document: 'carpet', words: ['car', 'carp', 'carpet', 'pet', 'pets'] },
        expected: [true, true, true, true, false],
      },
      {
        id: 'tc-3',
        name: 'Empty Document',
        input: { document: '', words: ['a', 'bc'] },
        expected: [false, false],
      },
      {
        id: 'tc-4',
        name: 'Case Sensitivity',
        input: { document: 'Hello World', words: ['hello', 'Hello', 'World', 'world'] },
        expected: [false, true, true, false],
      },
      {
        id: 'tc-5',
        name: 'Duplicate Target Words',
        input: { document: 'abracadabra', words: ['abra', 'cad', 'abra', 'xyz'] },
        expected: [true, true, true, false],
        isHidden: true,
      },
      {
        id: 'tc-6',
        name: 'Empty Words Array',
        input: { document: 'anything', words: [] },
        expected: [],
        isHidden: true,
      },
    ],
  },

  {
    id: 'topological-task-planner',
    slug: 'topological-task-planner',
    title: 'Dependency Build Order',
    difficulty: 'Hard',
    category: 'Graphs',
    functionName: 'resolveBuildOrder',
    parameterNames: ['tasks', 'dependencies'],
    prompt: `You are given:
- \`tasks\`: an array of unique task name strings
- \`dependencies\`: an array of directed pairs \`[prereq, task]\`, meaning \`prereq\` must finish before \`task\` can begin.

Return a valid execution order containing all tasks such that every dependency is respected. To make the output deterministic, whenever multiple tasks are ready to run at the same time (have 0 remaining prerequisites), **always pick the lexicographically smallest task name first**.

If no valid order exists (due to a dependency cycle), return an empty array \`[]\`.`,
    sampleInput: `tasks = ["build", "lint", "test", "deploy", "docs"]\ndependencies = [["lint", "build"], ["build", "test"], ["test", "deploy"], ["build", "docs"]]`,
    sampleOutput: `["lint", "build", "docs", "test", "deploy"]`,
    constraints: [
      '0 <= tasks.length <= 10^4',
      '0 <= dependencies.length <= 2 * 10^4',
      'All task names in dependencies exist in tasks',
      'Tie-break ready tasks in ascending lexicographical order',
    ],
    hints: [
      'Model the problem as a directed graph where each pair [prereq, task] adds a directed edge prereq -> task and increments inDegree[task].',
      'Use Kahn’s algorithm (BFS topological sort): collect all tasks with inDegree === 0 into a ready pool.',
      'Repeatedly extract the lexicographically smallest task from the ready pool, append it to order, decrement its neighbors’ in-degrees, and add newly zero-in-degree neighbors. If order.length !== tasks.length, a cycle exists -> return [].',
    ],
    optimalComplexity: {
      time: 'O((V + E) log V)',
      space: 'O(V + E)',
      notes: 'Kahn’s algorithm with a min-heap (or sorted ready queue) for lexicographical tie-breaking.',
    },
    starterCode: {
      javascript: `function resolveBuildOrder(tasks, dependencies) {\n  // Write your code here.\n  return [];\n}\n`,
      typescript: `function resolveBuildOrder(tasks: string[], dependencies: [string, string][]): string[] {\n  // Write your code here.\n  return [];\n}\n`,
      python: `def resolveBuildOrder(tasks, dependencies):\n    # Write your code here.\n    return []\n`,
      go: `package main\n\nfunc resolveBuildOrder(tasks []string, dependencies [][]string) []string {\n\t// Write your code here.\n\treturn []string{}\n}\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public List<String> resolveBuildOrder(List<String> tasks, List<List<String>> dependencies) {\n        // Write your code here.\n        return new ArrayList<>();\n    }\n}\n`,
      cpp: `#include <vector>\n#include <string>\nusing namespace std;\n\nvector<string> resolveBuildOrder(vector<string> tasks, vector<vector<string>> dependencies) {\n    // Write your code here.\n    return {};\n}\n`,
    },
    solutions: [
      {
        name: "Kahn's Algorithm with Min-Heap Tie-Breaking",
        timeComplexity: 'O((V + E) log V)',
        spaceComplexity: 'O(V + E)',
        explanation:
          'Build an adjacency list and in-degree map for all tasks. Push all zero-in-degree tasks into a min-heap keyed by task name. Repeatedly pop the lexicographically smallest ready task and decrement its dependents’ in-degrees.',
        code: {
          javascript: `function resolveBuildOrder(tasks, dependencies) {\n  const adj = new Map();\n  const inDegree = new Map();\n  for (const t of tasks) {\n    adj.set(t, []);\n    inDegree.set(t, 0);\n  }\n  for (const [prereq, task] of dependencies) {\n    adj.get(prereq).push(task);\n    inDegree.set(task, inDegree.get(task) + 1);\n  }\n\n  const heap = [];\n  const swap = (i, j) => { const tmp = heap[i]; heap[i] = heap[j]; heap[j] = tmp; };\n  const push = (val) => {\n    heap.push(val);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (heap[p] <= heap[i]) break;\n      swap(i, p);\n      i = p;\n    }\n  };\n  const pop = () => {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length > 0) {\n      heap[0] = last;\n      let i = 0;\n      while (true) {\n        let s = i;\n        const l = 2 * i + 1;\n        const r = 2 * i + 2;\n        if (l < heap.length && heap[l] < heap[s]) s = l;\n        if (r < heap.length && heap[r] < heap[s]) s = r;\n        if (s === i) break;\n        swap(i, s);\n        i = s;\n      }\n    }\n    return top;\n  };\n\n  for (const [t, deg] of inDegree.entries()) {\n    if (deg === 0) push(t);\n  }\n\n  const order = [];\n  while (heap.length > 0) {\n    const current = pop();\n    order.push(current);\n    for (const next of adj.get(current)) {\n      const nextDeg = inDegree.get(next) - 1;\n      inDegree.set(next, nextDeg);\n      if (nextDeg === 0) push(next);\n    }\n  }\n  return order.length === tasks.length ? order : [];\n}\n`,
          typescript: `function resolveBuildOrder(tasks: string[], dependencies: [string, string][]): string[] {\n  const adj = new Map<string, string[]>();\n  const inDegree = new Map<string, number>();\n  for (const t of tasks) {\n    adj.set(t, []);\n    inDegree.set(t, 0);\n  }\n  for (const [prereq, task] of dependencies) {\n    adj.get(prereq)!.push(task);\n    inDegree.set(task, inDegree.get(task)! + 1);\n  }\n\n  const heap: string[] = [];\n  const swap = (i: number, j: number) => { const tmp = heap[i]; heap[i] = heap[j]; heap[j] = tmp; };\n  const push = (val: string) => {\n    heap.push(val);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (heap[p] <= heap[i]) break;\n      swap(i, p);\n      i = p;\n    }\n  };\n  const pop = (): string => {\n    const top = heap[0];\n    const last = heap.pop()!;\n    if (heap.length > 0) {\n      heap[0] = last;\n      let i = 0;\n      while (true) {\n        let s = i;\n        const l = 2 * i + 1;\n        const r = 2 * i + 2;\n        if (l < heap.length && heap[l] < heap[s]) s = l;\n        if (r < heap.length && heap[r] < heap[s]) s = r;\n        if (s === i) break;\n        swap(i, s);\n        i = s;\n      }\n    }\n    return top;\n  };\n\n  for (const [t, deg] of inDegree.entries()) {\n    if (deg === 0) push(t);\n  }\n\n  const order: string[] = [];\n  while (heap.length > 0) {\n    const current = pop();\n    order.push(current);\n    for (const next of adj.get(current)!) {\n      const nextDeg = inDegree.get(next)! - 1;\n      inDegree.set(next, nextDeg);\n      if (nextDeg === 0) push(next);\n    }\n  }\n  return order.length === tasks.length ? order : [];\n}\n`,
          python: `import heapq\n\ndef resolveBuildOrder(tasks, dependencies):\n    adj = {t: [] for t in tasks}\n    in_degree = {t: 0 for t in tasks}\n    for prereq, task in dependencies:\n        adj[prereq].append(task)\n        in_degree[task] += 1\n\n    heap = [t for t, deg in in_degree.items() if deg == 0]\n    heapq.heapify(heap)\n\n    order = []\n    while heap:\n        current = heapq.heappop(heap)\n        order.append(current)\n        for nxt in adj[current]:\n            in_degree[nxt] -= 1\n            if in_degree[nxt] == 0:\n                heapq.heappush(heap, nxt)\n\n    return order if len(order) == len(tasks) else []\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Topological sorting orders vertices of a Directed Acyclic Graph (DAG) so every directed edge `u -> v` has `u` appearing before `v`.',
        'Kahn’s algorithm tracks each vertex’s remaining prerequisites (`inDegree`). Any task with `inDegree === 0` is immediately eligible to run.',
        'Using a min-heap instead of a plain FIFO queue guarantees we always execute the lexicographically smallest available task.',
        'If a cycle exists, the nodes in the cycle (and anything downstream of it) never reach `inDegree === 0`, so `order.length < tasks.length` detects cycles automatically.',
      ],
      codeWalkthrough: [
        'Initialize `adj` and `inDegree` for every task in `tasks`, then populate edges from `dependencies`.',
        'Push all tasks with `inDegree === 0` into a min-heap.',
        'While the heap is non-empty, pop the smallest task, append it to `order`, decrement each dependent’s `inDegree`, and push any dependent that hits `0`.',
        'Return `order` if all `tasks.length` tasks were scheduled, otherwise return `[]`.',
      ],
      keyTakeaways: [
        'Kahn’s algorithm naturally detects directed cycles without needing 3-color DFS recursion.',
        'Swapping a queue for a min-heap yields the lexicographically smallest topological sort.',
        'Always initialize all vertices from `tasks` first so isolated tasks with no edges are not dropped.',
      ],
    },
    testCases: [
      {
        id: 'tc-1',
        name: 'Sample CI Pipeline',
        input: {
          tasks: ['build', 'lint', 'test', 'deploy', 'docs'],
          dependencies: [['lint', 'build'], ['build', 'test'], ['test', 'deploy'], ['build', 'docs']],
        },
        expected: ['lint', 'build', 'docs', 'test', 'deploy'],
      },
      {
        id: 'tc-2',
        name: 'Cycle Detected',
        input: {
          tasks: ['a', 'b', 'c'],
          dependencies: [['a', 'b'], ['b', 'c'], ['c', 'a']],
        },
        expected: [],
      },
      {
        id: 'tc-3',
        name: 'No Dependencies (Pure Alpha)',
        input: {
          tasks: ['delta', 'alpha', 'charlie', 'bravo'],
          dependencies: [],
        },
        expected: ['alpha', 'bravo', 'charlie', 'delta'],
      },
      {
        id: 'tc-4',
        name: 'Diamond Dependency Graph',
        input: {
          tasks: ['init', 'core', 'ui', 'bundle'],
          dependencies: [['init', 'core'], ['init', 'ui'], ['core', 'bundle'], ['ui', 'bundle']],
        },
        expected: ['init', 'core', 'ui', 'bundle'],
      },
      {
        id: 'tc-5',
        name: 'Disconnected Component With Cycle',
        input: {
          tasks: ['ok1', 'ok2', 'x', 'y'],
          dependencies: [['ok1', 'ok2'], ['x', 'y'], ['y', 'x']],
        },
        expected: [],
        isHidden: true,
      },
      {
        id: 'tc-6',
        name: 'Empty Task List',
        input: { tasks: [], dependencies: [] },
        expected: [],
        isHidden: true,
      },
    ],
  },

  {
    id: 'dijkstra-shortest-routes',
    slug: 'dijkstra-shortest-routes',
    title: 'Weighted Network Shortest Paths',
    difficulty: 'Very Hard',
    category: 'Famous Algorithms',
    functionName: 'shortestNetworkPaths',
    parameterNames: ['nodeCount', 'edges', 'start'],
    prompt: `You are given a directed weighted graph with \`nodeCount\` vertices labeled \`0\` through \`nodeCount - 1\`, a list of directed edges \`edges\` where each entry is \`[from, to, weight]\` with **non-negative** \`weight >= 0\`, and a source vertex \`start\`.

Using **Dijkstra’s Algorithm**, return an array \`distances\` of length \`nodeCount\` where \`distances[i]\` is the length of the shortest path from \`start\` to vertex \`i\`, or \`-1\` if vertex \`i\` is unreachable from \`start\`.`,
    sampleInput: `nodeCount = 5\nedges = [[0, 1, 7], [0, 2, 2], [2, 1, 3], [1, 3, 4], [2, 3, 10], [3, 4, 1]]\nstart = 0`,
    sampleOutput: `[0, 5, 2, 9, 10]`,
    constraints: [
      '1 <= nodeCount <= 10^4',
      '0 <= edges.length <= 5 * 10^4',
      '0 <= weight <= 10^6',
      '0 <= start < nodeCount',
    ],
    hints: [
      'Build an adjacency list mapping each node `u` to an array of `[v, weight]` pairs.',
      'Initialize `dist` to `Infinity` for all nodes except `dist[start] = 0`, and push `[0, start]` into a min-heap ordered by distance.',
      'Pop `[d, u]` from the heap. If `d > dist[u]`, skip it (stale entry). Otherwise relax every outgoing edge `u -> v`: if `d + w < dist[v]`, update `dist[v]` and push `[dist[v], v]`. Replace remaining `Infinity` values with `-1`.',
    ],
    optimalComplexity: {
      time: 'O((V + E) log V)',
      space: 'O(V + E)',
      notes: 'Binary min-heap Dijkstra with lazy deletion of stale queue entries.',
    },
    starterCode: {
      javascript: `function shortestNetworkPaths(nodeCount, edges, start) {\n  // Write your code here.\n  return [];\n}\n`,
      typescript: `function shortestNetworkPaths(\n  nodeCount: number,\n  edges: [number, number, number][],\n  start: number,\n): number[] {\n  // Write your code here.\n  return [];\n}\n`,
      python: `def shortestNetworkPaths(nodeCount, edges, start):\n    # Write your code here.\n    return []\n`,
      go: `package main\n\nfunc shortestNetworkPaths(nodeCount int, edges [][]int, start int) []int {\n\t// Write your code here.\n\treturn []int{}\n}\n`,
      java: `class Solution {\n    public int[] shortestNetworkPaths(int nodeCount, int[][] edges, int start) {\n        // Write your code here.\n        return new int[nodeCount];\n    }\n}\n`,
      cpp: `#include <vector>\nusing namespace std;\n\nvector<int> shortestNetworkPaths(int nodeCount, vector<vector<int>> edges, int start) {\n    // Write your code here.\n    return {};\n}\n`,
    },
    solutions: [
      {
        name: "Min-Heap Dijkstra's Algorithm",
        timeComplexity: 'O((V + E) log V)',
        spaceComplexity: 'O(V + E)',
        explanation:
          'Represent the graph as an adjacency list and maintain a min-heap of (distance, node) pairs. Because all edge weights are non-negative, the first time a node is popped with its minimum distance, that distance is final.',
        code: {
          javascript: `function shortestNetworkPaths(nodeCount, edges, start) {\n  const adj = Array.from({ length: nodeCount }, () => []);\n  for (const [u, v, w] of edges) {\n    adj[u].push([v, w]);\n  }\n  const dist = new Array(nodeCount).fill(Infinity);\n  dist[start] = 0;\n\n  const heap = [[0, start]];\n  const swap = (i, j) => { const t = heap[i]; heap[i] = heap[j]; heap[j] = t; };\n  const push = (item) => {\n    heap.push(item);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (heap[p][0] <= heap[i][0]) break;\n      swap(i, p);\n      i = p;\n    }\n  };\n  const pop = () => {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length > 0) {\n      heap[0] = last;\n      let i = 0;\n      while (true) {\n        let s = i;\n        const l = 2 * i + 1;\n        const r = 2 * i + 2;\n        if (l < heap.length && heap[l][0] < heap[s][0]) s = l;\n        if (r < heap.length && heap[r][0] < heap[s][0]) s = r;\n        if (s === i) break;\n        swap(i, s);\n        i = s;\n      }\n    }\n    return top;\n  };\n\n  while (heap.length > 0) {\n    const [d, u] = pop();\n    if (d > dist[u]) continue;\n    for (const [v, w] of adj[u]) {\n      const nextDist = d + w;\n      if (nextDist < dist[v]) {\n        dist[v] = nextDist;\n        push([nextDist, v]);\n      }\n    }\n  }\n  return dist.map((d) => (d === Infinity ? -1 : d));\n}\n`,
          typescript: `function shortestNetworkPaths(\n  nodeCount: number,\n  edges: [number, number, number][],\n  start: number,\n): number[] {\n  const adj: [number, number][][] = Array.from({ length: nodeCount }, () => []);\n  for (const [u, v, w] of edges) {\n    adj[u].push([v, w]);\n  }\n  const dist = new Array<number>(nodeCount).fill(Infinity);\n  dist[start] = 0;\n\n  const heap: [number, number][] = [[0, start]];\n  const swap = (i: number, j: number) => { const t = heap[i]; heap[i] = heap[j]; heap[j] = t; };\n  const push = (item: [number, number]) => {\n    heap.push(item);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (heap[p][0] <= heap[i][0]) break;\n      swap(i, p);\n      i = p;\n    }\n  };\n  const pop = (): [number, number] => {\n    const top = heap[0];\n    const last = heap.pop()!;\n    if (heap.length > 0) {\n      heap[0] = last;\n      let i = 0;\n      while (true) {\n        let s = i;\n        const l = 2 * i + 1;\n        const r = 2 * i + 2;\n        if (l < heap.length && heap[l][0] < heap[s][0]) s = l;\n        if (r < heap.length && heap[r][0] < heap[s][0]) s = r;\n        if (s === i) break;\n        swap(i, s);\n        i = s;\n      }\n    }\n    return top;\n  };\n\n  while (heap.length > 0) {\n    const [d, u] = pop();\n    if (d > dist[u]) continue;\n    for (const [v, w] of adj[u]) {\n      const nextDist = d + w;\n      if (nextDist < dist[v]) {\n        dist[v] = nextDist;\n        push([nextDist, v]);\n      }\n    }\n  }\n  return dist.map((d) => (d === Infinity ? -1 : d));\n}\n`,
          python: `import heapq\n\ndef shortestNetworkPaths(nodeCount, edges, start):\n    adj = [[] for _ in range(nodeCount)]\n    for u, v, w in edges:\n        adj[u].append((v, w))\n    inf = float('inf')\n    dist = [inf] * nodeCount\n    dist[start] = 0\n    heap = [(0, start)]\n    while heap:\n        d, u = heapq.heappop(heap)\n        if d > dist[u]:\n            continue\n        for v, w in adj[u]:\n            nd = d + w\n            if nd < dist[v]:\n                dist[v] = nd\n                heapq.heappush(heap, (nd, v))\n    return [-1 if d == inf else d for d in dist]\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Dijkstra’s algorithm greedily expands the closest unsettled vertex from `start`. Because all edge weights are non-negative, no future path through a farther vertex can ever shorten an already-minimal distance.',
        'Instead of implementing an indexed decrease-key heap, "lazy deletion" simply pushes a fresh `[newDist, v]` entry whenever a shorter path is found, and skips stale entries with `if (d > dist[u]) continue`.',
        'Unreachable vertices retain `Infinity` in `dist`, which we convert to `-1` in the returned array.',
      ],
      codeWalkthrough: [
        'Build an adjacency list `adj` of size `nodeCount` and initialize `dist` with `Infinity` and `dist[start] = 0`.',
        'Push `[0, start]` into the binary min-heap.',
        'Pop `[d, u]`, skip if `d > dist[u]`, and relax every neighbor `[v, w]` when `d + w < dist[v]`.',
        'Convert unreachable `Infinity` entries to `-1` and return `dist`.',
      ],
      keyTakeaways: [
        'Dijkstra requires non-negative edge weights; negative edges require Bellman-Ford.',
        'Lazy deletion (`if (d > dist[u]) continue`) keeps heap code short while maintaining O((V + E) log V) performance.',
        'Multiple parallel edges between the same pair of nodes are handled automatically without special cases.',
      ],
    },
    testCases: [
      {
        id: 'tc-1',
        name: 'Sample 5-Node Network',
        input: {
          nodeCount: 5,
          edges: [[0, 1, 7], [0, 2, 2], [2, 1, 3], [1, 3, 4], [2, 3, 10], [3, 4, 1]],
          start: 0,
        },
        expected: [0, 5, 2, 9, 10],
      },
      {
        id: 'tc-2',
        name: 'Unreachable Nodes',
        input: {
          nodeCount: 4,
          edges: [[0, 1, 4], [2, 3, 1]],
          start: 0,
        },
        expected: [0, 4, -1, -1],
      },
      {
        id: 'tc-3',
        name: 'Zero-Weight Edges & Cycle',
        input: {
          nodeCount: 4,
          edges: [[0, 1, 0], [1, 2, 0], [2, 0, 5], [2, 3, 3]],
          start: 0,
        },
        expected: [0, 0, 0, 3],
      },
      {
        id: 'tc-4',
        name: 'Non-Zero Start Node',
        input: {
          nodeCount: 4,
          edges: [[2, 0, 6], [2, 1, 2], [1, 0, 3], [0, 3, 1]],
          start: 2,
        },
        expected: [5, 2, 0, 6],
      },
      {
        id: 'tc-5',
        name: 'Parallel Edges Pick Shortest',
        input: {
          nodeCount: 3,
          edges: [[0, 1, 10], [0, 1, 3], [1, 2, 4], [0, 2, 20]],
          start: 0,
        },
        expected: [0, 3, 7],
        isHidden: true,
      },
      {
        id: 'tc-6',
        name: 'Single Isolated Node',
        input: { nodeCount: 1, edges: [], start: 0 },
        expected: [0],
        isHidden: true,
      },
    ],
  },

  {
    id: 'edit-distance-weighted',
    slug: 'edit-distance-weighted',
    title: 'Minimum String Transform Cost',
    difficulty: 'Very Hard',
    category: 'Dynamic Programming',
    functionName: 'minTransformOperations',
    parameterNames: ['source', 'target'],
    prompt: `Given two strings \`source\` and \`target\`, return the **minimum number of single-character edit operations** required to transform \`source\` into \`target\`.

You may perform any of the following three operations, each costing \`1\`:
1. **Insert** a character at any position
2. **Delete** a character at any position
3. **Substitute** (replace) one character with another

Aim for **O(m * n)** time and **O(min(m, n))** space.`,
    sampleInput: `source = "kitten"\ntarget = "sitting"`,
    sampleOutput: `3`,
    constraints: [
      '0 <= source.length, target.length <= 2000',
      'Strings contain printable ASCII characters',
      'Empty strings are valid inputs',
    ],
    hints: [
      'Define dp[i][j] as the minimum edit distance between the first i characters of source and the first j characters of target.',
      'If source[i - 1] === target[j - 1], no operation is needed: dp[i][j] = dp[i - 1][j - 1]. Otherwise, dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]).',
      'Since row i only depends on row i - 1, roll two 1D arrays of length min(m, n) + 1 to reduce space from O(m * n) to O(min(m, n)).',
    ],
    optimalComplexity: {
      time: 'O(m * n)',
      space: 'O(min(m, n))',
      notes: 'Space-optimized Levenshtein DP using two rolling rows along the shorter string.',
    },
    starterCode: {
      javascript: `function minTransformOperations(source, target) {\n  // Write your code here.\n  return 0;\n}\n`,
      typescript: `function minTransformOperations(source: string, target: string): number {\n  // Write your code here.\n  return 0;\n}\n`,
      python: `def minTransformOperations(source, target):\n    # Write your code here.\n    return 0\n`,
      go: `package main\n\nfunc minTransformOperations(source string, target string) int {\n\t// Write your code here.\n\treturn 0\n}\n`,
      java: `class Solution {\n    public int minTransformOperations(String source, String target) {\n        // Write your code here.\n        return 0;\n    }\n}\n`,
      cpp: `#include <string>\nusing namespace std;\n\nint minTransformOperations(string source, string target) {\n    // Write your code here.\n    return 0;\n}\n`,
    },
    solutions: [
      {
        name: 'Space-Optimized Rolling-Row DP',
        timeComplexity: 'O(m * n)',
        spaceComplexity: 'O(min(m, n))',
        explanation:
          'Swap source and target if needed so the inner DP row spans the shorter string. Maintain only previous and current rows to compute Levenshtein distance in O(min(m, n)) space.',
        code: {
          javascript: `function minTransformOperations(source, target) {\n  let shortStr = source;\n  let longStr = target;\n  if (shortStr.length > longStr.length) {\n    [shortStr, longStr] = [longStr, shortStr];\n  }\n  const cols = shortStr.length;\n  let prev = Array.from({ length: cols + 1 }, (_, idx) => idx);\n  let curr = new Array(cols + 1).fill(0);\n\n  for (let i = 1; i <= longStr.length; i++) {\n    curr[0] = i;\n    for (let j = 1; j <= cols; j++) {\n      if (longStr[i - 1] === shortStr[j - 1]) {\n        curr[j] = prev[j - 1];\n      } else {\n        curr[j] = 1 + Math.min(prev[j - 1], prev[j], curr[j - 1]);\n      }\n    }\n    const tmp = prev;\n    prev = curr;\n    curr = tmp;\n  }\n  return prev[cols];\n}\n`,
          typescript: `function minTransformOperations(source: string, target: string): number {\n  let shortStr = source;\n  let longStr = target;\n  if (shortStr.length > longStr.length) {\n    [shortStr, longStr] = [longStr, shortStr];\n  }\n  const cols = shortStr.length;\n  let prev = Array.from({ length: cols + 1 }, (_, idx) => idx);\n  let curr = new Array<number>(cols + 1).fill(0);\n\n  for (let i = 1; i <= longStr.length; i++) {\n    curr[0] = i;\n    for (let j = 1; j <= cols; j++) {\n      if (longStr[i - 1] === shortStr[j - 1]) {\n        curr[j] = prev[j - 1];\n      } else {\n        curr[j] = 1 + Math.min(prev[j - 1], prev[j], curr[j - 1]);\n      }\n    }\n    const tmp = prev;\n    prev = curr;\n    curr = tmp;\n  }\n  return prev[cols];\n}\n`,
          python: `def minTransformOperations(source, target):\n    short_s, long_s = (source, target) if len(source) <= len(target) else (target, source)\n    cols = len(short_s)\n    prev = list(range(cols + 1))\n    curr = [0] * (cols + 1)\n    for i in range(1, len(long_s) + 1):\n        curr[0] = i\n        ch_long = long_s[i - 1]\n        for j in range(1, cols + 1):\n            if ch_long == short_s[j - 1]:\n                curr[j] = prev[j - 1]\n            else:\n                curr[j] = 1 + min(prev[j - 1], prev[j], curr[j - 1])\n        prev, curr = curr, prev\n    return prev[cols]\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Levenshtein distance is a cornerstone 2D dynamic programming problem used in spellcheckers, diff tools, and bioinformatics sequence alignment.',
        'At cell `(i, j)`, we align `longStr[0..i-1]` with `shortStr[0..j-1]`. If the last characters match, the cost equals the diagonal subproblem `dp[i-1][j-1]`.',
        'If they differ, we take `1 + min` of three transitions: substitute (`dp[i-1][j-1]`), delete (`dp[i-1][j]`), or insert (`dp[i][j-1]`).',
        'Because edit distance is symmetric (`dist(A, B) === dist(B, A)`), orienting the shorter string along the columns lets us shrink memory to `O(min(m, n))` using just two rolling rows.',
      ],
      codeWalkthrough: [
        'Assign the shorter string to `shortStr` and the longer to `longStr`.',
        'Initialize `prev = [0, 1, 2, ..., cols]` (cost of transforming an empty prefix into each prefix of `shortStr`).',
        'For each character `i` of `longStr`, set `curr[0] = i` and fill `curr[1..cols]` from `prev` and `curr[j - 1]`.',
        'Swap `prev` and `curr` at the end of each row; the final answer is `prev[cols]`.',
      ],
      keyTakeaways: [
        'Whenever a 2D DP recurrence only references row `i - 1` and row `i`, rolling arrays cut space by an entire dimension.',
        'Swapping the two inputs so the shorter one defines the row width yields `O(min(m, n))` space.',
        'Base cases along row 0 and column 0 represent inserting or deleting every character from an empty string.',
      ],
    },
    testCases: [
      { id: 'tc-1', name: 'Sample Kitten To Sitting', input: { source: 'kitten', target: 'sitting' }, expected: 3 },
      { id: 'tc-2', name: 'Identical Strings', input: { source: 'algoforge', target: 'algoforge' }, expected: 0 },
      { id: 'tc-3', name: 'Empty Source', input: { source: '', target: 'hello' }, expected: 5 },
      { id: 'tc-4', name: 'Completely Different', input: { source: 'abc', target: 'xyz' }, expected: 3 },
      { id: 'tc-5', name: 'Intention To Execution', input: { source: 'intention', target: 'execution' }, expected: 5, isHidden: true },
      { id: 'tc-6', name: 'Both Empty', input: { source: '', target: '' }, expected: 0, isHidden: true },
    ],
  },
];
