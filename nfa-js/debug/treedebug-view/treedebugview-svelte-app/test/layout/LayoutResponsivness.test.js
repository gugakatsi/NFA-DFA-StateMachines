import { describe, beforeAll, expect, test } from 'vitest';

// 1. მიზნები
// 2. ხერხები

import KonvaLayout from "../../src/lib/konva-layout-core/KonvaLayout.js";
import KonvaLayoutBuilder from "../../src/lib/konva-layout-core/KonvaLayoutBuilder.js";
import { LAYOUT_PROP_TYPES } from "../../src/lib/konva-layout-core/KonvaLayoutVars.js";
import KonvaMediaQueryBuilder from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryBuilder.js";
import KonvaLayoutPosition from "../../src/lib/konva-layout-core/LayoutPosition/KonvaLayoutPosition.js";
import KonvaLayoutUnit from "../../src/lib/konva-layout-core/KonvaLayoutUnit.js";
import KonvaLayoutDirs from "../../src/lib/konva-layout-core/LayoutPosition/KonvaLayoutDirs.js";
import KonvaMediaQueryGroup from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryGroup.js";
import KonvaStorage from "../../src/lib/konva-layout-core/KonvaStorage.js";
import KonvaMediaQueryPoolExecutor from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryPoolExecutor.js";
import KonvaMediaQueryExecutor from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryExecutor.js";
import KonvaLayoutPositionPoolExecutor from "../../src/lib/konva-layout-core/LayoutPosition/KonvaLayoutPositionPoolExecutor.js";

