class KonvaMediaQueryComparison {
  comparisonMap = {
    '===': this.equals,
    '>=': this.moreOrEquals,
    '>': this.more,
    '<=': this.lessOrEquals,
    '<': this.less,
  };

  constructor(operator, dimension, dimensionKey) {
    this.operator = operator;
    this.dimension = dimension;
    this.dimensionKey = dimensionKey;

    this.equals = this.equals.bind(this);
    this.moreOrEquals = this.moreOrEquals.bind(this);
    this.more = this.more.bind(this);
    this.lessOrEquals = this.lessOrEquals.bind(this);
    this.less = this.less.bind(this);

    this.comparisonMap = {
      '===': this.equals,
      '>=': this.moreOrEquals,
      '>': this.more,
      '<=': this.lessOrEquals,
      '<': this.less,
    };
  }

  execute(id, currentResolution) {
    return this.comparisonMap[this.operator](currentResolution);
  }

  // ===
  equals(screenRes) {
    return screenRes[this.dimensionKey] === this.dimension;
  }

  // <=
  lessOrEquals(screenRes) {
    return screenRes[this.dimensionKey] <= this.dimension;
  }

  // <
  less(screenRes) {
    return screenRes[this.dimensionKey] < this.dimension;
  }

  // >=
  moreOrEquals(screenRes) {
    return screenRes[this.dimensionKey] >= this.dimension;
  }

  // >
  more(screenRes) {
    return screenRes[this.dimensionKey] > this.dimension;
  }

}

export default KonvaMediaQueryComparison
