class KonvaMediaQuery {
  constructor(id, comparisons, value, bitOperation, defaultValue) {
    this.type = 'mediaQuery';
    this.id = id; // Doesn't include defaultValue inside it
    this.cache = {};
    this.comparisons = comparisons;
    this.value = value;
    this.bitOperation = bitOperation;
    this.defaultValue = defaultValue;
  }

  setValue(val) {
    this.value = val;
  }

  setComparisons(comparisons) {
    this.comparisons = comparisons;
  }

  execute(id, currentResolution) {
    // 1. execute all comparisons
    // 2. if matches => return value otherwise false
    let matches;
    let matchesAll = true;
    let matchesOneOf = false;
    for (let i = 0; i < this.comparisons.length; i++) {
      const res = this.comparisons[i].execute(id, currentResolution);
      matchesOneOf = matchesOneOf || res;
      matchesAll = matchesAll && res;
    }

    matches = this.bitOperation === 'OR' ? matchesOneOf : matchesAll;
    return matches ? this.value : null;
  }
}

export default KonvaMediaQuery
