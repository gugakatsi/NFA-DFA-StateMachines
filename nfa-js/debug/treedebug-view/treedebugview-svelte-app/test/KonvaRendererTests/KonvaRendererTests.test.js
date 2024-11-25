import { describe, expect, test, beforeAll, afterAll } from 'vitest';

import Konva from 'konva';

import KonvaLayoutRoot from "../../src/lib/konva-layout-core/KonvaLayoutRoot.js";
import KonvaRenderer from "../../src/lib/konva-layout-core/Renderer/KonvaRenderer.js";
import KonvaLayoutBuilder from "../../src/lib/konva-layout-core/KonvaLayoutBuilder.js";
import KonvaLayout from "../../src/lib/konva-layout-core/KonvaLayout.js";

import logcatWrapper from "../../src/lib/logger/LogcatWrapper.js";
import logcat from "../../src/lib/logger/Logcat.js";
import {LAYOUT_PROP_TYPES} from "../../src/lib/konva-layout-core/KonvaLayoutVars.js";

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

const dummyCanvasRenderer = {};
const layoutBuilder = new KonvaLayoutBuilder();
const renderer = new KonvaRenderer(Konva);
// logcatWrapper(renderer);

// Plain mix of objects
const simpleRect1 = new KonvaLayout({
  id: 'simpleRect1',
  type: 'rect',
  x: 0,
  y: 0,
  width: 150,
  height: 250,
}, layoutBuilder);

const simpleText1 = new KonvaLayout({
  id: 'simpleText1',
  type: 'rect',
  x: 0,
  y: 0,
  width: 150,
  height: 250,
  children: [
    {
      type: 'text',
      x: 0,
      y: 0,
      width: 'FILL',
      height: 'FILL',
      title: 'Simple text 1',
      titleSize: 16,
    }
  ]
}, layoutBuilder);

const simpleLine1 = new KonvaLayout({
    id: 'simpleLine1',
    type: 'line',
    width: 10,
    attrs: {
      points: [ 5, 70, 140, 23, 250, 60, 300, 20 ],
      stroke: '#000',
      strokeWidth: 10,
      lineCap: 'round',
      lineJoin: 'round'
    }
}, layoutBuilder);

const simpleRect2 = new KonvaLayout({
    id: 'simpleRect2',
    type: 'rect',
    x: 100,
    y: 200,
    width: 150,
    height: 150,
}, layoutBuilder);

simpleRect1.onCreate();
simpleText1.onCreate();
simpleLine1.onCreate();
simpleRect2.onCreate();

const plainMixBatch = [
  simpleRect1,
  simpleText1,
  simpleLine1,
  simpleRect2
];
let plainMixRendered = [];

describe('RENDERER: Plain mix of objects 0-1 nesting', () => {
  beforeAll(() => {
    renderer.setMeta({ numOfRenderings: 0 });
    renderer.setPool(plainMixBatch);
    plainMixRendered = renderer.renderPool();
  });

  test('plain mix: returns rendered pool', () => {
    expect(plainMixRendered.length).toBe(4);
  });

  test('plain mix: 1st correct rect with layout props', () => {
    expect(plainMixRendered[0].nodeRef).toBeDefined();
    expect(plainMixRendered[0].nodeRef.getWidth()).toBe(150);
    expect(plainMixRendered[0].nodeRef.getHeight()).toBe(250);
    expect(plainMixRendered[0].nodeRef.x()).toBe(0);
    expect(plainMixRendered[0].nodeRef.y()).toBe(0);
  });

  test('plain mix: 2nd correct text with layout props', () => {
    console.log(plainMixRendered[1].nodeRef);
    expect(plainMixRendered[1].nodeRef).toBeDefined();
    expect(plainMixRendered[1].nodeRef.children[1].text()).toBe('Simple text 1');
    expect(plainMixRendered[1].nodeRef.children[1].fontSize()).toBe(16);
    expect(plainMixRendered[1].nodeRef.getWidth()).toBe(150);
    expect(plainMixRendered[1].nodeRef.getHeight()).toBe(250);
    expect(plainMixRendered[1].nodeRef.x()).toBe(0);
    expect(plainMixRendered[1].nodeRef.y()).toBe(0);
  });

  test('plain mix: 3rd correct line with layout props', () => {
    console.log('Line ref', plainMixRendered[2].nodeRef);
    expect(plainMixRendered[2].nodeRef).toBeDefined();
    expect(plainMixRendered[2].nodeRef.strokeWidth()).toBe(10);
    expect(plainMixRendered[2].nodeRef.points()).toStrictEqual([ 5, 70, 140, 23, 250, 60, 300, 20 ]);
  });

  test('plain mix: 4th correct rect with layout props', () => {
    expect(plainMixRendered[3].nodeRef).toBeDefined();
    expect(plainMixRendered[3].nodeRef.getWidth()).toBe(150);
    expect(plainMixRendered[3].nodeRef.getHeight()).toBe(150);
    expect(plainMixRendered[3].nodeRef.x()).toBe(100);
    expect(plainMixRendered[3].nodeRef.y()).toBe(200);
  });

  test('plain mix: num of renders = 1 and pool empty', () => {
    expect(renderer.numOfRenderings).toBe(1);
    expect(renderer.currentPool.length).toBe(0);
  });

  afterAll(() => {
    // renderer.setMeta({ numOfRenderings: 0 });
  });
});

