import { describe, expect, test } from 'vitest';

// 1. მიზნები
// 2. ხერხები

import KonvaLayout from "../../src/lib/konva-layout-core/KonvaLayout.js";
import KonvaLayoutBuilder from "../../src/lib/konva-layout-core/KonvaLayoutBuilder.js";
import { LAYOUT_PROP_TYPES } from "../../src/lib/konva-layout-core/KonvaLayoutVars.js";
import KonvaMediaQueryBuilder from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryBuilder.js";
import KonvaMediaQueryExecutor from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryExecutor.js";

// Builders
const mediaQueryExecutor = new KonvaMediaQueryExecutor();
const mediaQueryBuilder = new KonvaMediaQueryBuilder();

// MediaQuery objects
const cardProp1 = mediaQueryBuilder
  .h(768)
  .moreOrEquals()
  .and()
  .w(2000)
  .lessOrEquals()
  .and()
  .h(1000)
  .lessOrEquals()
  .val(LAYOUT_PROP_TYPES.width.FILL)

const cardProp2 = mediaQueryBuilder
  .h(768)
  .lessOrEquals()
  .val(LAYOUT_PROP_TYPES.width.MATCH_CONTENT);

const cardProp3 = mediaQueryBuilder
  .h(500)
  .lessOrEquals()
  .val(0);

const cardProp4 = mediaQueryBuilder
  .w(768)
  .lessOrEquals()
  .val(LAYOUT_PROP_TYPES.width.MATCH_CONTENT);

const cardProp5 = mediaQueryBuilder
  .h(500)
  .lessOrEquals()
  .val(0);

// MediaQueries
// Multi comparisons
const mediaQuery1 = {
  'defaultValue': 150,
  queries: [
    cardProp1,
    cardProp3
  ]
};

const mediaQuery2 = {
  'defaultValue': 500,
   queries: [
     cardProp2,
     cardProp3
   ]
};

// Single comparison
const mediaQuery3 = {
  default: 100,
  queries: [
    cardProp3
  ],
};


console.log('cardProp1 ==>', cardProp3);

// Resolution
const veryHigh = { width: 2400, height: 1200 };
const high = { width: 1900, height: 999 };
const middle = { width: 1000, height: 1000 };
const iPad = { width: 768, height: 1024 };
const fakeIpad = { width: 768, height: 768 };
const small = { width: 768, height: 400 };

// Basic single comparison testing
describe('Single comparisons work well, including caching', () => {
  test('mediaQuery3 => defaultValue', () => {
    const res = mediaQueryExecutor.execute(mediaQuery3, veryHigh);
    expect(res).toBe(mediaQuery3.defaultValue);
  });

  test('mediaQuery3 => 0', () => {
    const res = mediaQueryExecutor.execute(mediaQuery3, small);
    expect(res).toBe(0);
  });
});

// Multi comparison testing
describe('Multi comparisons work well, including caching', () => {
  test('mediaQuery1 => defaultValue', () => {
    const res = mediaQueryExecutor.execute(mediaQuery1, veryHigh);
    expect(res).toBe(mediaQuery1.defaultValue);
  });

  test('mediaQuery1 => FILL', () => {
    mediaQueryExecutor.attachDebugger();
    const res = mediaQueryExecutor.execute(mediaQuery1, high);
    expect(res).toBe(LAYOUT_PROP_TYPES.width.FILL);
  });

  test('mediaQuery2 => defaultValue', () => {
    const res = mediaQueryExecutor.execute(mediaQuery2, high);
    expect(res).toBe(mediaQuery2.defaultValue);
  });
  
  test('mediaQuery2 => MATCH_CONTENT via fake iPad', () => {
    const res = mediaQueryExecutor.execute(mediaQuery2, fakeIpad);
    expect(res).toBe(LAYOUT_PROP_TYPES.width.MATCH_CONTENT);
  });

  test('mediaQuery2 => 0 via verySmall', () => {
    const res = mediaQueryExecutor.execute(mediaQuery2, small);
    expect(res).toBe(0);
  });
});

