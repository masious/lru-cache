# @masious/lru-cache

A lightweight, generic LRU cache implementation in TypeScript using a doubly linked list. O(1) get, add, and remove.

## Install

```sh
bun install @masious/lru-cache
```

## Usage

```ts
import { LruCache } from "@masious/lru-cache";

const cache = new LruCache<string>(3); // max 3 items

cache.add("a", "first");
cache.add("b", "second");
cache.add("c", "third");

cache.get("a"); // "first" — also promotes "a" to most recent

cache.add("d", "fourth"); // evicts "b" (oldest unused)

cache.get("b"); // null
cache.size(); // 3

cache.remove("a");
cache.size(); // 2
```

## API

### `new LruCache<T>(maxLength: number)`

Creates a cache that holds at most `maxLength` items. Throws if `maxLength < 1`.

### `.add(key: string | number, value: T): void`

Adds an item. Evicts the least recently used item if at capacity. Throws if the key already exists.

### `.get(key: string | number): T | null`

Returns the value for the given key, or `null` if not found. Accessing an item promotes it to most recently used.

### `.remove(key: string | number): void`

Removes an item by key. No-op if the key doesn't exist.

### `.size(): number`

Returns the current number of items in the cache.

## Development

```sh
bun install
bun test
bun run build
bun run lint
```

## License

MIT