// Complex nested objects TreeNode, RegexInput
/*
  Fixed dimensions of parent
  -------
  |     |
  -------
  |  |  |
  -------
  |     |
  -------
*/
const treeNode1 = new KonvaLayout({
  type: 'rect',
  id: 'generated-id',
  x: 0,
  y: 0,
  width: 150,
  height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
  children: [
    {
      type: 'text',
      x: 0,
      y: 0,
      title: 'ab.*',
      titleSize: 12,
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: 16,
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
        titleSize: 12,
        width: LAYOUT_PROP_TYPES.width.PROPORTIONAL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: 16,
        // calcWidth: 150
        // calcHeight: 12 + 32 = 44
      },
      {
        type: 'text',
        x: 0,
        y: 0,
        title: '.*',
        titleSize: 12,
        width: LAYOUT_PROP_TYPES.width.FILL,
        height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
        padding: 16,
        // calcWidth: 150
        // calcHeight: 12 + 32 = 44
      },
    ],
    {
      type: 'text',
      x: 0,
      y: 0,
      title: 'abao => ``',
      titleSize: 12,
      width: LAYOUT_PROP_TYPES.width.FILL,
      height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
      padding: 16,
      // calcWidth: 150
      // calcHeight: 24 + 32 = 56
    }
  ],
}, layoutBuilder);

/*
    Not fixed dimension of parent
    -----------------
    | a | b | . | * |
    -----------------
  */
const regexInput = new KonvaLayout({
  type: 'rect',
  id: 'REGEXINPUT->RENDERER',
  x: 32,
  y: 100,
  width: 'MATCH_CONTENT',
  height: 35,
  children: [
    [
      {
        type: 'text',
        x: 0,
        y: 0,
        title: 'a',
        titleSize: 12,
        width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
        height: LAYOUT_PROP_TYPES.height.FILL,
        padding: 16,
        // diff: 0,
      },
      {
        type: 'text',
        x: 0,
        y: 0,
        title: 'b',
        titleSize: 12,
        width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
        height: LAYOUT_PROP_TYPES.height.FILL,
        padding: 16,
        // diff: 0,
      },
      {
        type: 'text',
        x: 0,
        y: 0,
        title: '.',
        titleSize: 12,
        width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
        height: LAYOUT_PROP_TYPES.height.FILL,
        padding: 16,
        // diff: 0,
      },
      {
        type: 'text',
        x: 0,
        y: 0,
        title: '*',
        titleSize: 12,
        width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
        height: LAYOUT_PROP_TYPES.height.FILL,
        padding: 16,
        // diff: 0,
      }
    ]
  ],
}, layoutBuilder);

treeNode1.onCreate();
regexInput.onCreate();

const complexNestedBatch = [
  treeNode1,
  regexInput,
];
let complexNestedRendered;

