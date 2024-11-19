class KonvaLayoutUnit {

  constructor(defaultValue) {
    this.cache = {};
    this.defaultValue = defaultValue || 16;
    this.customValues = {
      'default': defaultValue,
    };
  }

  setDefaultValue(defaultValue) {
    this.defaultValue = defaultValue;
    this.customValues['default'] = defaultValue;
  }

  setCustomValue(key, defaultValue) {
    this.customValues[key] = defaultValue;
  }

  getValueFor(quantity, key = 'default') {
    let defValue = this.customValues[key || 'default'];
    console.log(key, '=>', defValue);
    return quantity * defValue;
  }

  convertValueBack(quantity, key) {
    let defValue = this.customValues[key || 'default'];
    return quantity/defValue;
  }

}

export default KonvaLayoutUnit;
