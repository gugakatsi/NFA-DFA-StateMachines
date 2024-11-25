import { describe, expect, test, beforeAll } from 'vitest';

// 1. მიზნები
// 2. ხერხები

import KonvaLayout from "../../src/lib/konva-layout-core/KonvaLayout.js";
import KonvaLayoutBuilder from "../../src/lib/konva-layout-core/KonvaLayoutBuilder.js";
import { LAYOUT_PROP_TYPES } from "../../src/lib/konva-layout-core/KonvaLayoutVars.js";
import KonvaLayoutPosition from "../../src/lib/konva-layout-core/LayoutPosition/KonvaLayoutPosition.js";
import KonvaLayoutDirs from "../../src/lib/konva-layout-core/LayoutPosition/KonvaLayoutDirs.js";

// TODO: Add test with layoutCalculation + positioning
const layoutBuilder = new KonvaLayoutBuilder();

// Test resolutions
const resolution1 = { width: 1000, height: 500 };
const ipadResolution = { width: 768, height: 1024 };

// LayoutPosition
const layoutDirs = new KonvaLayoutDirs();
const layoutPosition = new KonvaLayoutPosition(resolution1.width, resolution1.height, layoutDirs);

const treeNode1Dummy = {
  width: 150,
  height: 100,
  x: 425,
  y: 32
};

const treeNode1iPadDummy = {
  width: 150,
  height: 100,
  x: 309,
  y: 32
};

const treeNode2Dummy = {
  width: 150,
  height: 100,
  x: 508,
  y: 64
};

const treeNode3Dummy = {
  width: 150,
  height: 100,
  x: 342,
  y: 64
};

const regexInputDummy = {
  width: 176,
  height: 36,
};

const menuDummy = {
  width: 176,
  height: 300,
};

describe('Layout positing works well for screen offsets => including resolution changes', () => {
  test('treeNode1 coords => { X: 0, y: 0 }', () => { // FIXME references to screenWidth?
    const coords = layoutPosition.fromTop(() => [
      ['RIGHT', (resolution1.width / 2) - treeNode1Dummy.width/2],
      ['DOWN', 32]
    ]).getCoords();
    expect(coords).toStrictEqual({ x: 425, y: 32 });
  });

  test('treeNode2 coords => { X: 0, y: 0 }', () => {
    const coords = layoutPosition.fromNode(() => ({
      dirs: [
        ['DOWN', 32],
        ['RIGHT', treeNode1Dummy.width/2 + 8]
      ],
      node: treeNode1Dummy
    })).getCoords();
    expect(coords).toStrictEqual({ x: 508, y: 64 });
  });

  test('treeNode3 coords => { X: 0, y: 0 }', () => {
    const coords = layoutPosition.fromNode(() => ({
      dirs: [
        ['DOWN', 32],
        ['LEFT', (treeNode1Dummy.width/2) + 8]
      ],
      node: treeNode1Dummy
    })).getCoords();
    expect(coords).toStrictEqual({ x: 342, y: 64 });
  });

  // Change resolution to iPad
  layoutPosition.setDimension(ipadResolution.width, ipadResolution.height);

  test('treeNode1 on iPad coords => { X: 0, y: 0 }', () => {
    const coords = layoutPosition.fromTop(() => [
      ['RIGHT', (ipadResolution.width / 2) - treeNode1Dummy.width/2],
      ['DOWN', 32]
    ]).getCoords();
    expect(coords).toStrictEqual({ x: 309, y: 32 });
  });

  test('treeNode2 on iPad coords => { X: 0, y: 0 }', () => {
    const coords = layoutPosition.fromNode(() => ({
      dirs: [
        ['DOWN', 32],
        ['RIGHT', treeNode1Dummy.width/2 + 8],
      ],
      node: treeNode1iPadDummy
    })).getCoords();
    expect(coords).toStrictEqual({ x: 392, y: 64 });
  });

  test('treeNode3 on iPad coords => { X: 0, y: 0 }', () => {
    const coords = layoutPosition.fromNode(() => ({
      dirs: [
        ['DOWN', 32],
        ['LEFT', treeNode1Dummy.width/2 + 8],
      ],
      node: treeNode1iPadDummy
    })).getCoords();
    expect(coords).toStrictEqual({ x: 226, y: 64 });
  });
});

describe('Layout positing works well for node offsets => including resolution changes', () => {
  beforeAll(() => {
    layoutPosition.setDimension(resolution1.width, resolution1.height);
  });

  test('regexInput coords => { X: 0, y: 0 }', () => {
    const coords = layoutPosition.fromBottom(() => [
      ['UP', 64],
      ['RIGHT', (resolution1.width - regexInputDummy.width) / 2]
    ]).getCoords();
    expect(coords).toStrictEqual({ x: 412, y: 436 });
  });

  test('menu coords => { X: 0, y: 0 }', () => {
    const coords = layoutPosition.fromRight(() => [
      ['LEFT', 32],
      ['DOWN', 32]
    ]).getCoords();
    expect(coords).toStrictEqual({ x: resolution1.width - 32, y: 32 });
  });

  // Change resolution to iPad

  test('regexInput on iPad coords => { X: 0, y: 0 }', () => {
    layoutPosition.setDimension(ipadResolution.width, ipadResolution.height);

    const coords = layoutPosition.fromBottom(() => [
      ['UP', 64],
      ['RIGHT', (ipadResolution.width - regexInputDummy.width) / 2]
    ]).getCoords();
    expect(coords).toStrictEqual({ x: 296, y: 960 });
  });

  test('menu on iPad coords => { X: 0, y: 0 }', () => {
    layoutPosition.setDimension(ipadResolution.width, ipadResolution.height);

    const coords = layoutPosition.fromRight(() => [
      ['LEFT', 32],
      ['DOWN', 32]
    ]).getCoords();
    expect(coords).toStrictEqual({ x: 736, y: 32 });
  });
});

