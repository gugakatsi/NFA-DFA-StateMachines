import KonvaMediaQuery from "./KonvaMediaQuery.js";
import KonvaMediaQueryComparison from "./KonvaMediaQueryComparison.js";

class KonvaMediaQueryBuilder {

  constructor() {
    this.id = '';
    this.currentStack = {};
    this.comparisonStack = [];
    this.bitOperation = undefined;
    this.value = undefined;
  }

  isCurrentStackEmpty() {
    return Object.keys(this.currentStack).length === 0;
  }

  isStackEmpty() {
    return Object.keys(this.currentStack).length === 0 && this.comparisonStack.length === 0;
  }

  isCurrentStackFinished() {
    return (
      this.isCurrentStackBitOperationReady()
    )
  }

  isStackFinished() {
    return (
      this.isCurrentStackBitOperationReady() &&
      this.value
    )
  }

  isCurrentStackBitOperationReady() {
    return (
      this.currentStack['dimension'] &&
      this.currentStack['dimensionKey'] &&
      this.currentStack['operator']
    )
  }

  w(w) {
    if (!this.isCurrentStackEmpty()) throw Error('Error building @mediaQuery: cant set dimensions, already set!' + JSON.stringify(this.comparisonStack));
    this.id += this.id ? `-${w}` : `${w}`;
    this.currentStack['dimension'] = w;
    this.currentStack['dimensionKey'] = 'width';
    return this;
  }

  h(h) {
    if (!this.isCurrentStackEmpty()) throw Error('Error building @mediaQuery: cant set dimensions, already set!');
    this.id += this.id ? `-${h}` : `${h}`;
    this.currentStack['dimension'] = h;
    this.currentStack['dimensionKey'] = 'height';
    return this;
  }

  and() {
    if (!this.isCurrentStackBitOperationReady()) {
      throw Error('Error building @mediaQuery:Stack is not ready for bitwise operation, not finished');
    }
    this.id += '-&';

    const comparison = new KonvaMediaQueryComparison(
      this.currentStack['operator'],
      this.currentStack['dimension'],
      this.currentStack['dimensionKey']
    );
    this.comparisonStack.push(comparison);

    this.bitOperation = 'AND';

    this.currentStack = {};

    return this;
  }

  or() {
    if (!this.isCurrentStackBitOperationReady()) {
      throw Error('Error building @mediaQuery:Stack is not ready for bitwise operation, not finished');
    }
    this.id += '-|';

    const comparison = new KonvaMediaQueryComparison(
      this.currentStack['operator'],
      this.currentStack['dimension'],
      this.currentStack['dimensionKey']
    );
    this.comparisonStack.push(comparison);

    this.bitOperation = 'OR';

    this.currentStack = {};

    return this;
  }

  more() {
    this.id += this.id ? '->' : '>';
    this.currentStack['operator'] = '>';
    return this;
  }

  moreOrEquals() {
    this.id += this.id ? '->=' : '>=';
    this.currentStack['operator'] = '>=';
    return this;
  }

  less() {
    this.id += this.id ? '-<' : '<';
    this.currentStack['operator'] = '<';
    return this;
  }

  lessOrEquals() {
    this.id += this.id ? '-<=' : '<=';
    this.currentStack['operator'] = '<=';
    return this;
  }

  eq() {
    this.id += this.id ? '-=' : '=';
    this.currentStack['operator'] = '===';
    return this;
  }

  // FIXME push last stack as well, check for other validations
  val(val) {
    if (!this.isCurrentStackFinished()) {
      throw Error('Error building @mediaQuery: cant set value for unfinished stack' + JSON.stringify(this.currentStack));
    }
    // finish id
    this.id += `-${val}`;
    // Push last stack
    this.comparisonStack.push(new KonvaMediaQueryComparison(
      this.currentStack['operator'],
      this.currentStack['dimension'],
      this.currentStack['dimensionKey']
    ));

    // Create @mediaQuery object
    this.value = val;
    const mediaQuery = new KonvaMediaQuery(this.id, this.comparisonStack, this.value, this.bitOperation);
    this.clear();
    return mediaQuery;
  }

  clear() {
    this.currentStack = {};
    this.comparisonStack = [];
    this.bitOperation = undefined;
    this.value = '';
    this.id = '';
  }

}

export default KonvaMediaQueryBuilder
