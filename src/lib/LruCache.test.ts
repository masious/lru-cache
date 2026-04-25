import { describe, expect, test } from "bun:test";
import LruCache from "./LruCache";

type WithId = {
  id: number;
};

const one = {
  id: 1,
};

const two = {
  id: 2,
};

const three = {
  id: 3,
};

const fortyTwo = {
  id: 42,
};

describe("LruCache", () => {
  test("initial add should size=1", () => {
    const cache = new LruCache<WithId>(1);
    cache.add(42, fortyTwo);
    const size = cache.size();
    expect(size).toBe(1);
    const result = cache.get(42);
    expect(result).toBe(fortyTwo);
  });

  test("maxSize = 1", () => {
    const cache = new LruCache<WithId>(1);
    cache.add(1, one);
    cache.add(42, fortyTwo);
    const size = cache.size();
    expect(size).toBe(1);
    expect(cache.get(1)).toBe(null);
    expect(cache.get(42)).toBe(fortyTwo);
  });

  test("2 items", () => {
    const cache = new LruCache<WithId>(2);

    cache.add(1, one);
    cache.add(2, two);
    cache.add(3, three);

    const size = cache.size();
    const resultOne = cache.get(1);
    const resultTwo = cache.get(2);
    const resultThree = cache.get(3);

    expect(size).toBe(2);
    expect(resultOne).toBe(null);
    expect(resultTwo).toBe(two);
    expect(resultThree).toBe(three);
  });

  test("maxLength === 0", () => {
    expect(() => new LruCache<WithId>(0)).toThrowError();
  });

  test("evict oldest", () => {
    const cache = new LruCache<WithId>(3);

    cache.add(1, one);
    cache.add(2, two);
    cache.add(3, three);

    const result = cache.get(1);
    expect(result).toBe(one);

    cache.add(42, fortyTwo);

    expect(cache.get(1)).toBe(one);
    expect(cache.get(2)).toBe(null);
    expect(cache.get(3)).toBe(three);
    expect(cache.get(42)).toBe(fortyTwo);
    expect(cache.size()).toBe(3);
  });

  test("duplicate key", () => {
    const cache = new LruCache<WithId>(3);
    cache.add(1, one);
    expect(() => {
      cache.add(1, two);
    }).toThrowError();
  });

  test("non existant", () => {
    const cache = new LruCache<WithId>(2);
    cache.add(1, one);
    expect(cache.get(2)).toBe(null);
  });

  test("remove", () => {
    const cache = new LruCache<WithId>(3);
    cache.add(1, one);
    cache.remove(2);
    expect(cache.size()).toBe(1);
    expect(cache.get(1)).toBe(one);

    cache.remove(1);
    expect(cache.size()).toBe(0);
    expect(cache.get(1)).toBe(null);

    // cache is empty
    cache.add(1, one);
    cache.add(2, two);
    cache.add(3, three);

    cache.get(1);
    cache.add(42, fortyTwo);
  });

  test("promotion survives multiple evictions", () => {
    const cache = new LruCache<WithId>(3);
    cache.add(1, one);
    cache.add(2, two);
    cache.add(3, three);

    cache.get(1); // promote 1, order should be: 2, 3, 1

    cache.add(42, fortyTwo); // evict 2
    expect(cache.get(2)).toBe(null);

    cache.add(99, { id: 99 }); // evict 3
    expect(cache.get(3)).toBe(null);
    expect(cache.get(1)).toBe(one); // 1 was promoted, must survive
  });

  test("promote middle node eviction order", () => {
    const cache = new LruCache<WithId>(3);
    cache.add(1, one);
    cache.add(2, two);
    cache.add(3, three);

    cache.get(2); // promote middle node. order should be: 1, 3, 2

    cache.add(42, fortyTwo); // evict 1
    expect(cache.get(1)).toBe(null);

    cache.add(99, { id: 99 }); // should evict 3, not 2

    expect(cache.get(3)).toBe(null);
    expect(cache.get(2)).toBe(two); // 2 was promoted, must survive
  });

  test("multiple promotions eviction order", () => {
    const cache = new LruCache<WithId>(4);
    cache.add(1, one);
    cache.add(2, two);
    cache.add(3, three);
    cache.add(4, { id: 4 });
    // order: 1, 2, 3, 4

    cache.get(2); // promote 2 → order: 1, 3, 4, 2
    cache.get(1); // promote 1 → order: 3, 4, 2, 1

    cache.add(5, { id: 5 }); // evict 3
    expect(cache.get(3)).toBe(null);

    cache.add(6, { id: 6 }); // evict 4
    expect(cache.get(4)).toBe(null);
    cache.add(7, { id: 7 }); // should evict 2
    expect(cache.get(2)).toBe(null); // 2 is oldest unpromoted

    expect(cache.get(6)).not.toBe(null); // 6 was just added, must survive
  });

  test("promote last item is no-op", () => {
    const cache = new LruCache<WithId>(3);
    cache.add(1, one);
    cache.add(2, two);
    cache.add(3, three);

    cache.get(3); // already last, should be no-op
    cache.add(42, fortyTwo); // evict 1

    expect(cache.get(1)).toBe(null);
    expect(cache.get(2)).toBe(two);
    expect(cache.get(3)).toBe(three);
  });

  test("repeated gets on same key", () => {
    const cache = new LruCache<WithId>(2);
    cache.add(1, one);
    cache.add(2, two);

    cache.get(1);
    cache.get(1);
    cache.get(1); // promote same item 3x

    cache.add(3, three); // evict 2
    expect(cache.get(1)).toBe(one);
    expect(cache.get(2)).toBe(null);
  });

  test("evict then refill to capacity", () => {
    const cache = new LruCache<WithId>(2);
    cache.add(1, one);
    cache.add(2, two);
    cache.remove(1);
    cache.remove(2);

    cache.add(3, three);
    cache.add(42, fortyTwo);
    expect(cache.size()).toBe(2);

    cache.add(1, one); // evict 3
    expect(cache.get(3)).toBe(null);
    expect(cache.get(42)).toBe(fortyTwo);
  });
});
