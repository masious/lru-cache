export class LinkedListItem<T> {
  constructor(
    private data: T,
    private prev: LinkedListItem<T> | null,
    private next: LinkedListItem<T> | null,
  ) {}

  getData() {
    return this.data;
  }

  getNext() {
    return this.next;
  }

  setNext(next: LinkedListItem<T> | null) {
    this.next = next;
  }

  getPrev() {
    return this.prev;
  }

  setPrev(prev: LinkedListItem<T> | null) {
    this.prev = prev;
  }
}

export default class LinkedList<T> {
  private first: LinkedListItem<T> | null = null;
  private last: LinkedListItem<T> | null = null;

  add(data: T) {
    const item = new LinkedListItem<T>(data, this.last, null);

    if (!this.first) {
      this.first = item;
    } else {
      this.last?.setNext(item);
    }

    this.last = item;
    return item;
  }

  moveToEnd(item: LinkedListItem<T>) {
    if (!this.last) return;
    if (this.last === item) return;

    this.remove(item);

    item.setPrev(this.last);
    item.setNext(null);

    this.last.setNext(item);
    this.last = item;

    this.last = item;
  }

  remove(item: LinkedListItem<T>) {
    const prev = item.getPrev();
    const next = item.getNext();

    if (item === this.first) {
      this.first = next;
    }

    if (item === this.last) {
      this.last = prev;
    }

    if (prev) {
      prev.setNext(next);
    }

    if (next) {
      next.setPrev(prev);
    }
  }

  removeFirst() {
    const first = this.first;
    if (!first) return null;

    this.remove(first);

    first.setPrev(null);
    first.setNext(null);
    return first.getData();
  }
}
