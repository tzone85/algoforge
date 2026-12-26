import type { Question } from '../shared/types';

export const QUESTIONS_PART_1: Question[] = [
  {
    id: 'pair-sum-indices',
    slug: 'pair-sum-indices',
    title: 'Two-Index Target Pair',
    difficulty: 'Easy',
    category: 'Arrays',
    functionName: 'findTargetPair',
    parameterNames: ['nums', 'target'],
    prompt: `Given an array of integers \`nums\` and an integer \`target\`, return the indices \`[i, j]\` (with \`i < j\`) of two distinct elements in \`nums\` whose sum equals \`target\`.

If no such pair exists, return an empty array \`[]\`. You may assume that whenever a solution exists in the test inputs, it is unique.

You may not use the same array index twice.`,
    sampleInput: `nums = [4, 11, -2, 7, 15]\ntarget = 9`,
    sampleOutput: `[1, 2]`,
    constraints: [
      '0 <= nums.length <= 10^5',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'At most one valid pair exists for each input',
    ],
    hints: [
      'A brute-force nested loop checks every pair in O(n^2) time. Can you trade space for time to check whether the complement has been seen before?',
      'As you iterate through nums at index i, the value you need to complete the pair is complement = target - nums[i].',
      'Store each visited number and its index in a hash map. Before inserting nums[i], check if complement is already in the map; if so, return [map.get(complement), i].',
    ],
    optimalComplexity: {
      time: 'O(n)',
      space: 'O(n)',
      notes: 'Single pass through the array with O(1) average hash map lookups and insertions.',
    },
    starterCode: {
      javascript: `function findTargetPair(nums, target) {\n  // Write your code here.\n  return [];\n}\n`,
      typescript: `function findTargetPair(nums: number[], target: number): number[] {\n  // Write your code here.\n  return [];\n}\n`,
      python: `def findTargetPair(nums, target):\n    # Write your code here.\n    return []\n`,
      go: `package main\n\nfunc findTargetPair(nums []int, target int) []int {\n\t// Write your code here.\n\treturn []int{}\n}\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int[] findTargetPair(int[] nums, int target) {\n        // Write your code here.\n        return new int[0];\n    }\n}\n`,
      cpp: `#include <vector>\nusing namespace std;\n\nvector<int> findTargetPair(vector<int> nums, int target) {\n    // Write your code here.\n    return {};\n}\n`,
    },
    solutions: [
      {
        name: 'Single-Pass Hash Map',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        explanation:
          'Maintain a hash map mapping each previously seen value to its index. For each element at index i, compute complement = target - nums[i]. If complement already exists in the map, we immediately have the earlier index and the current index i.',
        code: {
          javascript: `function findTargetPair(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (seen.has(complement)) {\n      return [seen.get(complement), i];\n    }\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n`,
          typescript: `function findTargetPair(nums: number[], target: number): number[] {\n  const seen = new Map<number, number>();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (seen.has(complement)) {\n      return [seen.get(complement)!, i];\n    }\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n`,
          python: `def findTargetPair(nums, target):\n    seen = {}\n    for i, value in enumerate(nums):\n        complement = target - value\n        if complement in seen:\n            return [seen[complement], i]\n        seen[value] = i\n    return []\n`,
        },
      },
      {
        name: 'Brute-Force Pair Check',
        timeComplexity: 'O(n^2)',
        spaceComplexity: 'O(1)',
        explanation:
          'Check every pair of indices (i, j) with i < j until nums[i] + nums[j] == target. Simple and requires no extra memory, but degrades quadratically on large arrays.',
        code: {
          javascript: `function findTargetPair(nums, target) {\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      if (nums[i] + nums[j] === target) {\n        return [i, j];\n      }\n    }\n  }\n  return [];\n}\n`,
          typescript: `function findTargetPair(nums: number[], target: number): number[] {\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      if (nums[i] + nums[j] === target) {\n        return [i, j];\n      }\n    }\n  }\n  return [];\n}\n`,
          python: `def findTargetPair(nums, target):\n    n = len(nums)\n    for i in range(n):\n        for j in range(i + 1, n):\n            if nums[i] + nums[j] == target:\n                return [i, j]\n    return []\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'When searching for two numbers that add up to a target, checking every pair takes quadratic time because for each element we re-scan the rest of the array.',
        'Instead of scanning forward for a match, reverse the perspective: as we walk left-to-right, remember every number we have already passed along with its index.',
        'At index i with value x, the only number that can pair with x is complement = target - x. A hash table lets us check whether complement appeared earlier in O(1) average time.',
        'Because we check the map before inserting the current element, we naturally avoid pairing an element with itself and guarantee that the returned indices satisfy i < j.',
      ],
      codeWalkthrough: [
        'Initialize an empty hash map `seen` that maps `number -> index`.',
        'Iterate over `nums` with index `i` from `0` to `nums.length - 1`.',
        'Compute `complement = target - nums[i]`. If `seen` contains `complement`, return `[seen.get(complement), i]`.',
        'Otherwise store `nums[i] -> i` in `seen`. If the loop completes with no match, return `[]`.',
      ],
      keyTakeaways: [
        'Hash maps convert O(n) linear lookups inside a loop into O(1) average lookups, reducing O(n^2) to O(n).',
        'Checking the map before inserting prevents an element from matching with itself (e.g. target = 10, nums[i] = 5).',
        'When the input array is unsorted and original indices are required, a hash map beats sorting.',
      ],
    },
    testCases: [
      { id: 'tc-1', name: 'Sample Mixed Signs', input: { nums: [4, 11, -2, 7, 15], target: 9 }, expected: [1, 2] },
      { id: 'tc-2', name: 'Duplicate Values Form Target', input: { nums: [3, 8, 3, 12], target: 6 }, expected: [0, 2] },
      { id: 'tc-3', name: 'No Valid Pair', input: { nums: [1, 2, 3, 4], target: 10 }, expected: [] },
      { id: 'tc-4', name: 'Negative Target', input: { nums: [-10, -3, 5, -7, 2], target: -13 }, expected: [0, 1] },
      { id: 'tc-5', name: 'Single Element Array', input: { nums: [5], target: 10 }, expected: [], isHidden: true },
      { id: 'tc-6', name: 'Zero Sum Pair', input: { nums: [9, -4, 6, 4, 1], target: 0 }, expected: [1, 3], isHidden: true },
    ],
  },

  {
    id: 'sorted-squares-merge',
    slug: 'sorted-squares-merge',
    title: 'Sorted Squared Magnitudes',
    difficulty: 'Easy',
    category: 'Arrays',
    functionName: 'sortedSquaredValues',
    parameterNames: ['nums'],
    prompt: `Given an integer array \`nums\` sorted in non-decreasing order (which may contain negative numbers, zero, and positive numbers), return a new array containing the squares of each number sorted in non-decreasing order.

Aim for an \`O(n)\` time solution without calling a general-purpose sort.`,
    sampleInput: `nums = [-7, -3, 0, 2, 5]`,
    sampleOutput: `[0, 4, 9, 25, 49]`,
    constraints: [
      '0 <= nums.length <= 10^5',
      '-10^4 <= nums[i] <= 10^4',
      'nums is sorted in non-decreasing order',
    ],
    hints: [
      'Squaring negative numbers reverses their relative order, so the largest squares must come from either the leftmost or rightmost end of the array.',
      'Place two pointers at the start (left = 0) and end (right = nums.length - 1) of nums.',
      'Compare |nums[left]| and |nums[right]|, place the larger square at the back of the result array, and move that pointer inward.',
    ],
    optimalComplexity: {
      time: 'O(n)',
      space: 'O(n)',
      notes: 'Two-pointer fill from right to left avoids the O(n log n) cost of sorting.',
    },
    starterCode: {
      javascript: `function sortedSquaredValues(nums) {\n  // Write your code here.\n  return [];\n}\n`,
      typescript: `function sortedSquaredValues(nums: number[]): number[] {\n  // Write your code here.\n  return [];\n}\n`,
      python: `def sortedSquaredValues(nums):\n    # Write your code here.\n    return []\n`,
      go: `package main\n\nfunc sortedSquaredValues(nums []int) []int {\n\t// Write your code here.\n\treturn []int{}\n}\n`,
      java: `class Solution {\n    public int[] sortedSquaredValues(int[] nums) {\n        // Write your code here.\n        return new int[0];\n    }\n}\n`,
      cpp: `#include <vector>\nusing namespace std;\n\nvector<int> sortedSquaredValues(vector<int> nums) {\n    // Write your code here.\n    return {};\n}\n`,
    },
    solutions: [
      {
        name: 'Two-Pointer Reverse Fill',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        explanation:
          'Because the largest absolute values sit at the two ends of a sorted array, we compare the squares at the left and right pointers and write the larger value into the result array from the last index down to 0.',
        code: {
          javascript: `function sortedSquaredValues(nums) {\n  const result = new Array(nums.length);\n  let left = 0;\n  let right = nums.length - 1;\n  for (let write = nums.length - 1; write >= 0; write--) {\n    const leftSq = nums[left] * nums[left];\n    const rightSq = nums[right] * nums[right];\n    if (leftSq > rightSq) {\n      result[write] = leftSq;\n      left++;\n    } else {\n      result[write] = rightSq;\n      right--;\n    }\n  }\n  return result;\n}\n`,
          typescript: `function sortedSquaredValues(nums: number[]): number[] {\n  const result = new Array<number>(nums.length);\n  let left = 0;\n  let right = nums.length - 1;\n  for (let write = nums.length - 1; write >= 0; write--) {\n    const leftSq = nums[left] * nums[left];\n    const rightSq = nums[right] * nums[right];\n    if (leftSq > rightSq) {\n      result[write] = leftSq;\n      left++;\n    } else {\n      result[write] = rightSq;\n      right--;\n    }\n  }\n  return result;\n}\n`,
          python: `def sortedSquaredValues(nums):\n    n = len(nums)\n    result = [0] * n\n    left, right = 0, n - 1\n    for write in range(n - 1, -1, -1):\n        left_sq = nums[left] * nums[left]\n        right_sq = nums[right] * nums[right]\n        if left_sq > right_sq:\n            result[write] = left_sq\n            left += 1\n        else:\n            result[write] = right_sq\n            right -= 1\n    return result\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'If all values in `nums` were non-negative, squaring each value in place would preserve sorted order. Negative numbers break this because `(-7)^2 = 49 > 5^2 = 25`.',
        'Notice the shape of `x^2` over a sorted array: magnitudes decrease toward zero and then increase again, forming a V-shape. Therefore, the maximum square is guaranteed to be at index `0` or index `n - 1`.',
        'By maintaining `left` and `right` pointers at the extremes and filling the output array from index `n - 1` down to `0`, each step places the next largest square in O(1) time.',
      ],
      codeWalkthrough: [
        'Pre-allocate `result` with length `nums.length` and initialize `left = 0`, `right = nums.length - 1`.',
        'Loop `write` from `nums.length - 1` down to `0`.',
        'Compare `nums[left]^2` and `nums[right]^2`. Store the larger square at `result[write]` and advance the chosen pointer inward.',
        'When the loop finishes, every element has been squared and placed in non-decreasing order.',
      ],
      keyTakeaways: [
        'Recognizing monotonicity from the ends of an array enables an O(n) two-pointer merge.',
        'Filling an output array from back to front avoids reversing the result at the end.',
        'Always verify edge cases: empty arrays, all-negative arrays, and arrays containing duplicates or zeros.',
      ],
    },
    testCases: [
      { id: 'tc-1', name: 'Sample Mixed Signs', input: { nums: [-7, -3, 0, 2, 5] }, expected: [0, 4, 9, 25, 49] },
      { id: 'tc-2', name: 'All Negative', input: { nums: [-10, -5, -2, -1] }, expected: [1, 4, 25, 100] },
      { id: 'tc-3', name: 'All Positive', input: { nums: [1, 2, 3, 4] }, expected: [1, 4, 9, 16] },
      { id: 'tc-4', name: 'Empty Array', input: { nums: [] }, expected: [] },
      { id: 'tc-5', name: 'Duplicates & Zeros', input: { nums: [-4, -4, 0, 0, 4] }, expected: [0, 0, 16, 16, 16], isHidden: true },
      { id: 'tc-6', name: 'Single Negative', input: { nums: [-9] }, expected: [81], isHidden: true },
    ],
  },

  {
    id: 'cipher-shift-encoder',
    slug: 'cipher-shift-encoder',
    title: 'Cyclic Letter Shift',
    difficulty: 'Easy',
    category: 'Strings',
    functionName: 'shiftCipher',
    parameterNames: ['text', 'shift'],
    prompt: `Write a function \`shiftCipher(text, shift)\` that shifts every lowercase English letter (\`'a'\`-\`'z'\`) in \`text\` forward through the alphabet by \`shift\` positions, wrapping around from \`'z'\` back to \`'a'\`.

- \`shift\` may be larger than \`26\`, zero, or **negative** (which shifts backward).
- Non-lowercase characters (spaces, punctuation, digits, etc.) must remain unchanged.`,
    sampleInput: `text = "hello, world!"\nshift = 3`,
    sampleOutput: `"khoor, zruog!"`,
    constraints: [
      '0 <= text.length <= 10^5',
      '-10^9 <= shift <= 10^9',
      'Only ASCII lowercase letters a-z are shifted',
    ],
    hints: [
      'Normalize shift into the range [0, 25] first. In JavaScript, (-1 % 26) is -1, so use ((shift % 26) + 26) % 26.',
      'Convert each lowercase character to an offset in [0, 25] using its character code minus the code of "a" (97).',
      'Add the normalized shift, take modulo 26, add 97 back, and collect characters in an array before joining to avoid O(n^2) string concatenation.',
    ],
    optimalComplexity: {
      time: 'O(n)',
      space: 'O(n)',
      notes: 'Each character is transformed in O(1) time and assembled into the output string.',
    },
    starterCode: {
      javascript: `function shiftCipher(text, shift) {\n  // Write your code here.\n  return '';\n}\n`,
      typescript: `function shiftCipher(text: string, shift: number): string {\n  // Write your code here.\n  return '';\n}\n`,
      python: `def shiftCipher(text, shift):\n    # Write your code here.\n    return ""\n`,
      go: `package main\n\nfunc shiftCipher(text string, shift int) string {\n\t// Write your code here.\n\treturn ""\n}\n`,
      java: `class Solution {\n    public String shiftCipher(String text, int shift) {\n        // Write your code here.\n        return "";\n    }\n}\n`,
      cpp: `#include <string>\nusing namespace std;\n\nstring shiftCipher(string text, int shift) {\n    // Write your code here.\n    return "";\n}\n`,
    },
    solutions: [
      {
        name: 'Modular Character Code Mapping',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        explanation:
          'Normalize shift into [0, 25] so both large positive and negative shifts behave identically. For each lowercase character, map it to 0..25, add the normalized shift modulo 26, and map back to ASCII.',
        code: {
          javascript: `function shiftCipher(text, shift) {\n  const normalized = ((shift % 26) + 26) % 26;\n  const base = 'a'.charCodeAt(0);\n  const out = new Array(text.length);\n  for (let i = 0; i < text.length; i++) {\n    const code = text.charCodeAt(i);\n    if (code >= base && code <= base + 25) {\n      out[i] = String.fromCharCode(base + ((code - base + normalized) % 26));\n    } else {\n      out[i] = text[i];\n    }\n  }\n  return out.join('');\n}\n`,
          typescript: `function shiftCipher(text: string, shift: number): string {\n  const normalized = ((shift % 26) + 26) % 26;\n  const base = 'a'.charCodeAt(0);\n  const out = new Array<string>(text.length);\n  for (let i = 0; i < text.length; i++) {\n    const code = text.charCodeAt(i);\n    if (code >= base && code <= base + 25) {\n      out[i] = String.fromCharCode(base + ((code - base + normalized) % 26));\n    } else {\n      out[i] = text[i];\n    }\n  }\n  return out.join('');\n}\n`,
          python: `def shiftCipher(text, shift):\n    normalized = shift % 26\n    base = ord('a')\n    out = []\n    for ch in text:\n        code = ord(ch)\n        if base <= code <= base + 25:\n            out.append(chr(base + (code - base + normalized) % 26))\n        else:\n            out.append(ch)\n    return ''.join(out)\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'A cyclic alphabet shift is modular arithmetic on the 26 letters `0..25`. Any shift that is a multiple of 26 leaves the string unchanged.',
        'One classic pitfall in JavaScript/Java/C++ is that the `%` operator preserves the sign of the dividend: `-3 % 26 === -3`. Adding 26 and taking `% 26` again guarantees a non-negative shift in `0..25`.',
        'Collecting output characters in an array (or list in Python) and joining once at the end guarantees linear time regardless of string immutability.',
      ],
      codeWalkthrough: [
        'Compute `normalized = ((shift % 26) + 26) % 26` (in Python, `shift % 26` is already non-negative).',
        'Iterate through every character code in `text`.',
        'If the code falls in `[97, 122]` (`a`..`z`), transform it via `base + (code - base + normalized) % 26`; otherwise keep the character unchanged.',
        'Join the array of characters into the final string.',
      ],
      keyTakeaways: [
        'Always normalize negative modulo results in languages where `%` is remainder rather than mathematical modulo.',
        'Use a character buffer/array instead of repeated string concatenation inside loops.',
        'Preserve non-target characters cleanly with an ASCII range check.',
      ],
    },
    testCases: [
      { id: 'tc-1', name: 'Sample Positive Shift', input: { text: 'hello, world!', shift: 3 }, expected: 'khoor, zruog!' },
      { id: 'tc-2', name: 'Wrap Around End', input: { text: 'xyz', shift: 2 }, expected: 'zab' },
      { id: 'tc-3', name: 'Negative Shift', input: { text: 'abc-123', shift: -2 }, expected: 'yza-123' },
      { id: 'tc-4', name: 'Large Shift', input: { text: 'algoforge', shift: 54 }, expected: 'cniqhqtig' },
      { id: 'tc-5', name: 'Zero Shift', input: { text: 'stay same!', shift: 0 }, expected: 'stay same!', isHidden: true },
      { id: 'tc-6', name: 'Large Negative Shift', input: { text: 'a z', shift: -53 }, expected: 'z y', isHidden: true },
    ],
  },

  {
    id: 'run-length-compressor',
    slug: 'run-length-compressor',
    title: 'Bounded Run-Length Encoder',
    difficulty: 'Easy',
    category: 'Strings',
    functionName: 'encodeRuns',
    parameterNames: ['text'],
    prompt: `Implement a bounded run-length encoder \`encodeRuns(text)\` that compresses consecutive identical characters into \`<count><char>\` pairs.

To ensure the encoded output remains unambiguous even when digits appear in \`text\`, **each run length is capped at 9**. Runs longer than 9 must be split into chunks of at most 9.

For example, twelve consecutive \`'A'\` characters encode as \`"9A3A"\` rather than \`"12A"\`.`,
    sampleInput: `text = "AAAAAAAAAAAAABBCCCCDD"`,
    sampleOutput: `"9A4A2B4C2D"`,
    constraints: [
      '0 <= text.length <= 10^5',
      'text may contain any printable ASCII characters',
      'An empty string encodes to an empty string ""',
    ],
    hints: [
      'Track the current run length as you scan from left to right starting at index 1.',
      'Flush the current run into the output buffer whenever the character changes OR when runLength reaches 9.',
      'Remember to flush the final pending run after the loop terminates (when text is non-empty).',
    ],
    optimalComplexity: {
      time: 'O(n)',
      space: 'O(n)',
      notes: 'Single linear scan; output size is at most 2n characters.',
    },
    starterCode: {
      javascript: `function encodeRuns(text) {\n  // Write your code here.\n  return '';\n}\n`,
      typescript: `function encodeRuns(text: string): string {\n  // Write your code here.\n  return '';\n}\n`,
      python: `def encodeRuns(text):\n    # Write your code here.\n    return ""\n`,
      go: `package main\n\nfunc encodeRuns(text string) string {\n\t// Write your code here.\n\treturn ""\n}\n`,
      java: `class Solution {\n    public String encodeRuns(String text) {\n        // Write your code here.\n        return "";\n    }\n}\n`,
      cpp: `#include <string>\nusing namespace std;\n\nstring encodeRuns(string text) {\n    // Write your code here.\n    return "";\n}\n`,
    },
    solutions: [
      {
        name: 'Single-Pass Run Accumulator',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        explanation:
          'Maintain runLength for the current character. Whenever the next character differs or runLength hits 9, emit the count and character and reset runLength to 0 before incrementing for the next character.',
        code: {
          javascript: `function encodeRuns(text) {\n  if (text.length === 0) return '';\n  const parts = [];\n  let runLength = 1;\n  for (let i = 1; i < text.length; i++) {\n    if (text[i] !== text[i - 1] || runLength === 9) {\n      parts.push(String(runLength), text[i - 1]);\n      runLength = 0;\n    }\n    runLength++;\n  }\n  parts.push(String(runLength), text[text.length - 1]);\n  return parts.join('');\n}\n`,
          typescript: `function encodeRuns(text: string): string {\n  if (text.length === 0) return '';\n  const parts: string[] = [];\n  let runLength = 1;\n  for (let i = 1; i < text.length; i++) {\n    if (text[i] !== text[i - 1] || runLength === 9) {\n      parts.push(String(runLength), text[i - 1]);\n      runLength = 0;\n    }\n    runLength++;\n  }\n  parts.push(String(runLength), text[text.length - 1]);\n  return parts.join('');\n}\n`,
          python: `def encodeRuns(text):\n    if not text:\n        return ""\n    parts = []\n    run_length = 1\n    for i in range(1, len(text)):\n        if text[i] != text[i - 1] or run_length == 9:\n            parts.append(str(run_length))\n            parts.append(text[i - 1])\n            run_length = 0\n        run_length += 1\n    parts.append(str(run_length))\n    parts.append(text[-1])\n    return "".join(parts)\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Run-length encoding replaces repeated characters with a count-character pair. Capping counts at 9 ensures every encoded token is strictly two characters wide, making decoding unambiguous even for digits like `"111" -> "31"`.',
        'We only need to remember the current run length and compare `text[i]` with `text[i - 1]`.',
        'There are two flush triggers: seeing a different character, or reaching the cap of 9.',
      ],
      codeWalkthrough: [
        'Handle the empty string early by returning `""`.',
        'Initialize `runLength = 1` representing `text[0]`, and loop `i` from `1` to `text.length - 1`.',
        'If `text[i] !== text[i - 1]` or `runLength === 9`, push `runLength` and `text[i - 1]` into `parts` and reset `runLength = 0`. Then increment `runLength`.',
        'After the loop, emit the final `runLength` and `text[text.length - 1]`, then join `parts`.',
      ],
      keyTakeaways: [
        'Always check for the trailing group after a run-scanning loop finishes.',
        'Guard against empty inputs before indexing `text[0]` or `text[text.length - 1]`.',
        'Appending tokens to an array and joining once avoids O(n^2) string copying.',
      ],
    },
    testCases: [
      { id: 'tc-1', name: 'Sample Long Run', input: { text: 'AAAAAAAAAAAAABBCCCCDD' }, expected: '9A4A2B4C2D' },
      { id: 'tc-2', name: 'Exact Nine Run', input: { text: 'ZZZZZZZZZ' }, expected: '9Z' },
      { id: 'tc-3', name: 'All Unique Characters', input: { text: 'abcd' }, expected: '1a1b1c1d' },
      { id: 'tc-4', name: 'Empty String', input: { text: '' }, expected: '' },
      { id: 'tc-5', name: 'Digits In Input', input: { text: '1112223333333333' }, expected: '31329313', isHidden: true },
      { id: 'tc-6', name: 'Single Character', input: { text: 'x' }, expected: '1x', isHidden: true },
    ],
  },

  {
    id: 'dedupe-linked-values',
    slug: 'dedupe-linked-values',
    title: 'Prune Duplicate Chain Nodes',
    difficulty: 'Easy',
    category: 'Linked Lists',
    functionName: 'pruneSortedChain',
    parameterNames: ['nodes', 'headId'],
    prompt: `A singly linked list whose node values are sorted in **non-decreasing order** is represented as:
- \`nodes\`: an array of node objects \`{ id: string, value: number, next: string | null }\`
- \`headId\`: the \`id\` of the head node (or \`null\` if the list is empty)

Traverse the linked list starting at \`headId\`, skip any consecutive nodes that share the same \`value\` (keeping only the first occurrence of each value), and return the resulting deduplicated sequence of node values as an array of numbers.

Note that \`nodes\` may appear in arbitrary order in the input array, you must follow the \`next\` pointers starting from \`headId\`.`,
    sampleInput: `nodes = [\n  { id: "n1", value: 1, next: "n2" },\n  { id: "n2", value: 1, next: "n3" },\n  { id: "n3", value: 3, next: "n4" },\n  { id: "n4", value: 4, next: "n5" },\n  { id: "n5", value: 4, next: null }\n]\nheadId = "n1"`,
    sampleOutput: `[1, 3, 4]`,
    constraints: [
      '0 <= nodes.length <= 10^4',
      'All reachable node values are sorted in non-decreasing order',
      'The linked list contains no cycles',
    ],
    hints: [
      'First index the nodes into a hash map keyed by node.id so following a next pointer takes O(1) time.',
      'Start a current pointer at headId. For each node, advance a runner pointer while the next node has the same value.',
      'Re-link current.next to the first node with a different value (or null) and record current.value as you advance.',
    ],
    optimalComplexity: {
      time: 'O(n)',
      space: 'O(n)',
      notes: 'O(n) to build the id-to-node lookup map; pointer traversal itself is O(n) time and O(1) auxiliary pointers.',
    },
    starterCode: {
      javascript: `function pruneSortedChain(nodes, headId) {\n  // nodes: Array<{ id: string, value: number, next: string | null }>\n  // Write your code here.\n  return [];\n}\n`,
      typescript: `interface ChainNode {\n  id: string;\n  value: number;\n  next: string | null;\n}\n\nfunction pruneSortedChain(nodes: ChainNode[], headId: string | null): number[] {\n  // Write your code here.\n  return [];\n}\n`,
      python: `def pruneSortedChain(nodes, headId):\n    # nodes: list of dicts with keys "id", "value", "next"\n    # Write your code here.\n    return []\n`,
      go: `package main\n\ntype ChainNode struct {\n\tID    string\n\tValue int\n\tNext  *string\n}\n\nfunc pruneSortedChain(nodes []ChainNode, headId *string) []int {\n\t// Write your code here.\n\treturn []int{}\n}\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public List<Integer> pruneSortedChain(List<Map<String, Object>> nodes, String headId) {\n        // Write your code here.\n        return new ArrayList<>();\n    }\n}\n`,
      cpp: `#include <vector>\n#include <string>\nusing namespace std;\n\nstruct ChainNode { string id; int value; string next; };\n\nvector<int> pruneSortedChain(vector<ChainNode> nodes, string headId) {\n    // Write your code here.\n    return {};\n}\n`,
    },
    solutions: [
      {
        name: 'Pointer Skip on Sorted Chain',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        explanation:
          'Index all nodes by their id in a map. Starting from headId, record current.value, advance a runner across all subsequent nodes with the same value, and jump current directly to that next distinct node.',
        code: {
          javascript: `function pruneSortedChain(nodes, headId) {\n  if (headId === null) return [];\n  const byId = new Map();\n  for (const node of nodes) {\n    byId.set(node.id, node);\n  }\n  const result = [];\n  let current = byId.get(headId) || null;\n  while (current !== null) {\n    result.push(current.value);\n    let nextNode = current.next !== null ? byId.get(current.next) || null : null;\n    while (nextNode !== null && nextNode.value === current.value) {\n      nextNode = nextNode.next !== null ? byId.get(nextNode.next) || null : null;\n    }\n    current = nextNode;\n  }\n  return result;\n}\n`,
          typescript: `interface ChainNode {\n  id: string;\n  value: number;\n  next: string | null;\n}\n\nfunction pruneSortedChain(nodes: ChainNode[], headId: string | null): number[] {\n  if (headId === null) return [];\n  const byId = new Map<string, ChainNode>();\n  for (const node of nodes) {\n    byId.set(node.id, node);\n  }\n  const result: number[] = [];\n  let current: ChainNode | null = byId.get(headId) ?? null;\n  while (current !== null) {\n    result.push(current.value);\n    let nextNode: ChainNode | null = current.next !== null ? byId.get(current.next) ?? null : null;\n    while (nextNode !== null && nextNode.value === current.value) {\n      nextNode = nextNode.next !== null ? byId.get(nextNode.next) ?? null : null;\n    }\n    current = nextNode;\n  }\n  return result;\n}\n`,
          python: `def pruneSortedChain(nodes, headId):\n    if headId is None:\n        return []\n    by_id = {node["id"]: node for node in nodes}\n    result = []\n    current = by_id.get(headId)\n    while current is not None:\n        result.append(current["value"])\n        nxt_id = current["next"]\n        next_node = by_id.get(nxt_id) if nxt_id is not None else None\n        while next_node is not None and next_node["value"] == current["value"]:\n            nxt_id = next_node["next"]\n            next_node = by_id.get(nxt_id) if nxt_id is not None else None\n        current = next_node\n    return result\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Because the linked list is sorted in non-decreasing order, all duplicate values are guaranteed to be adjacent along the `next` chain.',
        'Even though the JSON representation stores nodes in an array, we must follow `next` links rather than array order. Building an `id -> node` map gives O(1) pointer dereferencing.',
        'At each distinct node, a fast-forward inner loop skips every consecutive node carrying the same value. Despite the nested `while` loop, every node is visited at most once, keeping total traversal time O(n).',
      ],
      codeWalkthrough: [
        'Return `[]` immediately if `headId` is `null`.',
        'Build a lookup table `byId` mapping each `node.id` to its node object.',
        'Starting at `current = byId.get(headId)`, append `current.value` to `result`.',
        'Advance `nextNode` until either `nextNode` is `null` or `nextNode.value !== current.value`, then set `current = nextNode`.',
      ],
      keyTakeaways: [
        'Nested loops over a linked list are still O(n) total if the pointer only ever moves forward.',
        'Sorted order eliminates the need for a visited-value hash set.',
        'Always handle `headId === null` and single-node lists cleanly.',
      ],
    },
    testCases: [
      {
        id: 'tc-1',
        name: 'Sample Duplicates',
        input: {
          nodes: [
            { id: 'n1', value: 1, next: 'n2' },
            { id: 'n2', value: 1, next: 'n3' },
            { id: 'n3', value: 3, next: 'n4' },
            { id: 'n4', value: 4, next: 'n5' },
            { id: 'n5', value: 4, next: null },
          ],
          headId: 'n1',
        },
        expected: [1, 3, 4],
      },
      {
        id: 'tc-2',
        name: 'Scrambled Array Order',
        input: {
          nodes: [
            { id: 'c', value: 5, next: 'd' },
            { id: 'a', value: 2, next: 'b' },
            { id: 'd', value: 5, next: null },
            { id: 'b', value: 2, next: 'c' },
          ],
          headId: 'a',
        },
        expected: [2, 5],
      },
      {
        id: 'tc-3',
        name: 'All Identical Values',
        input: {
          nodes: [
            { id: 'x', value: 7, next: 'y' },
            { id: 'y', value: 7, next: 'z' },
            { id: 'z', value: 7, next: null },
          ],
          headId: 'x',
        },
        expected: [7],
      },
      {
        id: 'tc-4',
        name: 'Empty List',
        input: { nodes: [], headId: null },
        expected: [],
      },
      {
        id: 'tc-5',
        name: 'No Duplicates',
        input: {
          nodes: [
            { id: '1', value: -3, next: '2' },
            { id: '2', value: 0, next: '3' },
            { id: '3', value: 8, next: null },
          ],
          headId: '1',
        },
        expected: [-3, 0, 8],
        isHidden: true,
      },
      {
        id: 'tc-6',
        name: 'Single Node',
        input: {
          nodes: [{ id: 'only', value: 42, next: null }],
          headId: 'only',
        },
        expected: [42],
        isHidden: true,
      },
    ],
  },

  {
    id: 'binary-tree-branch-totals',
    slug: 'binary-tree-branch-totals',
    title: 'Root-to-Leaf Path Totals',
    difficulty: 'Easy',
    category: 'Binary Trees',
    functionName: 'branchTotals',
    parameterNames: ['tree'],
    prompt: `Given a binary tree represented as nested objects of the form:
\`{ value: number, left: TreeNode | null, right: TreeNode | null } | null\`

Return an array containing the sum of node values along every **root-to-leaf** path, ordered from the **leftmost leaf to the rightmost leaf**.

A leaf is a node with both \`left === null\` and \`right === null\`. If \`tree\` is \`null\`, return \`[]\`.`,
    sampleInput: `tree = {\n  value: 1,\n  left: { value: 2, left: { value: 4, left: null, right: null }, right: { value: 5, left: null, right: null } },\n  right: { value: 3, left: null, right: { value: 6, left: null, right: null } }\n}`,
    sampleOutput: `[7, 8, 10]`,
    constraints: [
      '0 <= number of nodes <= 10^4',
      '-10^4 <= node.value <= 10^4',
      'Return sums ordered left-to-right',
    ],
    hints: [
      'Use Depth-First Search (DFS) starting from the root while passing down the running sum accumulated so far.',
      'When you reach a node with no left and no right child, append runningSum + node.value to the results array.',
      'Recurse on node.left before node.right so leaves are naturally visited from left to right.',
    ],
    optimalComplexity: {
      time: 'O(n)',
      space: 'O(n)',
      notes: 'Visits every node once; call stack uses O(h) space and output holds up to O(n) leaf sums.',
    },
    starterCode: {
      javascript: `function branchTotals(tree) {\n  // tree: { value: number, left: TreeNode | null, right: TreeNode | null } | null\n  // Write your code here.\n  return [];\n}\n`,
      typescript: `interface TreeNode {\n  value: number;\n  left: TreeNode | null;\n  right: TreeNode | null;\n}\n\nfunction branchTotals(tree: TreeNode | null): number[] {\n  // Write your code here.\n  return [];\n}\n`,
      python: `def branchTotals(tree):\n    # tree: dict with keys "value", "left", "right" or None\n    # Write your code here.\n    return []\n`,
      go: `package main\n\ntype TreeNode struct {\n\tValue int\n\tLeft  *TreeNode\n\tRight *TreeNode\n}\n\nfunc branchTotals(tree *TreeNode) []int {\n\t// Write your code here.\n\treturn []int{}\n}\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public List<Integer> branchTotals(Map<String, Object> tree) {\n        // Write your code here.\n        return new ArrayList<>();\n    }\n}\n`,
      cpp: `#include <vector>\nusing namespace std;\n\nstruct TreeNode { int value; TreeNode* left; TreeNode* right; };\n\nvector<int> branchTotals(TreeNode* tree) {\n    // Write your code here.\n    return {};\n}\n`,
    },
    solutions: [
      {
        name: 'Pre-Order DFS Accumulation',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        explanation:
          'Perform a pre-order DFS carrying the running path sum down the tree. Whenever both children are null, record the completed branch total.',
        code: {
          javascript: `function branchTotals(tree) {\n  const totals = [];\n  function dfs(node, runningSum) {\n    if (node === null) return;\n    const nextSum = runningSum + node.value;\n    if (node.left === null && node.right === null) {\n      totals.push(nextSum);\n      return;\n    }\n    dfs(node.left, nextSum);\n    dfs(node.right, nextSum);\n  }\n  dfs(tree, 0);\n  return totals;\n}\n`,
          typescript: `interface TreeNode {\n  value: number;\n  left: TreeNode | null;\n  right: TreeNode | null;\n}\n\nfunction branchTotals(tree: TreeNode | null): number[] {\n  const totals: number[] = [];\n  function dfs(node: TreeNode | null, runningSum: number): void {\n    if (node === null) return;\n    const nextSum = runningSum + node.value;\n    if (node.left === null && node.right === null) {\n      totals.push(nextSum);\n      return;\n    }\n    dfs(node.left, nextSum);\n    dfs(node.right, nextSum);\n  }\n  dfs(tree, 0);\n  return totals;\n}\n`,
          python: `def branchTotals(tree):\n    totals = []\n    def dfs(node, running_sum):\n        if node is None:\n            return\n        next_sum = running_sum + node["value"]\n        if node["left"] is None and node["right"] is None:\n            totals.append(next_sum)\n            return\n        dfs(node["left"], next_sum)\n        dfs(node["right"], next_sum)\n    dfs(tree, 0)\n    return totals\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Every root-to-leaf path shares a prefix with sibling paths. Rather than recomputing sums from the root for each leaf, pass the cumulative sum downward during DFS.',
        'Checking `node.left === null && node.right === null` accurately identifies true leaves, a node with only one child is not a leaf!',
        'Visiting `node.left` before `node.right` ensures the output array is ordered strictly from leftmost leaf to rightmost leaf.',
      ],
      codeWalkthrough: [
        'Create an empty `totals` array and a recursive helper `dfs(node, runningSum)`.',
        'Base case: if `node === null`, return immediately.',
        'Compute `nextSum = runningSum + node.value`. If `node` is a leaf, push `nextSum` to `totals` and return.',
        'Otherwise recurse on `node.left` and then `node.right` with `nextSum`.',
      ],
      keyTakeaways: [
        'A node with one null child and one non-null child is an internal node, not a leaf.',
        'Passing state downward (top-down DFS) avoids extra path-merging work.',
        'A balanced binary tree can have up to (n + 1) / 2 leaves, so output space is O(n).',
      ],
    },
    testCases: [
      {
        id: 'tc-1',
        name: 'Sample Three-Branch Tree',
        input: {
          tree: {
            value: 1,
            left: { value: 2, left: { value: 4, left: null, right: null }, right: { value: 5, left: null, right: null } },
            right: { value: 3, left: null, right: { value: 6, left: null, right: null } },
          },
        },
        expected: [7, 8, 10],
      },
      {
        id: 'tc-2',
        name: 'Single Root Node',
        input: { tree: { value: 15, left: null, right: null } },
        expected: [15],
      },
      {
        id: 'tc-3',
        name: 'Empty Tree',
        input: { tree: null },
        expected: [],
      },
      {
        id: 'tc-4',
        name: 'Negative Values',
        input: {
          tree: {
            value: -5,
            left: { value: 10, left: null, right: { value: -2, left: null, right: null } },
            right: { value: -3, left: null, right: null },
          },
        },
        expected: [3, -8],
      },
      {
        id: 'tc-5',
        name: 'Left-Skewed Chain',
        input: {
          tree: {
            value: 2,
            left: { value: 4, left: { value: 6, left: null, right: null }, right: null },
            right: null,
          },
        },
        expected: [12],
        isHidden: true,
      },
      {
        id: 'tc-6',
        name: 'Complete 7-Node Tree',
        input: {
          tree: {
            value: 10,
            left: { value: 5, left: { value: 1, left: null, right: null }, right: { value: 2, left: null, right: null } },
            right: { value: 8, left: { value: 3, left: null, right: null }, right: { value: 4, left: null, right: null } },
          },
        },
        expected: [16, 17, 21, 22],
        isHidden: true,
      },
    ],
  },

  {
    id: 'bst-closest-target',
    slug: 'bst-closest-target',
    title: 'Nearest Value in Search Tree',
    difficulty: 'Medium',
    category: 'Binary Search Trees',
    functionName: 'findClosestInBst',
    parameterNames: ['tree', 'target'],
    prompt: `Given a non-empty Binary Search Tree (BST) represented as a nested object:
\`{ value: number, left: BstNode | null, right: BstNode | null }\`
and an integer \`target\`, return the value stored in the BST that is **closest** to \`target\`.

If two values in the BST are equally close to \`target\`, return the **smaller** value.

Remember the BST invariant: every node in \`node.left\` has a value strictly less than \`node.value\`, and every node in \`node.right\` has a value greater than or equal to \`node.value\`.`,
    sampleInput: `tree = {\n  value: 10,\n  left: { value: 5, left: { value: 2, left: null, right: null }, right: { value: 7, left: null, right: null } },\n  right: { value: 15, left: { value: 13, left: null, right: null }, right: { value: 22, left: null, right: null } }\n}\ntarget = 12`,
    sampleOutput: `13`,
    constraints: [
      '1 <= number of nodes <= 10^4',
      '-10^9 <= node.value, target <= 10^9',
      'Tie-breaker: return the smaller value when distances are equal',
    ],
    hints: [
      'You do not need to visit every node. Use the BST ordering property to discard half of the remaining tree at each step.',
      'Track `closest` as you walk down from the root. Update `closest` whenever `|target - node.value| < |target - closest|` (or equal distance with `node.value < closest`).',
      'If `target < node.value`, move to `node.left`; if `target > node.value`, move to `node.right`; if equal, return immediately!',
    ],
    optimalComplexity: {
      time: 'O(log n) average / O(n) worst',
      space: 'O(1)',
      notes: 'Iterative descent uses constant space and O(h) time where h is the tree height.',
    },
    starterCode: {
      javascript: `function findClosestInBst(tree, target) {\n  // Write your code here.\n  return 0;\n}\n`,
      typescript: `interface BstNode {\n  value: number;\n  left: BstNode | null;\n  right: BstNode | null;\n}\n\nfunction findClosestInBst(tree: BstNode, target: number): number {\n  // Write your code here.\n  return 0;\n}\n`,
      python: `def findClosestInBst(tree, target):\n    # Write your code here.\n    return 0\n`,
      go: `package main\n\ntype BstNode struct {\n\tValue int\n\tLeft  *BstNode\n\tRight *BstNode\n}\n\nfunc findClosestInBst(tree *BstNode, target int) int {\n\t// Write your code here.\n\treturn 0\n}\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public int findClosestInBst(Map<String, Object> tree, int target) {\n        // Write your code here.\n        return 0;\n    }\n}\n`,
      cpp: `struct BstNode { int value; BstNode* left; BstNode* right; };\n\nint findClosestInBst(BstNode* tree, int target) {\n    // Write your code here.\n    return 0;\n}\n`,
    },
    solutions: [
      {
        name: 'Iterative BST Descent',
        timeComplexity: 'O(h)',
        spaceComplexity: 'O(1)',
        explanation:
          'Walk down the tree iteratively, updating the best candidate whenever a closer node is encountered (breaking ties in favor of the smaller value). Steer left or right based on comparing target with current.value.',
        code: {
          javascript: `function findClosestInBst(tree, target) {\n  let closest = tree.value;\n  let current = tree;\n  while (current !== null) {\n    const curDiff = Math.abs(target - current.value);\n    const bestDiff = Math.abs(target - closest);\n    if (curDiff < bestDiff || (curDiff === bestDiff && current.value < closest)) {\n      closest = current.value;\n    }\n    if (target < current.value) {\n      current = current.left;\n    } else if (target > current.value) {\n      current = current.right;\n    } else {\n      break;\n    }\n  }\n  return closest;\n}\n`,
          typescript: `interface BstNode {\n  value: number;\n  left: BstNode | null;\n  right: BstNode | null;\n}\n\nfunction findClosestInBst(tree: BstNode, target: number): number {\n  let closest = tree.value;\n  let current: BstNode | null = tree;\n  while (current !== null) {\n    const curDiff = Math.abs(target - current.value);\n    const bestDiff = Math.abs(target - closest);\n    if (curDiff < bestDiff || (curDiff === bestDiff && current.value < closest)) {\n      closest = current.value;\n    }\n    if (target < current.value) {\n      current = current.left;\n    } else if (target > current.value) {\n      current = current.right;\n    } else {\n      break;\n    }\n  }\n  return closest;\n}\n`,
          python: `def findClosestInBst(tree, target):\n    closest = tree["value"]\n    current = tree\n    while current is not None:\n        val = current["value"]\n        cur_diff = abs(target - val)\n        best_diff = abs(target - closest)\n        if cur_diff < best_diff or (cur_diff == best_diff and val < closest):\n            closest = val\n        if target < val:\n            current = current["left"]\n        elif target > val:\n            current = current["right"]\n        else:\n            break\n    return closest\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'In a BST, comparing `target` with `current.value` tells us which subtree cannot possibly contain a better answer.',
        'If `target < current.value`, every node in `current.right` is at least `current.value`, so it is at least as far from `target` as `current` itself. We can safely prune the entire right subtree.',
        'Iterating with a single `current` pointer avoids recursion stack overhead and keeps space complexity strictly O(1).',
      ],
      codeWalkthrough: [
        'Initialize `closest = tree.value` and `current = tree`.',
        'At each step, compute `curDiff = |target - current.value|` and `bestDiff = |target - closest|`.',
        'Update `closest` if `curDiff < bestDiff` or if there is a tie and `current.value < closest`.',
        'Move left when `target < current.value`, right when `target > current.value`, or `break` on an exact match.',
      ],
      keyTakeaways: [
        'Iterative BST traversal achieves O(1) space compared to O(h) for recursion.',
        'Always check tie-breaking rules carefully in interview specifications.',
        'BST operations are O(log n) on balanced trees, but degrade to O(n) on skewed trees.',
      ],
    },
    testCases: [
      {
        id: 'tc-1',
        name: 'Sample BST Target 12',
        input: {
          tree: {
            value: 10,
            left: { value: 5, left: { value: 2, left: null, right: null }, right: { value: 7, left: null, right: null } },
            right: { value: 15, left: { value: 13, left: null, right: null }, right: { value: 22, left: null, right: null } },
          },
          target: 12,
        },
        expected: 13,
      },
      {
        id: 'tc-2',
        name: 'Exact Match',
        input: {
          tree: {
            value: 10,
            left: { value: 5, left: null, right: null },
            right: { value: 15, left: null, right: null },
          },
          target: 5,
        },
        expected: 5,
      },
      {
        id: 'tc-3',
        name: 'Tie Breaker Smaller Wins',
        input: {
          tree: {
            value: 10,
            left: { value: 6, left: null, right: null },
            right: { value: 14, left: null, right: null },
          },
          target: 8,
        },
        expected: 6,
      },
      {
        id: 'tc-4',
        name: 'Target Smaller Than Min',
        input: {
          tree: {
            value: 10,
            left: { value: 4, left: { value: 1, left: null, right: null }, right: null },
            right: { value: 20, left: null, right: null },
          },
          target: -50,
        },
        expected: 1,
      },
      {
        id: 'tc-5',
        name: 'Single Node BST',
        input: { tree: { value: 99, left: null, right: null }, target: 1000 },
        expected: 99,
        isHidden: true,
      },
      {
        id: 'tc-6',
        name: 'Negative Values BST',
        input: {
          tree: {
            value: -10,
            left: { value: -20, left: null, right: { value: -15, left: null, right: null } },
            right: { value: -3, left: { value: -6, left: null, right: null }, right: null },
          },
          target: -14,
        },
        expected: -15,
        isHidden: true,
      },
    ],
  },

  {
    id: 'river-basin-sizes',
    slug: 'river-basin-sizes',
    title: 'Connected Water Basin Sizes',
    difficulty: 'Medium',
    category: 'Graphs',
    functionName: 'measureBasins',
    parameterNames: ['grid'],
    prompt: `You are given a 2D binary matrix \`grid\` of size \`rows x cols\` where:
- \`1\` represents water
- \`0\` represents land

A **water basin** is a group of \`1\`s connected **4-directionally** (up, down, left, right, not diagonally).

Return an array of the sizes (number of cells) of all distinct water basins in \`grid\`, **sorted in ascending order**.`,
    sampleInput: `grid = [\n  [1, 0, 0, 1, 0],\n  [1, 0, 1, 0, 0],\n  [0, 0, 1, 0, 1],\n  [1, 0, 1, 0, 1],\n  [1, 0, 1, 1, 0]\n]`,
    sampleOutput: `[1, 2, 2, 2, 5]`,
    constraints: [
      '0 <= rows, cols <= 200',
      'grid[r][c] is either 0 or 1',
      'Return basin sizes sorted in ascending order',
    ],
    hints: [
      'Treat the 2D grid as an undirected graph where each cell containing 1 is a vertex connected to adjacent 1s.',
      'Maintain a visited boolean matrix (or mark visited cells) and scan every cell (r, c).',
      'Whenever you find an unvisited 1, launch an iterative DFS/BFS flood-fill to count every cell in that connected component, push the count to sizes, and sort sizes at the end.',
    ],
    optimalComplexity: {
      time: 'O(R * C)',
      space: 'O(R * C)',
      notes: 'Every cell is visited at most once; sorting the basin counts is negligible compared to R * C.',
    },
    starterCode: {
      javascript: `function measureBasins(grid) {\n  // Write your code here.\n  return [];\n}\n`,
      typescript: `function measureBasins(grid: number[][]): number[] {\n  // Write your code here.\n  return [];\n}\n`,
      python: `def measureBasins(grid):\n    # Write your code here.\n    return []\n`,
      go: `package main\n\nfunc measureBasins(grid [][]int) []int {\n\t// Write your code here.\n\treturn []int{}\n}\n`,
      java: `import java.util.*;\n\nclass Solution {\n    public List<Integer> measureBasins(int[][] grid) {\n        // Write your code here.\n        return new ArrayList<>();\n    }\n}\n`,
      cpp: `#include <vector>\nusing namespace std;\n\nvector<int> measureBasins(vector<vector<int>> grid) {\n    // Write your code here.\n    return {};\n}\n`,
    },
    solutions: [
      {
        name: 'Iterative DFS Flood-Fill',
        timeComplexity: 'O(R * C)',
        spaceComplexity: 'O(R * C)',
        explanation:
          'Maintain a visited matrix so the input is not mutated. For every unvisited water cell, run an iterative stack-based DFS to measure the entire connected component, then sort the resulting sizes.',
        code: {
          javascript: `function measureBasins(grid) {\n  if (grid.length === 0 || grid[0].length === 0) return [];\n  const rows = grid.length;\n  const cols = grid[0].length;\n  const visited = Array.from({ length: rows }, () => new Array(cols).fill(false));\n  const sizes = [];\n  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];\n\n  for (let r = 0; r < rows; r++) {\n    for (let c = 0; c < cols; c++) {\n      if (grid[r][c] === 0 || visited[r][c]) continue;\n      let size = 0;\n      const stack = [[r, c]];\n      visited[r][c] = true;\n      while (stack.length > 0) {\n        const [cr, cc] = stack.pop();\n        size++;\n        for (const [dr, dc] of dirs) {\n          const nr = cr + dr;\n          const nc = cc + dc;\n          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1 && !visited[nr][nc]) {\n            visited[nr][nc] = true;\n            stack.push([nr, nc]);\n          }\n        }\n      }\n      sizes.push(size);\n    }\n  }\n  return sizes.sort((a, b) => a - b);\n}\n`,
          typescript: `function measureBasins(grid: number[][]): number[] {\n  if (grid.length === 0 || grid[0].length === 0) return [];\n  const rows = grid.length;\n  const cols = grid[0].length;\n  const visited: boolean[][] = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));\n  const sizes: number[] = [];\n  const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];\n\n  for (let r = 0; r < rows; r++) {\n    for (let c = 0; c < cols; c++) {\n      if (grid[r][c] === 0 || visited[r][c]) continue;\n      let size = 0;\n      const stack: [number, number][] = [[r, c]];\n      visited[r][c] = true;\n      while (stack.length > 0) {\n        const [cr, cc] = stack.pop()!;\n        size++;\n        for (const [dr, dc] of dirs) {\n          const nr = cr + dr;\n          const nc = cc + dc;\n          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === 1 && !visited[nr][nc]) {\n            visited[nr][nc] = true;\n            stack.push([nr, nc]);\n          }\n        }\n      }\n      sizes.push(size);\n    }\n  }\n  return sizes.sort((a, b) => a - b);\n}\n`,
          python: `def measureBasins(grid):\n    if not grid or not grid[0]:\n        return []\n    rows, cols = len(grid), len(grid[0])\n    visited = [[False] * cols for _ in range(rows)]\n    sizes = []\n    dirs = ((1, 0), (-1, 0), (0, 1), (0, -1))\n\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] == 0 or visited[r][c]:\n                continue\n            size = 0\n            stack = [(r, c)]\n            visited[r][c] = True\n            while stack:\n                cr, cc = stack.pop()\n                size += 1\n                for dr, dc in dirs:\n                    nr, nc = cr + dr, cc + dc\n                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1 and not visited[nr][nc]:\n                        visited[nr][nc] = True\n                        stack.append((nr, nc))\n            sizes.append(size)\n    sizes.sort()\n    return sizes\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Grid connectivity problems are classic implicit-graph connected-component searches: each cell is a node, and its up/down/left/right neighbors are its edges.',
        'Using an explicit stack (iterative DFS) avoids call-stack overflow on large snake-like grids where recursion depth could reach `R * C`.',
        'Crucially, mark a neighbor as visited the moment you push it onto the stack rather than when popping it, otherwise the same cell can be pushed multiple times.',
      ],
      codeWalkthrough: [
        'Guard against empty grids and allocate a `rows x cols` boolean `visited` table.',
        'Scan every cell `(r, c)`. Skip land cells (`0`) and already-visited cells.',
        'Start a stack with `[r, c]`, mark it visited, and pop cells until the stack empties, incrementing `size` and pushing unvisited water neighbors.',
        'Record `size` in `sizes`, and sort `sizes` numerically ascending before returning.',
      ],
      keyTakeaways: [
        'In JavaScript, always pass `(a, b) => a - b` to `.sort()` because default sort is lexicographical (`[10, 2]`).',
        'Marking nodes visited on enqueue/push prevents duplicate stack entries.',
        'Iterative DFS/BFS scales safely to large grids without stack overflow.',
      ],
    },
    testCases: [
      {
        id: 'tc-1',
        name: 'Sample 5x5 Matrix',
        input: {
          grid: [
            [1, 0, 0, 1, 0],
            [1, 0, 1, 0, 0],
            [0, 0, 1, 0, 1],
            [1, 0, 1, 0, 1],
            [1, 0, 1, 1, 0],
          ],
        },
        expected: [1, 2, 2, 2, 5],
      },
      {
        id: 'tc-2',
        name: 'All Land',
        input: { grid: [[0, 0], [0, 0]] },
        expected: [],
      },
      {
        id: 'tc-3',
        name: 'Single Full Basin',
        input: { grid: [[1, 1, 1], [1, 1, 1]] },
        expected: [6],
      },
      {
        id: 'tc-4',
        name: 'Diagonal Cells Not Connected',
        input: {
          grid: [
            [1, 0, 1],
            [0, 1, 0],
            [1, 0, 1],
          ],
        },
        expected: [1, 1, 1, 1, 1],
      },
      {
        id: 'tc-5',
        name: 'Empty Grid',
        input: { grid: [] },
        expected: [],
        isHidden: true,
      },
      {
        id: 'tc-6',
        name: 'Single Row Mixed',
        input: { grid: [[1, 1, 0, 1, 1, 1, 0, 1]] },
        expected: [1, 2, 3],
        isHidden: true,
      },
    ],
  },

  {
    id: 'coin-change-min-count',
    slug: 'coin-change-min-count',
    title: 'Minimum Coin Combination',
    difficulty: 'Medium',
    category: 'Dynamic Programming',
    functionName: 'minCoinsForAmount',
    parameterNames: ['amount', 'coins'],
    prompt: `Given a non-negative target integer \`amount\` and an array of positive integer coin denominations \`coins\` (with an unlimited supply of each denomination), return the **minimum number of coins** needed to sum to \`amount\`.

If it is impossible to form \`amount\` with the given denominations, return \`-1\`.`,
    sampleInput: `amount = 11\ncoins = [1, 2, 5]`,
    sampleOutput: `3`,
    constraints: [
      '0 <= amount <= 10^4',
      '1 <= coins.length <= 50',
      '1 <= coins[i] <= 10^4',
    ],
    hints: [
      'A greedy approach (always picking the largest coin) fails for cases like amount = 6, coins = [1, 3, 4] (greedy gives 4+1+1 = 3 coins, optimal is 3+3 = 2 coins).',
      'Define dp[a] as the minimum number of coins required to make amount a, initialized to Infinity (except dp[0] = 0).',
      'For each coin c and each amount a from c up to amount: dp[a] = min(dp[a], dp[a - c] + 1).',
    ],
    optimalComplexity: {
      time: 'O(amount * coins.length)',
      space: 'O(amount)',
      notes: 'Bottom-up 1D dynamic programming table of size amount + 1.',
    },
    starterCode: {
      javascript: `function minCoinsForAmount(amount, coins) {\n  // Write your code here.\n  return -1;\n}\n`,
      typescript: `function minCoinsForAmount(amount: number, coins: number[]): number {\n  // Write your code here.\n  return -1;\n}\n`,
      python: `def minCoinsForAmount(amount, coins):\n    # Write your code here.\n    return -1\n`,
      go: `package main\n\nfunc minCoinsForAmount(amount int, coins []int) int {\n\t// Write your code here.\n\treturn -1\n}\n`,
      java: `class Solution {\n    public int minCoinsForAmount(int amount, int[] coins) {\n        // Write your code here.\n        return -1;\n    }\n}\n`,
      cpp: `#include <vector>\nusing namespace std;\n\nint minCoinsForAmount(int amount, vector<int> coins) {\n    // Write your code here.\n    return -1;\n}\n`,
    },
    solutions: [
      {
        name: 'Bottom-Up 1D Dynamic Programming',
        timeComplexity: 'O(amount * k)',
        spaceComplexity: 'O(amount)',
        explanation:
          'Build an array dp of size amount + 1 where dp[a] holds the minimum coins needed to form a. Base case dp[0] = 0. For each coin, update all reachable amounts a >= coin.',
        code: {
          javascript: `function minCoinsForAmount(amount, coins) {\n  const dp = new Array(amount + 1).fill(Infinity);\n  dp[0] = 0;\n  for (const coin of coins) {\n    for (let a = coin; a <= amount; a++) {\n      if (dp[a - coin] + 1 < dp[a]) {\n        dp[a] = dp[a - coin] + 1;\n      }\n    }\n  }\n  return dp[amount] === Infinity ? -1 : dp[amount];\n}\n`,
          typescript: `function minCoinsForAmount(amount: number, coins: number[]): number {\n  const dp = new Array<number>(amount + 1).fill(Infinity);\n  dp[0] = 0;\n  for (const coin of coins) {\n    for (let a = coin; a <= amount; a++) {\n      if (dp[a - coin] + 1 < dp[a]) {\n        dp[a] = dp[a - coin] + 1;\n      }\n    }\n  }\n  return dp[amount] === Infinity ? -1 : dp[amount];\n}\n`,
          python: `def minCoinsForAmount(amount, coins):\n    inf = amount + 1\n    dp = [inf] * (amount + 1)\n    dp[0] = 0\n    for coin in coins:\n        for a in range(coin, amount + 1):\n            candidate = dp[a - coin] + 1\n            if candidate < dp[a]:\n                dp[a] = candidate\n    return -1 if dp[amount] == inf else dp[amount]\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'This is an unbounded knapsack minimization problem: every sub-amount `a` has an optimal substructure because removing one coin `c` from an optimal solution for `a` must yield an optimal solution for `a - c`.',
        'Greedy fails on arbitrary coin systems (for instance `coins = [1, 3, 4]`, `amount = 6`), so we evaluate all subproblems systematically via dynamic programming.',
        'Iterating `a` upward from `coin` to `amount` allows each coin denomination to be reused any number of times.',
      ],
      codeWalkthrough: [
        'Allocate `dp` of length `amount + 1` initialized to `Infinity` (or `amount + 1`), and set `dp[0] = 0`.',
        'For each `coin` in `coins`, loop `a` from `coin` to `amount`.',
        'Relax `dp[a] = min(dp[a], dp[a - coin] + 1)`.',
        'At the end, if `dp[amount]` is still unreachable, return `-1`; otherwise return `dp[amount]`.',
      ],
      keyTakeaways: [
        'Always test whether a greedy hypothesis breaks on non-canonical denominations before committing to it.',
        'Using a sentinel like `amount + 1` (or `Infinity`) cleanly represents unreachable states.',
        'Forward iteration over the target sum models unlimited item reuse; backward iteration models 0/1 single-use items.',
      ],
    },
    testCases: [
      { id: 'tc-1', name: 'Sample Standard Coins', input: { amount: 11, coins: [1, 2, 5] }, expected: 3 },
      { id: 'tc-2', name: 'Greedy Trap', input: { amount: 6, coins: [1, 3, 4] }, expected: 2 },
      { id: 'tc-3', name: 'Impossible Amount', input: { amount: 7, coins: [2, 4] }, expected: -1 },
      { id: 'tc-4', name: 'Zero Amount', input: { amount: 0, coins: [1, 5, 10] }, expected: 0 },
      { id: 'tc-5', name: 'Larger Target', input: { amount: 27, coins: [2, 5, 10, 1] }, expected: 4, isHidden: true },
      { id: 'tc-6', name: 'Single Denomination Exact', input: { amount: 15, coins: [5] }, expected: 3, isHidden: true },
    ],
  },

  {
    id: 'balanced-delimiters',
    slug: 'balanced-delimiters',
    title: 'Balanced Bracket Validator',
    difficulty: 'Medium',
    category: 'Stacks',
    functionName: 'isBalancedBrackets',
    parameterNames: ['expression'],
    prompt: `Given a string \`expression\` containing bracket characters \`(\`, \`)\`, \`[\`, \`]\`, \`{\`, \`}\` alongside arbitrary other characters (letters, digits, operators, whitespace), return \`true\` if all brackets are **balanced and properly nested**, and \`false\` otherwise.

Non-bracket characters should be ignored. An empty string or a string with no brackets is considered balanced.`,
    sampleInput: `expression = "fn(arr[i + 1]) { return (a + b); }"`,
    sampleOutput: `true`,
    constraints: [
      '0 <= expression.length <= 10^5',
      'Only (), [], and {} are treated as delimiters',
      'Ignore all other characters',
    ],
    hints: [
      'Whenever you see an opening bracket, you expect its matching closing bracket to appear in Last-In, First-Out (LIFO) order.',
      'Push opening brackets onto a stack. When you encounter a closing bracket, check that the stack is non-empty and its top matches.',
      'After scanning the entire string, the expression is valid only if the stack is completely empty.',
    ],
    optimalComplexity: {
      time: 'O(n)',
      space: 'O(n)',
      notes: 'Single pass over the string; worst-case stack size is n when all characters are opening brackets.',
    },
    starterCode: {
      javascript: `function isBalancedBrackets(expression) {\n  // Write your code here.\n  return false;\n}\n`,
      typescript: `function isBalancedBrackets(expression: string): boolean {\n  // Write your code here.\n  return false;\n}\n`,
      python: `def isBalancedBrackets(expression):\n    # Write your code here.\n    return False\n`,
      go: `package main\n\nfunc isBalancedBrackets(expression string) bool {\n\t// Write your code here.\n\treturn false\n}\n`,
      java: `class Solution {\n    public boolean isBalancedBrackets(String expression) {\n        // Write your code here.\n        return false;\n    }\n}\n`,
      cpp: `#include <string>\nusing namespace std;\n\nbool isBalancedBrackets(string expression) {\n    // Write your code here.\n    return false;\n}\n`,
    },
    solutions: [
      {
        name: 'LIFO Stack Matcher',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        explanation:
          'Maintain a stack of unmatched opening brackets. Push on any opening delimiter; on any closing delimiter, verify the top of the stack is the matching opener and pop it. Return true iff the stack is empty at the end.',
        code: {
          javascript: `function isBalancedBrackets(expression) {\n  const openers = new Set(['(', '[', '{']);\n  const matching = { ')': '(', ']': '[', '}': '{' };\n  const stack = [];\n  for (const ch of expression) {\n    if (openers.has(ch)) {\n      stack.push(ch);\n    } else if (ch in matching) {\n      if (stack.length === 0 || stack[stack.length - 1] !== matching[ch]) {\n        return false;\n      }\n      stack.pop();\n    }\n  }\n  return stack.length === 0;\n}\n`,
          typescript: `function isBalancedBrackets(expression: string): boolean {\n  const openers = new Set(['(', '[', '{']);\n  const matching: Record<string, string> = { ')': '(', ']': '[', '}': '{' };\n  const stack: string[] = [];\n  for (const ch of expression) {\n    if (openers.has(ch)) {\n      stack.push(ch);\n    } else if (ch in matching) {\n      if (stack.length === 0 || stack[stack.length - 1] !== matching[ch]) {\n        return false;\n      }\n      stack.pop();\n    }\n  }\n  return stack.length === 0;\n}\n`,
          python: `def isBalancedBrackets(expression):\n    openers = {'(', '[', '{'}\n    matching = {')': '(', ']': '[', '}': '{'}\n    stack = []\n    for ch in expression:\n        if ch in openers:\n            stack.append(ch)\n        elif ch in matching:\n            if not stack or stack[-1] != matching[ch]:\n                return False\n            stack.pop()\n    return len(stack) == 0\n`,
        },
      },
    ],
    walkthrough: {
      conceptualOverview: [
        'Nested structures follow a Last-In, First-Out (LIFO) discipline: the most recently opened bracket must be the very first one closed.',
        'A stack models this directly. Any character that is neither an opener nor a closer is simply skipped.',
        'Two failure modes must be caught: a closing bracket with an empty stack or wrong top opener, and leftover unclosed openers remaining after the loop.',
      ],
      codeWalkthrough: [
        'Define an `openers` set and a `matching` map from each closer to its required opener.',
        'Iterate character by character through `expression`.',
        'Push openers onto `stack`. For closers, immediately return `false` if `stack` is empty or its top does not equal `matching[ch]`; otherwise pop.',
        'Return `stack.length === 0`.',
      ],
      keyTakeaways: [
        'Stacks are the canonical data structure for nested syntax, parsing, and undo/redo.',
        'Always check `stack.length === 0` both before popping and at the very end.',
        'Using a lookup map for matching pairs keeps the code concise and easy to extend.',
      ],
    },
    testCases: [
      { id: 'tc-1', name: 'Sample Code Expression', input: { expression: 'fn(arr[i + 1]) { return (a + b); }' }, expected: true },
      { id: 'tc-2', name: 'Crossed Nesting', input: { expression: '([)]' }, expected: false },
      { id: 'tc-3', name: 'Unclosed Opener', input: { expression: '{[()]}(' }, expected: false },
      { id: 'tc-4', name: 'Stray Closer', input: { expression: 'hello)world' }, expected: false },
      { id: 'tc-5', name: 'No Brackets At All', input: { expression: 'plain text 123' }, expected: true, isHidden: true },
      { id: 'tc-6', name: 'Deeply Nested Valid', input: { expression: '((({{{[[[]]]}}})))' }, expected: true, isHidden: true },
    ],
  },
];
