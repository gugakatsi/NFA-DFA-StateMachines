import { describe, expect, test, beforeAll } from 'vitest';

// 1. მიზნები
// 2. ხერხები

import KonvaLayout from "../../src/lib/konva-layout-core/KonvaLayout.js";
import KonvaLayoutBuilder from "../../src/lib/konva-layout-core/KonvaLayoutBuilder.js";
import { LAYOUT_PROP_TYPES } from "../../src/lib/konva-layout-core/KonvaLayoutVars.js";
import KonvaMediaQueryBuilder from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryBuilder.js";
import KonvaMediaQueryExecutor from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryExecutor.js";
import KonvaMediaQueryGroup from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryGroup.js";
import KonvaStorage from "../../src/lib/konva-layout-core/KonvaStorage.js";
import konvaMediaQueryPoolExecutor from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryPoolExecutor.js";

// Builders
const storage = new KonvaStorage();
const mediaQueryExecutor = new KonvaMediaQueryExecutor();
const mediaQueryBuilder = new KonvaMediaQueryBuilder();
const mediaQueryGroup = new KonvaMediaQueryGroup(storage)
const mediaQueryPoolExecutor = new konvaMediaQueryPoolExecutor(mediaQueryExecutor, storage)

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
const mediaQuery1 = mediaQueryGroup
  .group(cardProp1)
  .group(cardProp3)
  .addToPool();

const mediaQuery2 = mediaQueryGroup
  .group(cardProp2)
  .group(cardProp3)
  .addToPool();

// Single comparisons
storage.addToMediaQueryPool(cardProp3);

// Resolution
// Resolutions
const hdDesktop = {
  width: 1920,
  height: 1080,
  key: '1920x1080'
};
// 2k desktop
const desktop = {
  width: 2560,
  height: 1440,
  key: '2560x1440'
};
const laptop = {
  width: 1366,
  height: 768,
  key: '1366x768'
};
const iPadMini = {
  width: 768,
  height: 1024,
  key: '768x1024'
};
const verySmall = {
  width: 400,
  height: 400,
  key: '400x400',
}

// Manually execute
// mediaQueryExecutor.attachDebugger();
// const mq = mediaQueryExecutor.execute('mq', [ cardProp3 ], verySmall);
// console.log('MQ => ', mq);

// Basic single comparison testing
// FIXME add caching tests
mediaQueryPoolExecutor.executePool(laptop);
mediaQueryPoolExecutor.executePool(iPadMini);
mediaQueryPoolExecutor.executePool(hdDesktop);
mediaQueryPoolExecutor.executePool(verySmall);

describe('Single comparisons work well, including caching', () => {
  test('mediaQuery3 on laptop => null', () => {
    const res = storage.mediaQueryMap[laptop.key][cardProp3.id];
    expect(res).toBe(null);
  });

  test('mediaQuery3 => 0', () => {
    console.log('MAP', storage.mediaQueryMap);
    const res = storage.mediaQueryMap[verySmall.key][cardProp3.id];
    expect(res).toBe(0);
  });
});

// Multi comparison testing
describe('Multi comparisons work well, including caching', () => {
  test('mediaQuery1 => FILL', () => {
    const res = storage.mediaQueryMap[laptop.key][mediaQuery1.id];
    expect(res).toBe(LAYOUT_PROP_TYPES.width.FILL);
  });

  test('mediaQuery1 => null', () => {
    const res = storage.mediaQueryMap[hdDesktop.key][mediaQuery1.id];
    expect(res).toBe(null);
  });

  test('mediaQuery2 => MATCH_CONTENT via laptop', () => {
    const res = storage.mediaQueryMap[laptop.key][mediaQuery2.id];
    expect(res).toBe(LAYOUT_PROP_TYPES.width.MATCH_CONTENT);
  });

  test('mediaQuery2 => null via hdDesktop', () => {
    const res = storage.mediaQueryMap[hdDesktop.key][mediaQuery2.id];
    expect(res).toBe(null);
  });

  test('mediaQuery2 => 0 via verySmall', () => {
    const res = storage.mediaQueryMap[verySmall.key][mediaQuery2.id];
    expect(res).toBe(0);
  });
});

