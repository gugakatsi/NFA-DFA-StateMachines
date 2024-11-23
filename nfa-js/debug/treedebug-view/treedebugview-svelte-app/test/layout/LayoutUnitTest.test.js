import { describe, expect, test } from 'vitest';

// 1. მიზნები
// 2. ხერხები

import KonvaLayout from "../../src/lib/konva-layout-core/KonvaLayout.js";
import KonvaLayoutBuilder from "../../src/lib/konva-layout-core/KonvaLayoutBuilder.js";
import KonvaLayoutUnit from "../../src/lib/konva-layout-core/KonvaLayoutUnit.js";
import { LAYOUT_PROP_TYPES } from "../../src/lib/konva-layout-core/KonvaLayoutVars.js";

// DEBUG TOOLS
import logcatWrapper from "../../src/lib/logger/LogcatWrapper.js";
import logcat from "../../src/lib/logger/Logcat.js";

const layoutUnit = new KonvaLayoutUnit(16);
layoutUnit.setLogcat({
  'all': (context) => {
    if (Object.keys(context.customValues).length > 1) {
      console.log('ALL THE STRANGERS CAME TODAY');
    }
  }
})
logcatWrapper(layoutUnit);

describe('LayoutUnit: performs basic calculations correctly', () => {
  test('Default: 1ku = 16', () => {
    expect(layoutUnit.getValueFor(1)).toBe(16);
  });

  test('Default: 1.5ku = 16', () => {
    expect(layoutUnit.getValueFor(1.5)).toBe(24);
  });

  test('Default: 2.33 = 16', () => {
    expect(layoutUnit.getValueFor(2.33)).toBe(37.28);
  });

  // Custom values
  const menusKey = 'Menus';
  layoutUnit.setCustomValue(menusKey, 24);

  test('Menus: 1ku = 16', () => {
    expect(layoutUnit.getValueFor(1, menusKey)).toBe(24);
  });

  test('Menus: 1.5ku = 16', () => {
    expect(layoutUnit.getValueFor(1.5, menusKey)).toBe(36);
  });

  test('Menus: 2.33 = 16', () => {
    logcat.printCategoryLogs(['Context']);
    expect(layoutUnit.getValueFor(2.33, menusKey)).toBe(55.92);
  })
;})
