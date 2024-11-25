import { describe, expect, test, beforeAll, afterAll } from 'vitest';

import Konva from 'konva';

import KonvaLayoutRoot from "../../src/lib/konva-layout-core/KonvaLayoutRoot.js";
import KonvaRenderer from "../../src/lib/konva-layout-core/Renderer/KonvaRenderer.js";
import KonvaLayoutBuilder from "../../src/lib/konva-layout-core/KonvaLayoutBuilder.js";
import KonvaLayout from "../../src/lib/konva-layout-core/KonvaLayout.js";

import logcatWrapper from "../../src/lib/logger/LogcatWrapper.js";
import logcat from "../../src/lib/logger/Logcat.js";
import {LAYOUT_PROP_TYPES} from "../../src/lib/konva-layout-core/KonvaLayoutVars.js";
import KonvaStorage from "../../src/lib/konva-layout-core/KonvaStorage.js";
import KonvaMediaQueryBuilder from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryBuilder.js";
import KonvaMediaQueryGroup from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryGroup.js";
import KonvaMediaQueryExecutor from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryExecutor.js";
import KonvaMediaQueryPoolExecutor from "../../src/lib/konva-layout-core/MediaQuery/KonvaMediaQueryPoolExecutor.js";
import KonvaLayoutDirs from "../../src/lib/konva-layout-core/LayoutPosition/KonvaLayoutDirs.js";
import KonvaLayoutPosition from "../../src/lib/konva-layout-core/LayoutPosition/KonvaLayoutPosition.js";
import KonvaLayoutPositionPoolExecutor
  from "../../src/lib/konva-layout-core/LayoutPosition/KonvaLayoutPositionPoolExecutor.js";
import KonvaLayoutUnit from "../../src/lib/konva-layout-core/KonvaLayoutUnit.js";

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

const renderer = new KonvaRenderer(Konva);
const layoutRoot = new KonvaLayoutRoot({ screenRes: currentRes }, renderer);

// Tools from layoutRoot
const storage = layoutRoot.storage;
const layoutBuilder = layoutRoot.layoutBuilder;
const mediaQueryBuilder = layoutRoot.mediaQueryBuilder;
const mediaQueryGroup = layoutRoot.mediaQueryGroup;
const mediaQueryExecutor = layoutRoot.mediaQueryExecutor;
const mediaQueryPoolExecutor = layoutRoot.mediaQueryPoolExecutor;
const layoutDirs = layoutRoot.layoutDirs;
const layoutPosition = layoutRoot.layoutPosition;
const layoutPositionPoolExecutor = layoutRoot.layoutPositionPoolExecutor;
const lu = layoutRoot.lu;