describe('RENDERER: Nested complex mix of objects 0-3 nesting', () => {
  beforeAll(() => {
    renderer.setMeta({ numOfRenderings: 0 });
    renderer.setPool(complexNestedBatch);
    complexNestedRendered = renderer.renderPool();
  });

  test('nested mix: returns rendered pool', () => {
    expect(complexNestedRendered.length).toBe(2);
  });

  test('nested mix: treeNode1 ref has 4 + 1 children', () => {
    const ref = complexNestedRendered[0].nodeRef
    expect(ref.children.length).toBe(5);
  });

  test('nested mix: treeNode1 children have correct props', () => {
    const ref = complexNestedRendered[0].nodeRef

    // 1 Rect
    const child1 = complexNestedRendered[0].nodeRef.children[0];

    expect(child1.x()).toBe(0);
    expect(child1.y()).toBe(0);
    expect(child1.width()).toBe(150);

    // 2 Text
    const child2 = complexNestedRendered[0].nodeRef.children[1];
    expect(child2.x()).toBe(0);
    expect(child2.y()).toBe(0);
    expect(child2.text()).toBe('ab.*');
    expect(child2.fontSize()).toBe(12);
    expect(child2.padding()).toBe(16);
    expect(child2.width()).toBe(150);

    // 3 Text
    const child3 = complexNestedRendered[0].nodeRef.children[2];
    expect(child3.x()).toBe(0);
    expect(child3.y()).toBe(44);
    expect(child3.text()).toBe('ab');
    expect(child3.fontSize()).toBe(12);
    expect(child3.padding()).toBe(16);
    expect(child3.width()).toBe(150/2);

    // 4 Text
    const child4 = complexNestedRendered[0].nodeRef.children[3];
    expect(child4.x()).toBe(75);
    expect(child4.y()).toBe(44);
    expect(child4.text()).toBe('.*');
    expect(child4.fontSize()).toBe(12);
    expect(child4.padding()).toBe(16);
    expect(child4.width()).toBe(150/2);

    // 5 Text
    const child5 = complexNestedRendered[0].nodeRef.children[4];
    expect(child5.x()).toBe(0);
    expect(child5.y()).toBe(88);
    expect(child5.text()).toBe('abao => ``');
    expect(child5.fontSize()).toBe(12);
    expect(child5.padding()).toBe(16);
    expect(child5.width()).toBe(150);
  });

  test('nested mix: regexInput ref has 4 + 1 children', () => {
    const ref = complexNestedRendered[0].nodeRef
    expect(ref.children.length).toBe(5);
  });

  test('nested mix: regexInput children have correct props', () => {
    const ref = complexNestedRendered[1].nodeRef

    // 1 Rect
    const child1 = ref.children[0];

    expect(child1.x()).toBe(32);
    expect(child1.y()).toBe(100);
    expect(child1.width()).toBe(176);

    // 2 Text
    const child2 = ref.children[1];
    expect(child2.x()).toBe(32);
    expect(child2.y()).toBe(100);
    expect(child2.text()).toBe('a');
    expect(child2.fontSize()).toBe(12);
    expect(child2.padding()).toBe(16);
    expect(child2.width()).toBe(176/4);

    // 3 Text
    const child3 = ref.children[2];
    expect(child3.x()).toBe((176/4) + 32);
    expect(child3.y()).toBe(100);
    expect(child3.text()).toBe('b');
    expect(child3.fontSize()).toBe(12);
    expect(child3.padding()).toBe(16);
    expect(child3.width()).toBe(176/4);

    // 4 Text
    const child4 = ref.children[3];
    expect(child4.x()).toBe(88 + 32);
    expect(child4.y()).toBe(100);
    expect(child4.text()).toBe('.');
    expect(child4.fontSize()).toBe(12);
    expect(child4.padding()).toBe(16);
    expect(child4.width()).toBe(176/4);

    // 5 Text
    const child5 = ref.children[4];
    expect(child5.x()).toBe(88 + 44 + 32);
    expect(child5.y()).toBe(100);
    expect(child5.text()).toBe('*');
    expect(child5.fontSize()).toBe(12);
    expect(child5.padding()).toBe(16);
    expect(child5.width()).toBe(176/4);
  });

  test('nested mix: num of renders = 1 and pool empty', () => {
    expect(renderer.numOfRenderings).toBe(2);
    expect(renderer.currentPool.length).toBe(0);
  });

  afterAll(() => {
    // renderer.setMeta({ numOfRenderings: 0 });
  });
});
