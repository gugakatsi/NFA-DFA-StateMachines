// Main purpose why this exists is bcs of id generation => caching
class KonvaMediaQueryGroup {

  constructor(storage) {
    this.storage = storage;

    this.id = '';
    this.queries = [];
  }

  isGroupFinished() {
    return this.id && this.queries.length > 0;
  }

  group(mediaQuery) {
    this.id += this.id ? '-' : '';
    this.id += mediaQuery.id;
    this.queries.push(mediaQuery);

    return this;
  }

  addToPool() {
    if (!this.isGroupFinished()) {
      throw Error('Error adding mediaQueryGroup to pool: not finished group');
    }

    const mquery = {
      type: 'mediaQueryGroup',
      id: this.id,
      queries: [...this.queries],
    };
    this.storage.addToMediaQueryPool(mquery);

    this.clear();
    return mquery;
  }

  clear() {
    this.id = '';
    this.queries = [];
  }

  print() {
    console.log(`ID: ${this.id}, Queries size: ${this.queries.length}`);
  }

}

export default KonvaMediaQueryGroup;
