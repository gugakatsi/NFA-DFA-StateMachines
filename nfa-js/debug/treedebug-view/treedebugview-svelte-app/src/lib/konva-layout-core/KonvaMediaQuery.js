class KonvaMediaQuery {
  constructor() {
    this.cache = {};
  }

  // FIXME: optimization
  // FIXME: How to handle multi comparisons '>=1280x720<=720x400' ====> #1 move applyMediaQuery to sep func && add - in middle of comprs && treat as array inside [['', '']]
  applyMediaQuery(id, prop, currentResolution) {
    if (typeof prop === 'string') return prop;

    const propCacheKey = `${id}-${currentResolution}`;
    if (this.cache[propCacheKey]) return this.cache[propCacheKey];

    // determine
    let comparisons = []; // >, <, >=, <=
    let resolutions = [];

    if (this.cache[id]) {
      comparisons = this.cache[id].comparisons;
      resolutions = this.cache[id].resolutions;
    } else {
      // < > >= <= ===
      Object.keys(prop).forEach((key, i) => {
        if (key.startsWith('>=')) {
          comparisons.push('>=');
          resolutions.push(key.substring(2, key.length));
        } else if (key.startsWith('>')) {
          comparisons.push('>');
          resolutions.push(key.substring(1, key.length));
        } else if (key.startsWith('<=')) {
          comparisons.push('<=');
          resolutions.push(key.substring(2, key.length));
        } else if (key.startsWith('<')) {
          comparisons.push('<');
          resolutions.push(key.substring(1, key.length));
        } else {
          comparisons.push('===');
          resolutions.push(key);
        }
      });
    }

    // apply media query
    let value;
    for (let i = 0; i < comparisons.length; i++) {
      let op = comparisons[i];
      let res = resolutions[i];
      if (op === '===' && res === currentResolution) {
        value = prop[res];
      } else if (op === '>=' && currentResolution >= res) {
        value = prop[op + res];
      } else if (op === '>' && currentResolution > res) {
        value = prop[op + res];
      } else if (op === '<=' && currentResolution <= res) {
        value = prop[op + res];
      } else if (op === '<' && currentResolution < res) {
        value = prop[op + res];
      } else {
        value = prop['default'];
      }
    }

    // save in cache
    this.cache[propCacheKey] = value;

    return value;
  }
}
