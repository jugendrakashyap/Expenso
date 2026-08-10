export const STUDY_STORAGE_KEY = 'expenso_study_data';
export const STUDY_NOTES_KEY = 'expenso_study_notes';

export const DEFAULT_SUBJECTS = [
  {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    category: 'Computer Science',
    icon: 'Code2',
    chapters: [
      { id: 'c1', title: 'Time & Space Complexity (Big-O)', completed: true, notes: '# Time Complexity\n- O(1): Constant\n- O(log N): Binary Search\n- O(N): Linear Scan\n- O(N log N): Merge/Quick Sort\n- O(N^2): Nested loops' },
      { id: 'c2', title: 'Arrays & Two-Pointers Technique', completed: true, notes: '## Two-Pointer Patterns\n1. Left/Right moving inward (Sorted Array)\n2. Slow/Fast pointers (Cycle detection)' },
      { id: 'c3', title: 'Linked Lists & Fast-Slow Pointer', completed: false, notes: 'Floyds Cycle Finding Algorithm:\nMove fast pointer by 2, slow by 1.' },
      { id: 'c4', title: 'Binary Trees & Traversals (DFS/BFS)', completed: false, notes: 'Traversals:\n- Inorder: Left, Root, Right\n- Preorder: Root, Left, Right\n- Postorder: Left, Right, Root' },
      { id: 'c5', title: 'Dynamic Programming & Memoization', completed: false, notes: 'Step 1: Identify subproblems.\nStep 2: Define recurrence relation.\nStep 3: Memoize with cache table.' },
    ],
    flashcards: [
      { q: 'What is the average time complexity of QuickSort?', a: 'O(N log N). Worst case is O(N^2) when pivot is unbalanced.' },
      { q: 'What data structure is used to implement Breadth-First Search (BFS)?', a: 'Queue (FIFO - First In First Out).' },
      { q: 'What is the difference between Array and LinkedList in memory?', a: 'Arrays use contiguous memory blocks. LinkedLists use node pointers located anywhere in heap memory.' },
    ],
    codeSnippet: `// Two-Sum Problem (O(N) with Hash Map)
function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    map.set(nums[i], i);
  }
  return [];
}

console.log("Two Sum Result:", twoSum([2, 7, 11, 15], 9));`,
  },
  {
    id: 'web-dev',
    name: 'Full Stack & Next.js',
    category: 'Engineering',
    icon: 'Globe',
    chapters: [
      { id: 'c1', title: 'Next.js App Router & Server Components', completed: true, notes: 'RSC (React Server Components) render on server with zero client JavaScript bundle impact.' },
      { id: 'c2', title: 'Server Actions & Mutations', completed: true, notes: 'Use async functions with "use server" directive for type-safe RPC calls.' },
      { id: 'c3', title: 'Authentication with NextAuth & JWT', completed: true, notes: 'Configure Providers, JWT callbacks, and session handling in [...nextauth]/route.js.' },
      { id: 'c4', title: 'Database Indexing & Mongoose Aggregations', completed: false, notes: 'Add compound indexes to MongoDB fields queried frequently in filters.' },
      { id: 'c5', title: 'TailwindCSS v4 & Modern Design Tokens', completed: false, notes: 'Use CSS custom properties for effortless light/dark theme switching.' },
    ],
    flashcards: [
      { q: 'What is the default rendering mode of components in Next.js App Router?', a: 'React Server Components (RSC).' },
      { q: 'How do you mark a component as a Client Component?', a: 'Add "use client"; at the very top of the file.' },
      { q: 'What HTTP status code is returned for an unauthorized request?', a: '401 Unauthorized.' },
    ],
    codeSnippet: `// Modern Next.js Server Action Example
export async function createBookmark(formData) {
  const title = formData.get('title');
  const url = formData.get('url');
  
  if (!title || !url) {
    throw new Error('Title and URL are required');
  }
  
  console.log("Saved bookmark:", { title, url, timestamp: new Date().toISOString() });
  return { success: true };
}

createBookmark(new Map([['title', 'Expenso'], ['url', 'https://expenso.app']]));`,
  },
  {
    id: 'system-design',
    name: 'System Design & Distributed Systems',
    category: 'Architecture',
    icon: 'Layers',
    chapters: [
      { id: 'c1', title: 'Load Balancing & Reverse Proxies', completed: true, notes: 'Nginx, HAProxy, AWS ALB. Algorithms: Round-Robin, Least Connections, IP Hash.' },
      { id: 'c2', title: 'Caching Strategies (Redis & Memcached)', completed: false, notes: 'Patterns: Cache-Aside, Write-Through, Write-Back, Refresh-Ahead.' },
      { id: 'c3', title: 'Database Sharding & Replication', completed: false, notes: 'Horizontal partitioning by hash key. Master-replica replication for read scalability.' },
      { id: 'c4', title: 'Message Queues (Kafka & RabbitMQ)', completed: false, notes: 'Asynchronous event decoupling, pub/sub consumer groups, dead-letter queues.' },
      { id: 'c5', title: 'CAP Theorem & PACELC', completed: false, notes: 'Consistency vs Availability during network Partitions.' },
    ],
    flashcards: [
      { q: 'What is the CAP Theorem?', a: 'A distributed system can guarantee at most two of: Consistency, Availability, and Partition Tolerance.' },
      { q: 'What is Cache-Aside (Lazy Loading)?', a: 'Application first queries the cache. If cache miss, reads from DB and writes to cache.' },
    ],
    codeSnippet: `// LRU Cache Implementation
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) return -1;
    const val = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, val);
    return val;
  }

  put(key, value) {
    if (this.cache.has(key)) this.cache.delete(key);
    this.cache.set(key, value);
    if (this.cache.size > this.capacity) {
      this.cache.delete(this.cache.keys().next().value);
    }
  }
}

const lru = new LRUCache(2);
lru.put('user:1', { name: 'Alice' });
lru.put('user:2', { name: 'Bob' });
console.log("Cached user:", lru.get('user:1'));`,
  },
];
