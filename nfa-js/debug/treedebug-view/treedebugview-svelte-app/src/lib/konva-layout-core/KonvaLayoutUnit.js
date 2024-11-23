import AttachLogCat from "../logger/AttachLogCat.js";

class KonvaLayoutUnit  extends AttachLogCat {

  constructor(defaultValue) {
    super();
    this.cache = {};
    this.defaultValue = defaultValue || 16;
    this.customValues = {
      'default': defaultValue,
    };
  }

  setDefaultValue(defaultValue) {
    this.defaultValue = defaultValue;
    this.customValues['default'] = defaultValue;

    this.isAllDebugEnabled(this);
    this.isKeyInDebugEnabled('setDefaultValue', this);
  }

  setCustomValue(key, defaultValue) {
    this.customValues[key] = defaultValue;

    this.isAllDebugEnabled(this);
    this.isKeyInDebugEnabled('setCustomValue', this);
  }

  getValueFor(quantity, key = 'default') {
    let defValue = this.customValues[key || 'default'];
    return quantity * defValue;
  }

  convertValueBack(quantity, key) {
    let defValue = this.customValues[key || 'default'];
    return quantity/defValue;
  }

}

export default KonvaLayoutUnit;

