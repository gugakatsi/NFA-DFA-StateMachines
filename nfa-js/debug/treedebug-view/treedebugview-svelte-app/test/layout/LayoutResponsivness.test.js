import { describe, beforeAll, expect, test } from 'vitest';

// 1. მიზნები
// 2. ხერხები

import KonvaLayout from "../../src/lib/konva-layout-core/KonvaLayout.js";
import KonvaLayoutBuilder from "../../src/lib/konva-layout-core/KonvaLayoutBuilder.js";
import { LAYOUT_PROP_TYPES } from "../../src/lib/konva-layout-core/KonvaLayoutVars.js";
import KonvaMediaQueryBuilder from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryBuilder.js";
import KonvaLayoutPosition from "../../src/lib/konva-layout-core/KonvaLayoutPosition.js";
import KonvaLayoutUnit from "../../src/lib/konva-layout-core/KonvaLayoutUnit.js";
import KonvaLayoutDirs from "../../src/lib/konva-layout-core/KonvaLayoutDirs.js";
import KonvaMediaQueryGroup from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryGroup.js";
import KonvaStorage from "../../src/lib/konva-layout-core/KonvaStorage.js";
import KonvaMediaQueryPoolExecutor from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryPoolExecutor.js";
import KonvaMediaQueryExecutor from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryExecutor.js";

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

let currentRes = desktop;

// LayoutBuilder, MediaQueryBuilder, LayoutPosition, LayoutUnit
const storage = new KonvaStorage();
const layoutBuilder = new KonvaLayoutBuilder();
const mediaQueryBuilder = new KonvaMediaQueryBuilder();
const mediaQueryGroup = new KonvaMediaQueryGroup(storage);
const mediaQueryExecutor = new KonvaMediaQueryExecutor();
const mediaQueryPoolExecutor = new KonvaMediaQueryPoolExecutor(mediaQueryExecutor, storage);
const layoutDirs = new KonvaLayoutDirs();
const layoutPosition = new KonvaLayoutPosition(hdDesktop.width, hdDesktop.height, layoutDirs);
const lu = new KonvaLayoutUnit(12);

// Layouts: dashboard dummy
// #1 Tree nodes
const treeNodeWidthMediaQuery = mediaQueryBuilder
  .w(iPadMini.width)
  .val(125);
storage.addToMediaQueryPool(treeNodeWidthMediaQuery); // FIXME bind with LayoutParent?

const treeNode1Coords = layoutPosition.fromTop([
  ['RIGHT', (hdDesktop.width/2) - 150/2], // FIXME @mediaQuery
  ['DOWN', 32]
])
const treeNode1 = new KonvaLayout({
  height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
  width: storage.mediaQueryMap[currentRes.key][treeNodeWidthMediaQuery.id] || 150, // FIXME me slow
  x: treeNode1Coords.x,
  y: treeNode1Coords.y,
  children: [
    {
      x: 0,
      y: 0,
      title: 'ab.*',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: lu.convertValueBack(16),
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
        padding: lu.convertValueBack(16),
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
        padding: lu.convertValueBack(16),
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
      padding: lu.convertValueBack(16),
      // calcWidth: 150
      // calcHeight: 24 + 32 = 56
    }
  ],
}, layoutBuilder);

const treeNode2Coords = layoutPosition.fromNode([
  ['DOWN', 32], // FIXME @mediaQuery
  ['RIGHT', treeNode1.width/2 + 8]
], treeNode1);
const treeNode2 = new KonvaLayout({
  height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
  width: storage.mediaQueryMap[currentRes.key][treeNodeWidthMediaQuery.id] || 150,
  x: treeNode2Coords.x,
  y: treeNode2Coords.y,
  children: [
    {
      x: 0,
      y: 0,
      title: 'ab',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: lu.convertValueBack(16),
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
        padding: lu.convertValueBack(16),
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
        padding: lu.convertValueBack(16),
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
      padding: lu.convertValueBack(16),
      // calcWidth: 150
      // calcHeight: 24 + 32 = 56
    }
  ]
}, layoutBuilder);

const treeNode3Coords = layoutPosition.fromNode([
  ['DOWN', 32], // FIXME @mediaQuery
  ['LEFT', (treeNode1.width/2) + 8]
], treeNode1);
const treeNode3 = new KonvaLayout({
  height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
  width: storage.mediaQueryMap[currentRes.key][treeNodeWidthMediaQuery.id] || 150,
  x: treeNode3Coords.x,
  y: treeNode3Coords.y,
  children: [
    {
      x: 0,
      y: 0,
      title: '.*',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: lu.convertValueBack(16),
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
        padding: lu.convertValueBack(16),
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
      padding: lu.convertValueBack(16),
      // calcWidth: 150
      // calcHeight: 24 + 32 = 56
    }
  ]
}, layoutBuilder);

// #2 RegexInput
const regexIcoords = layoutPosition.fromBottom([
  ['UP', 64],
  ['RIGHT', (desktop.width - 176) / 2]
]); // FIXME should be calculated during runtime-ish

