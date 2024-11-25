import { describe, expect, test, beforeAll } from 'vitest';

import Konva from 'konva';

import KonvaLayoutRoot from "../../src/lib/konva-layout-core/KonvaLayoutRoot.js";
import KonvaRenderer from "../../src/lib/konva-layout-core/Renderer/KonvaRenderer.js";
import KonvaLayoutBuilder from "../../src/lib/konva-layout-core/KonvaLayoutBuilder.js";
import KonvaLayout from "../../src/lib/konva-layout-core/KonvaLayout.js";

import logcatWrapper from "../../src/lib/logger/LogcatWrapper.js";
import logcat from "../../src/lib/logger/Logcat.js";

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
    points: [ 5, 70, 140, 23, 250, 60, 300, 20 ],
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

  test('plain mix: num of renders = 1', () => {
    expect(renderer.numOfRenderings).toBe(1);
  });
});

// Complex nested objects

describe('RENDERER: Nested complex mix of objects 0-3 nesting', () => {
  beforeAll(() => {});

  test('Lane', () => {});

});