// Resolutions
const hdDesktop = {
  width: 1920,
  height: 1080,
  key: '1920x1080'
};
// 2k desktop2k
const desktop2k = {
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

let currentRes = hdDesktop;

// LayoutBuilder, MediaQueryBuilder, LayoutPosition, LayoutUnit
const storage = new KonvaStorage();
const layoutBuilder = new KonvaLayoutBuilder();
const mediaQueryBuilder = new KonvaMediaQueryBuilder();
const mediaQueryGroup = new KonvaMediaQueryGroup(storage);
const mediaQueryExecutor = new KonvaMediaQueryExecutor();
const mediaQueryPoolExecutor = new KonvaMediaQueryPoolExecutor(mediaQueryExecutor, storage);
const layoutDirs = new KonvaLayoutDirs();
const layoutPosition = new KonvaLayoutPosition(hdDesktop.width, hdDesktop.height, layoutDirs, storage);
const layoutPositionPoolExecutor = new KonvaLayoutPositionPoolExecutor(storage, layoutPosition);
const lu = new KonvaLayoutUnit(12);

// Layouts: dashboard dummy
// Define and execute @mediaQueries
const treeNodeWidthMediaQuery = mediaQueryBuilder
  .w(iPadMini.width)
  .lessOrEquals()
  .val(125);
const menuWidthQuery = mediaQueryBuilder
  .w(iPadMini.width)
  .lessOrEquals()
  .val(150);

storage.addToMediaQueryPool(treeNodeWidthMediaQuery);
storage.addToMediaQueryPool(menuWidthQuery);
// Execute Pool
mediaQueryPoolExecutor.executePool(currentRes);
// Define positions
const treeNode1Coords = layoutPosition.fromTop(() => [
  ['RIGHT', (currentRes.width/2) - (storage.mediaQueryMap[currentRes.key][treeNodeWidthMediaQuery.id] || 150)/2], // FIXME @mediaQuery
  ['DOWN', 32]
])
  .setId('treeNode1')
  .addToPool();
const menuCoords = layoutPosition.fromRight(() => [
  ['LEFT', 32],
  ['DOWN', 32]
])
  .setId('menu')
  .addToPool();
const regexIcoords = layoutPosition.fromBottom(() => [
  ['UP', 64],
  ['RIGHT', (currentRes.width - 176) / 2]
])
  .setId('regexInput')
  .addToPool(); // FIXME should be calculated during runtime-ish

// #1 Tree nodes
const treeNode1 = new KonvaLayout({
  height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
  width: () => {
    return storage.mediaQueryMap[currentRes.key][treeNodeWidthMediaQuery.id] ||
              lu.getValueFor(lu.convertValueBack(150)); // FIXME me slow
  },
  x: () => storage.layoutPositionMap[currentRes.key]['treeNode1'].x,
  y: () => storage.layoutPositionMap[currentRes.key]['treeNode1'].y,
  children: [
    {
      x: 0,
      y: 0,
      title: 'ab.*',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: () => lu.getValueFor(lu.convertValueBack(16)),
      // diff: 0,
      // calcWidth: 150
      // calcHeight: 12 + 32 = 44
    },
    [
      {
        x: 0,
        y: 0,
        title: 'ab',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.PROPORTIONAL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // calcWidth: 150
        // calcHeight: 12 + 32 = 44
      },
      {
        x: 0,
        y: 0,
        title: '.*',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.FILL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // calcWidth: 150
        // calcHeight: 12 + 32 = 44
      },
    ],
    {
      x: 0,
      y: 0,
      title: 'abao => ``',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: () => lu.getValueFor(lu.convertValueBack(16)),
      // calcWidth: 150
      // calcHeight: 24 + 32 = 56
    }
  ],
}, layoutBuilder);

const treeNode2Coords = layoutPosition.fromNode(() => ({
  dirs: [
    ['DOWN', 32], // FIXME @mediaQuery
    ['RIGHT', treeNode1.calculatedWidth/2 + 8]
  ],
  node: treeNode1
}))
  .setId('treeNode2')
  .addToPool();

const treeNode2 = new KonvaLayout({
  height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
  width: () => storage.mediaQueryMap[currentRes.key][treeNodeWidthMediaQuery.id] || lu.getValueFor(lu.convertValueBack(150)),
  x: () => storage.layoutPositionMap[currentRes.key]['treeNode2'].x,
  y: () => storage.layoutPositionMap[currentRes.key]['treeNode2'].y,
  children: [
    {
      x: 0,
      y: 0,
      title: 'ab',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: () => lu.getValueFor(lu.convertValueBack(16)),
      // diff: 0,
      // calcWidth: 150
      // calcHeight: 12 + 32 = 44
    },
    [
      {
        x: 0,
        y: 0,
        title: 'a',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.PROPORTIONAL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // calcWidth: 150
        // calcHeight: 12 + 32 = 44
      },
      {
        x: 0,
        y: 0,
        title: 'b',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.FILL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // calcWidth: 150
        // calcHeight: 12 + 32 = 44
      },
    ],
    {
      x: 0,
      y: 0,
      title: 'abao => ao, abao => o, abao => ``',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: () => lu.getValueFor(lu.convertValueBack(16)),
      // calcWidth: 150
      // calcHeight: 24 + 32 = 56
    }
  ]
}, layoutBuilder);

const treeNode3Coords = layoutPosition.fromNode(() => ({
  dirs: [
    ['DOWN', 32], // FIXME @mediaQuery
    ['LEFT', (treeNode1.calculatedWidth/2) + 8]
  ],
  node: treeNode1
}))
  .setId('treeNode3')
  .addToPool();

const treeNode3 = new KonvaLayout({
  height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
  width: () => storage.mediaQueryMap[currentRes.key][treeNodeWidthMediaQuery.id] || lu.getValueFor(lu.convertValueBack(150)),
  x: () => storage.layoutPositionMap[currentRes.key]['treeNode3'].x,
  y: () => storage.layoutPositionMap[currentRes.key]['treeNode3'].y,
  children: [
    {
      x: 0,
      y: 0,
      title: '.*',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: () => lu.getValueFor(lu.convertValueBack(16)),
      // diff: 0,
      // calcWidth: 150
      // calcHeight: 12 + 32 = 44
    },
    [
      {
        x: 0,
        y: 0,
        title: '.*',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.FILL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // calcWidth: 150
        // calcHeight: 12 + 32 = 44
      },
    ],
    {
      x: 0,
      y: 0,
      title: 'abao => ao, abao => o, abao => ``',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: () => lu.getValueFor(lu.convertValueBack(16)),
      // calcWidth: 150
      // calcHeight: 24 + 32 = 56
    }
  ]
}, layoutBuilder);

// #2 RegexInput
const regexInput = new KonvaLayout({
  id: 'generated-id',
  x: () => storage.layoutPositionMap[currentRes.key]['regexInput'].x,
  y: () => storage.layoutPositionMap[currentRes.key]['regexInput'].y,
  width: 'MATCH_CONTENT',
  height: () => lu.getValueFor(lu.convertValueBack(35)),
  children: [
    [
      {
        x: 0,
        y: 0,
        title: 'a',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
        height: LAYOUT_PROP_TYPES.height.FILL,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // diff: 0,
      },
      {
        x: 0,
        y: 0,
        title: 'b',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
        height: LAYOUT_PROP_TYPES.height.FILL,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // diff: 0,
      },
      {
        x: 0,
        y: 0,
        title: '.',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
        height: LAYOUT_PROP_TYPES.height.FILL,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // diff: 0,
      },
      {
        x: 0,
        y: 0,
        title: '*',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
        height: LAYOUT_PROP_TYPES.height.FILL,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // diff: 0,
      }
    ],
  ],
}, layoutBuilder);

// #3 Menu
const menu = new KonvaLayout({
  id: 'generated-id',
  x: () => storage.layoutPositionMap[currentRes.key]['menu'].x,
  y: () => storage.layoutPositionMap[currentRes.key]['menu'].y,
  width: () => storage.mediaQueryMap[currentRes.key][menuWidthQuery.id] || lu.getValueFor(lu.convertValueBack(200)),
  height: () => lu.getValueFor(lu.convertValueBack(35)),
  children: [
    {
      x: 0,
      y: 0,
      title: 'Layout props',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: () => lu.getValueFor(lu.convertValueBack(16)),
      children: [],
      // diff: 0,
    },
    [
      {
        x: 0,
        y: 0,
        title: 'width',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.FILL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // diff: 0,
      },
      {
        x: 0,
        y: 0,
        title: '150',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.FILL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // diff: 0,
      },
    ],
    [
      {
        x: 0,
        y: 0,
        title: 'height',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.FILL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // diff: 0,
      },
      {
        x: 0,
        y: 0,
        title: '509',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.FILL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: () => lu.getValueFor(lu.convertValueBack(16)),
        // diff: 0,
      }
    ]
  ],
}, layoutBuilder);

describe('treeNodes on DESKTOP resolution', () => {
  beforeAll(() => {
    // change res
    currentRes = hdDesktop;
    // Calc mediaQueries
    mediaQueryPoolExecutor.executePool(currentRes);
    layoutPositionPoolExecutor.executePool(currentRes);

    // FIXME => move this 1 parent
    // onCreate of nodes
    treeNode1.onCreate();
    layoutPositionPoolExecutor.executePool(currentRes); // FIXME: Cause we have no cache anymore and treeNode2,3 is based on treeNode1 x, y
    treeNode2.onCreate();
    treeNode3.onCreate();
  });

  test('treeNode1 width: 150', () => {
    expect(treeNode1.calculatedWidth).toBe(150);
  });

  test('treeNode1 height: defined', () => {
    expect(treeNode1.calculatedHeight).toBeDefined();
  });

  test('treeNode1 builtChildren[0]: 150', () => {
    expect(treeNode1.builtChildren[0]).toBeDefined();
  });

  test('treeNode1 x, y: 885, 32', () => {
    const xy = { x: treeNode1.x, y: treeNode1.y };
    expect(xy).toStrictEqual({ x: 885, y: 32 })
  });

  test('treeNode2 width: 150', () => {
    expect(treeNode2.calculatedWidth).toBe(150);
  });

  test('treeNode2 height: defined', () => {
    expect(treeNode2.calculatedHeight).toBeDefined();
  });

  test('treeNode2 child[0]: 150', () => {
    expect(treeNode2.builtChildren[0]).toBeDefined();
  });

  test('treeNode2 x, y: 150', () => {
    const xy = { x: treeNode2.x, y: treeNode2.y };
    expect(xy).toStrictEqual({ x: 968, y: 64 })
  });

  test('treeNode3 width: 150', () => {
    expect(treeNode3.calculatedWidth).toBe(150);
  });

  test('treeNode3 height: defined', () => {
    expect(treeNode3.calculatedHeight).toBeDefined();
  });

  test('treeNode3 x, y: 150', () => {
    const xy = { x: treeNode3.x, y: treeNode3.y };
    expect(xy).toStrictEqual({ x: 802, y: 64 })
  });
});

describe('regexInput, Menu on DESKTOP resolution', () => {
  beforeAll(() => {
    // change res
    currentRes = hdDesktop;
    // Calc mediaQueries
    mediaQueryPoolExecutor.executePool(currentRes);
    layoutPositionPoolExecutor.executePool(currentRes);

    // FIXME => move this 1 parent
    // onCreate of nodes
    menu.onCreate();
    regexInput.onCreate();
  });

  test('regexInput width: 176', () => {
    expect(regexInput.calculatedWidth).toBe(176);
  });

  test('regexInput height: defined', () => {
    expect(regexInput.calculatedHeight).toBeDefined();
  });

  test('regexInput builtChildren[0][0]: 176/4', () => {
    console.log('BuiltChildren', regexInput.builtChildren);
    expect(regexInput.builtChildren[0][0].calculatedWidth).toBe(176/4);
  });

  test('regexInput x, y: 872, 1016', () => {
    console.log('currRes', currentRes);
    const xy = { x: regexInput.x, y: regexInput.y };
    expect(xy).toStrictEqual({ x: 872, y: 1016 }) // FIXME
  });

  test('menu width: 200', () => {
    expect(menu.calculatedWidth).toBe(200);
  });

  test('menu height: 35', () => {
    expect(menu.calculatedHeight).toBeDefined();
  });

  test('menu builtChildren[0][0] height: 200', () => {
    expect(menu.builtChildren[0][0].calculatedWidth).toBe(200);
  });

  test('menu x, y: x, y', () => {
    const xy = { x: menu.x, y: menu.y };
    expect(xy).toStrictEqual({ x: 1888, y: 32 })
  });
});

describe('treeNodes on IPAD-MINI resolution', () => {
  beforeAll(() => {
    // change res
    currentRes = iPadMini;
    // Calc mediaQueries
    mediaQueryPoolExecutor.executePool(currentRes);
    layoutPositionPoolExecutor.executePool(currentRes);
    // FIXME => move this 1 parent
    // onCreate of nodes
    treeNode1.onCreate();
    layoutPositionPoolExecutor.executePool(currentRes); // FIXME: Cause we have no cache anymore and treeNode2,3 is based on treeNode1 x, y
    treeNode2.onCreate();
    treeNode3.onCreate();
  });

  test('treeNode1 width: 125', () => {
    console.log('Map', storage.mediaQueryMap);
    expect(treeNode1.calculatedWidth).toBe(125);
  });

  test('treeNode1 height: defined', () => {
    expect(treeNode1.calculatedHeight).toBeDefined();
  });

  test('treeNode1 builtChildren[0]: 150', () => {
    expect(treeNode1.builtChildren[0]).toBeDefined();
  });

  test('treeNode1 x, y: 321.5, 32', () => {
    const xy = { x: treeNode1.x, y: treeNode1.y };
    expect(xy).toStrictEqual({ x: 321.5, y: 32 })
  });

  test('treeNode2 width: 125', () => {
    expect(treeNode2.calculatedWidth).toBe(125);
  });

  test('treeNode2 height: defined', () => {
    expect(treeNode2.calculatedHeight).toBeDefined();
  });

  test('treeNode2 child[0]: defined', () => {
    expect(treeNode2.builtChildren[0]).toBeDefined();
  });

  test('treeNode2 x, y: 392, 64', () => {
    const xy = { x: treeNode2.x, y: treeNode2.y };
    expect(xy).toStrictEqual({ x: 392, y: 64 })
  });

  test('treeNode3 width: 125', () => {
    expect(treeNode3.calculatedWidth).toBe(125);
  });

  test('treeNode3 height: defined', () => {
    expect(treeNode3.calculatedHeight).toBeDefined();
  });

  test('treeNode3 x, y: 251, 64', () => {
    const xy = { x: treeNode3.x, y: treeNode3.y };
    expect(xy).toStrictEqual({ x: 251, y: 64 })
  });
});

describe('regexInput, Menu on IPAD-MINI resolution', () => {
  beforeAll(() => {
    // change res
    currentRes = iPadMini;

    // Calc mediaQueries
    mediaQueryPoolExecutor.executePool(currentRes);
    layoutPositionPoolExecutor.executePool(currentRes);

    console.log('POOl222', storage.layoutPositionMap);

    // FIXME => move this 1 parent
    // onCreate of nodes
    menu.onCreate();
    regexInput.onCreate();
  });

  test('regexInput width: 176', () => {
    expect(regexInput.calculatedWidth).toBe(176);
  });

  test('regexInput height: defined', () => {
    expect(regexInput.calculatedHeight).toBeDefined();
  });

  test('regexInput builtChildren[0]: 150', () => {
    expect(regexInput.builtChildren[0]).toBeDefined();
  });

  test('regexInput x, y: 424, 960', () => {
    const xy = { x: regexInput.x, y: regexInput.y };
    expect(xy).toStrictEqual({ x: 296, y: 960 })
  });

  test('menu width: 150', () => {
    expect(menu.calculatedWidth).toBe(150);
  });

  test('menu height: defined', () => {
    expect(menu.calculatedHeight).toBeDefined();
  });

  test('menu builtChildren[0][0]: 150', () => {
    expect(menu.builtChildren[0]).toBeDefined();
  });

  test('menu x, y: 736, 32', () => {
    const xy = { x: menu.x, y: menu.y };
    expect(xy).toStrictEqual({ x: 736, y: 32 })
  });
});

describe('Recalculates correctly after default changing LU', () => {
  beforeAll(() => {
    lu.setDefaultValue(10);

    // change res
    currentRes = hdDesktop;

    // Calc mediaQueries
    mediaQueryPoolExecutor.executePool(currentRes);
    layoutPositionPoolExecutor.executePool(currentRes);

    // onCreate of nodes
    treeNode1.onCreate();
    menu.onCreate();
    regexInput.onCreate();

    console.log('DEFAULT LU', lu.defaultValue);
  });

  test('TreeNode width: 150', () => {
    expect(treeNode1.calculatedWidth).toBe(150);
  });

  test('TreeNode 1st child padding 16', () => {
    expect(treeNode1.builtChildren[0][0].calculatedPadding).toBe(16);
  });

  test('regexInput width: 176', () => {
    expect(regexInput.calculatedWidth).toBe(176);
  });

  test('regexInput height: 35', () => {
    expect(regexInput.calculatedHeight).toBe(35);
  });

  test('menu width: 150', () => {
    expect(menu.calculatedWidth).toBe(200);
  });

  test('menu height: 150', () => {
    expect(menu.calculatedHeight).toBeDefined();
  });
})