// LAYOUT FOR TESTING TREE_NODES + REGEX_INPUT + MENU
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
  id: 'treeNode1Lroot',
  type: 'rect',
  height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
  width: () => {
    return storage.mediaQueryMap[currentRes.key][treeNodeWidthMediaQuery.id] ||
      lu.getValueFor(lu.convertValueBack(150)); // FIXME me slow
  },
  x: () => storage.layoutPositionMap[currentRes.key]['treeNode1'].x,
  y: () => storage.layoutPositionMap[currentRes.key]['treeNode1'].y,
  children: [
    {
      type: 'text',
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
        type: 'text',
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
        type: 'text',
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
      type: 'text',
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
  id: 'treeNode2Lroot',
  type: 'rect',
  height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
  width: () => storage.mediaQueryMap[currentRes.key][treeNodeWidthMediaQuery.id] || lu.getValueFor(lu.convertValueBack(150)),
  x: () => storage.layoutPositionMap[currentRes.key]['treeNode2'].x,
  y: () => storage.layoutPositionMap[currentRes.key]['treeNode2'].y,
  children: [
    {
      type: 'text',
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
        type: 'text',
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
        type: 'text',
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
      type: 'text',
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
  id: 'treeNode3Lroot',
  type: 'rect',
  height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
  width: () => storage.mediaQueryMap[currentRes.key][treeNodeWidthMediaQuery.id] || lu.getValueFor(lu.convertValueBack(150)),
  x: () => storage.layoutPositionMap[currentRes.key]['treeNode3'].x,
  y: () => storage.layoutPositionMap[currentRes.key]['treeNode3'].y,
  children: [
    {
      type: 'text',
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
        type: 'text',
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
      type: 'text',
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
  id: 'regexInputLroot',
  type: 'rect',
  x: () => storage.layoutPositionMap[currentRes.key]['regexInput'].x,
  y: () => storage.layoutPositionMap[currentRes.key]['regexInput'].y,
  width: 'MATCH_CONTENT',
  height: () => lu.getValueFor(lu.convertValueBack(35)),
  children: [
    [
      {
        type: 'text',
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
        type: 'text',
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
        type: 'text',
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
        type: 'text',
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
  id: 'menuLroot',
  type: 'rect',
  x: () => storage.layoutPositionMap[currentRes.key]['menu'].x,
  y: () => storage.layoutPositionMap[currentRes.key]['menu'].y,
  width: () => storage.mediaQueryMap[currentRes.key][menuWidthQuery.id] || lu.getValueFor(lu.convertValueBack(200)),
  height: () => lu.getValueFor(lu.convertValueBack(35)),
  children: [
    {
      type: 'text',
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
        type: 'text',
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
        type: 'text',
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
        type: 'text',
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
        type: 'text',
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

describe('LayoutRoot: initial setup works as expected', () => {
  beforeAll(() => {
    layoutRoot.addToLayout(treeNode1);
    layoutRoot.addToLayout(regexInput);
  });

  test('Pools: []', () => {
    expect(layoutRoot.rawLayout.length).toBe(2);
    expect(layoutRoot.renderedLayout).toStrictEqual([]);
    expect(layoutRoot.renderingBatch).toStrictEqual([]);
  })

});

describe('LayoutRoot: onCreate and @layoutCalculations', () => {
  beforeAll(() => {
    layoutRoot.onCreate();
  });

  test('renderedLayout: 2, layoutMap: treeNode1Lroot, regexInputLroot', () => {
    expect(layoutRoot.renderedLayout.length).toBe(2);
    expect(storage.getFromIdMap('treeNode1Lroot')).toBeDefined();
    expect(storage.getFromIdMap('regexInputLroot')).toBeDefined();
  });

  test('renderedLayout all have nodeRefs', () => {
    expect(storage.getFromIdMap('treeNode1Lroot').nodeRef).toBeDefined();
    expect(storage.getFromIdMap('regexInputLroot').nodeRef).toBeDefined();
  });

  test('treeNode1 has correct number of props', () => {
    const treeNode = storage.getFromIdMap('treeNode1Lroot');
    expect(treeNode.nodeRef).toBeDefined();
    expect(treeNode.nodeRef.children.length).toBe(5);
    expect(treeNode.transformedForRenderer).toBeDefined();
  });

  test('treeNode1 has correct position and dimensions', () => {
    const treeNode = storage.getFromIdMap('treeNode1Lroot');
    expect(treeNode.nodeRef).toBeDefined();
    expect(treeNode.nodeRef.children.length).toBe(5);
    expect(treeNode.transformedForRenderer).toBeDefined();
  });

  test('regexInput has correct numbers of props', () => {
    const regexInput = storage.getFromIdMap('regexInputLroot');
  });

  test('regexInput has correct position and dimensions', () => {
    const regexInput = storage.getFromIdMap('regexInputLroot');
  });
  
  test('renderer pool is empty', () => {
    expect(layoutRoot.renderer.currentPool.length).toBe(0);
  });

});

describe('LayoutRoot: onUpdate and @layoutCalculations', () => {
  beforeAll(() => {
    currentRes = iPadMini;
    layoutRoot.setMeta({ screenRes: currentRes });

    layoutRoot.addToLayout(treeNode2);
    layoutRoot.addToLayout(menu);

    layoutRoot.onUpdate();
  });

  test('renderedLayout: 4, layoutMap: treeNodes, regexInputLroot, menuLroot', () => {
    expect(layoutRoot.renderedLayout.length).toBe(4);
    expect(storage.getFromIdMap('treeNode1Lroot')).toBeDefined();
    expect(storage.getFromIdMap('regexInputLroot')).toBeDefined();
    expect(storage.getFromIdMap('treeNode2Lroot')).toBeDefined();
    expect(storage.getFromIdMap('menuLroot')).toBeDefined();
  });

});

describe('LayoutRoot: sync with storage and callback bindings', () => {

  test('1', () => {});

});