const regexInput = new KonvaLayout({
  id: 'generated-id',
  x: regexIcoords.x, // FIXME possibly: instead calculating during runtime => calculate after layout => set x, y => then renderer will take it
  y: regexIcoords.y,
  width: 'MATCH_CONTENT',
  height: lu.convertValueBack(35),
  children: [
    {
      x: 0,
      y: 0,
      title: 'a',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
      height: LAYOUT_PROP_TYPES.height.FILL,
      padding: lu.convertValueBack(16),
      // diff: 0,
    },
    {
      x: 0,
      y: 0,
      title: 'b',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
      height: LAYOUT_PROP_TYPES.height.FILL,
      padding: lu.convertValueBack(16),
      // diff: 0,
    },
    {
      x: 0,
      y: 0,
      title: '.',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
      height: LAYOUT_PROP_TYPES.height.FILL,
      padding: lu.convertValueBack(16),
      // diff: 0,
    },
    {
      x: 0,
      y: 0,
      title: '*',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
      height: LAYOUT_PROP_TYPES.height.FILL,
      padding: lu.convertValueBack(16),
      // diff: 0,
    }
  ],
}, layoutBuilder);

// #3 Menu
const menuCoords = layoutPosition.fromRight([
  ['LEFT', 32],
  ['DOWN', 32]
]);
const menuWidthQuery = mediaQueryBuilder
  .w(iPadMini.width)
  .lessOrEquals()
  .val(150);
storage.addToMediaQueryPool(menuWidthQuery);

const menu = new KonvaLayout({
  id: 'generated-id',
  x: menuCoords.x,
  y: menuCoords.y,
  width: storage.mediaQueryMap[currentRes.key][menuWidthQuery.id] || 200,
  height: lu.convertValueBack(35),
  children: [
    {
      x: 0,
      y: 0,
      title: 'Layout props',
      titleSize: lu.getValueFor(1),
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: lu.convertValueBack(16),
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
        padding: lu.convertValueBack(16),
        // diff: 0,
      },
      {
        x: 0,
        y: 0,
        title: '150',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.FILL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: lu.convertValueBack(16),
        // diff: 0,
      },
    ]
    [
      {
        x: 0,
        y: 0,
        title: 'height',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.FILL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: lu.convertValueBack(16),
        // diff: 0,
      },
      {
        x: 0,
        y: 0,
        title: '509',
        titleSize: lu.getValueFor(1),
        width: LAYOUT_PROP_TYPES.width.FILL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: lu.convertValueBack(16),
        // diff: 0,
      }
    ]
  ],
}, layoutBuilder);

describe('treeNodes on DESKTOP resolution', () => {
  beforeAll(() => {
    // change res
    currentRes = desktop;
    // Calc mediaQueries
    mediaQueryPoolExecutor.executePool(currentRes);

    // FIXME => move this 1 parent
    // onCreate of nodes
    treeNode1.onCreate();
    treeNode2.onCreate();
    treeNode3.onCreate();
  });

  test('treeNode width: 150', () => {
    expect(treeNode1.calculatedWidth).toBe(100);
  });

  test('treeNode height: 150', () => {

  });

  test('treeNode child[0]: 150', () => {

  });

  test('treeNode x, y: 150', () => {

  });

  test('treeNode1 width: 150', () => {

  });

  test('treeNode1 height: 150', () => {

  });

  test('treeNode1 child[0]: 150', () => {

  });

  test('treeNode1 x, y: 150', () => {

  });

  test('treeNode2 width: 150', () => {

  });

  test('treeNode2 height: 150', () => {

  });

  test('treeNode2 x, y: 150', () => {

  });
});

describe('regexInput, Menu on DESKTOP resolution', () => {
  beforeAll(() => {
    // change res
    currentRes = desktop;
    // Calc mediaQueries
    mediaQueryPoolExecutor.executePool(currentRes);

    // FIXME => move this 1 parent
    // onCreate of nodes
    menu.onCreate();
    regexInput.onCreate();
  });

  test('I think', () => {

  })
});

describe('treeNodes on IPAD-MINI resolution', () => {
  beforeAll(() => {
    // change res
    currentRes = iPadMini;
    // Calc mediaQueries
    mediaQueryPoolExecutor.executePool(currentRes);
    // FIXME => move this 1 parent
    // onCreate of nodes
    treeNode1.onCreate();
    treeNode2.onCreate();
    treeNode3.onCreate();
  });

  test('I think', () => {

  })
});

describe('regexInput, Menu on IPAD-MINI resolution', () => {
  beforeAll(() => {
    // change res
    currentRes = iPadMini;

    // Calc mediaQueries
    mediaQueryPoolExecutor.executePool(currentRes);

    // FIXME => move this 1 parent
    // onCreate of nodes
    menu.onCreate();
    regexInput.onCreate();
  });

  test('I think', () => {

  })
});
