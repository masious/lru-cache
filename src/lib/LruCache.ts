import type { LinkedListItem } from "./LinkedList";
import LinkedList from "./LinkedList";

type CacheItem<T> = {
  index: number | string;
  data: T;
};
export default class LruCache<T> {
  private linkedList = new LinkedList<CacheItem<T>>();
  private map: Map<number | string, LinkedListItem<CacheItem<T>>> = new Map();

  constructor(private maxLength: number) {
    if (maxLength < 1) {
      throw new Error("maxLength should be bigger than 0");
    }
  }

  add(index: number | string, item: T) {
    if (this.map.has(index)) {
      throw new Error(`Item with ID "${index}" already exists.`);
    }
    if (this.map.size >= this.maxLength) {
      this.removeOldest();
    }

    const cacheItem: CacheItem<T> = {
      index,
      data: item,
    };
    const linkedListItem = this.linkedList.add(cacheItem);
    this.map.set(index, linkedListItem);
  }

  get(index: number | string): T | null {
    const result = this.map.get(index) || null;
    if (result) {
      this.linkedList.moveToEnd(result);
      return result.getData().data;
    }
    return null;
  }

  size() {
    return this.map.size;
  }

  remove(index: number | string) {
    const item = this.map.get(index);
    if (!item) return null;

    this.linkedList.remove(item);
    this.map.delete(index);
  }

  private removeOldest() {
    const first = this.linkedList.removeFirst();
    if (!first) return;

    this.map.delete(first.index);
  }
}
