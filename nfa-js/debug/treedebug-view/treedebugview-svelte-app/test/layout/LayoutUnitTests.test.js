import { beforeAll, describe, expect, test } from 'vitest';

// 1. მიზნები
// 2. ხერხები

import KonvaLayout from "../../src/lib/konva-layout-core/KonvaLayout.js";
import KonvaLayoutBuilder from "../../src/lib/konva-layout-core/KonvaLayoutBuilder.js";
import { LAYOUT_PROP_TYPES } from "../../src/lib/konva-layout-core/KonvaLayoutVars.js";

// LayoutBuilder
const layoutBuilder = new KonvaLayoutBuilder();

/*
  Fixed dimensions of parent
  -------
  |     |
  -------
*/
const cellLayout = new KonvaLayout({
  id: 'cellLayoutId',
  x: 0,
  y: 0,
  width: 100,
  height: 50,
  children: [
    {
      x: 0,
      y: 0,
      title: 'Hello',
      titleSize: 12,
      width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
      height: LAYOUT_PROP_TYPES.height.FILL,
      // padding: 0,
      // diff: 0,
    }
  ],
}, layoutBuilder);

describe('Very basic cells: fixed dimensions, multiple nested fields', () => {
  // init objects
  beforeAll(() => {
    cellLayout.onCreate();
  });

  test('Fixed dimension single cell: single built children', () => {
    // test
    expect(cellLayout.builtChildren.length).toBe(1);
  });

  test('Fixed dimension single cell: height matches parent height', () => {
    // test
    expect(cellLayout.filledHeight).toBe(50);
  });

  test('Fixed dimension single cell: content width = textLen*textSize + padding', () => {
    // test
    console.log('CELLL', cellLayout.width);
    expect(cellLayout.builtChildren[0][0].calculatedWidth).toBe(60);
  });

  /*
    Fixed dimension of parent
    -------
    | | | |
    -------
  */
  const cellSiblingsLayout = new KonvaLayout({
    id: 'generated-id',
    x: 0,
    y: 0,
    width: 100,
    height: 50,
    children: [
      [
        {
          x: 0,
          y: 0,
          title: 'Hello',
          titleSize: 12,
          width: LAYOUT_PROP_TYPES.width.PROPORTIONAL,
          height: LAYOUT_PROP_TYPES.height.FILL,
          // padding: 0,
          // diff: 0,
        },
        {
          x: 0,
          y: 0,
          title: 'There',
          titleSize: 12,
          width: LAYOUT_PROP_TYPES.width.PROPORTIONAL,
          height: LAYOUT_PROP_TYPES.height.FILL,
          // padding: 0,
          // diff: 0,
        },
        {
          x: 0,
          y: 0,
          title: 'fella',
          titleSize: 12,
          width: LAYOUT_PROP_TYPES.width.PROPORTIONAL,
          height: LAYOUT_PROP_TYPES.height.FILL,
          // padding: 0,
          // diff: 0,
        }
      ]
    ],
  }, layoutBuilder);

  cellSiblingsLayout.onCreate();

  test('Fixed dimensions 3 siblings: built children', () => {
    expect(cellSiblingsLayout.builtChildren.length).toBe(1);
  });

  test('Fixed dimensions 3 siblings: height', () => {
    expect(cellSiblingsLayout.filledHeight).toBe(150);
  });

  test('Fixed dimensions 3 siblings: sum of widths', () => {
    let sumOfCellsWidths = 0;
    cellSiblingsLayout.builtChildren[0].forEach((sibling, i) => {
      sumOfCellsWidths += sibling.calculatedWidth;
    });
    expect(Math.ceil(sumOfCellsWidths)).toBe(100);
  });



  /*
    Fixed dimension of parent
    -----------
    | P --- P |
    -----------
  */
  const cellNotFixedDimensLayout = new KonvaLayout({
    id: 'generated-id',
    x: 0,
    y: 0,
    width: 'MATCH_CONTENT',
    height: 'MATCH_CONTENT',
    children: [
      {
        x: 0,
        y: 0,
        title: 'Hello',
        titleSize: 12,
        width: LAYOUT_PROP_TYPES.width.MATCH_CONTENT,
        height: LAYOUT_PROP_TYPES.height.FILL,
        padding: 16,
        // diff: 0,
      }
    ],
  }, layoutBuilder);

  // onCreate
  cellNotFixedDimensLayout.onCreate();

  test('Cell without dimens nested text: built children', () => {
    expect(cellNotFixedDimensLayout.builtChildren.length).toBe(1);
  });

  test('Cell without dimens nested text: parent height', () => {
    expect(cellNotFixedDimensLayout.calculatedHeight).toBe(32 + 12);
  });

  test('Cell without dimens nested text: height', () => {
    expect(cellNotFixedDimensLayout.filledHeight).toBe(32 + 12);
  });

  test('Cell without dimens nested text: parent width', () => {
    expect(cellNotFixedDimensLayout.calculatedWidth).toBe(60 + 32);
  });

  test('Cell without dimens nested text: sum of widths', () => {
    let sumOfCellsWidths = 0;
    cellNotFixedDimensLayout.builtChildren[0].forEach((sibling, i) => {
      sumOfCellsWidths += sibling.calculatedWidth;
    });
    expect(Math.ceil(sumOfCellsWidths)).toBe(60 + 32);
  });


  /*
      Not fixed dimension of parent
      -------------------------------
      | Proportional | Proportional |
      -------------------------------
  */
  const cellNotFixedDimensProportionalSiblings = new KonvaLayout({
    id: 'generated-id',
    x: 0,
    y: 0,
    width: 'MATCH_CONTENT',
    height: 'MATCH_CONTENT',
    children: [
      [
        {
          x: 0,
          y: 0,
          title: 'Hello',
          titleSize: 12,
          width: LAYOUT_PROP_TYPES.width.PROPORTIONAL,
          height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
          padding: 0,
          // diff: 0,
        },
        {
          x: 0,
          y: 0,
          title: 'there fella',
          titleSize: 12,
          width: LAYOUT_PROP_TYPES.width.PROPORTIONAL,
          height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
          padding: 0,
          // diff: 0,
        }
      ]
    ],
  }, layoutBuilder);

  // onCreate
  cellNotFixedDimensProportionalSiblings.onCreate();

  test('Cell without dimens proportional siblings: built children', () => {
    expect(cellNotFixedDimensProportionalSiblings.builtChildren.length).toBe(1);
  });

  test('Cell without dimens proportional siblings: parent height', () => {
    expect(cellNotFixedDimensProportionalSiblings.calculatedHeight).toBe(12);
  });

  test('Cell without dimens proportional siblings: height', () => {
    expect(cellNotFixedDimensProportionalSiblings.filledHeight).toBe(24);
  });

  test('Cell without dimens proportional siblings: parent width', () => {
    expect(cellNotFixedDimensProportionalSiblings.calculatedWidth).toBe(60 + 60 + 72);
  });

  test('Cell without dimens nested text: sum of widths', () => {
    let sumOfCellsWidths = 0;
    cellNotFixedDimensProportionalSiblings.builtChildren[0].forEach((sibling, i) => {
      sumOfCellsWidths += sibling.calculatedWidth;
    });
    expect(Math.ceil(sumOfCellsWidths)).toBe(120 + 72);
  });
});


describe('Example tree node samples', () => {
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
  const simpleTreeNode = new KonvaLayout({
    id: 'generated-id',
    x: 0,
    y: 0,
    width: 150,
    height: LAYOUT_PROP_TYPES.height.MATCH_CONTENT,
    children: [
      {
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

  // onCreate
  simpleTreeNode.onCreate();

  test('TreeNode with single out: builtChildren', () => {
    expect(simpleTreeNode.builtChildren.length).toBe(3);
  });

  test('TreeNode with single out: parent width', () => {
    expect(simpleTreeNode.calculatedWidth).toBe(150);
  });

  test('TreeNode with single out: parent height', () => {
    expect(simpleTreeNode.calculatedHeight).toBe(2 * 44 + 56);
  });

  test('TreeNode with single out: parent filledHeight => xyz', () => {
    expect(simpleTreeNode.filledHeight).toBe(188);
  });

  test('TreeNode with single out: parent sum of widths, row0', () => {
    let sum = 0;
    simpleTreeNode.builtChildren[0].forEach((child) => {
      sum += child.calculatedWidth;
    });
    expect(sum).toBe(150);
  });

  test('TreeNode with single out: parent sum of widths, row1', () => {
    let sum = 0;
    simpleTreeNode.builtChildren[1].forEach((child) => {
      sum += child.calculatedWidth;
    });
    expect(sum).toBe(150);
  });

  test('TreeNode with single out: parent sum of widths, row2', () => {
    let sum = 0;
    simpleTreeNode.builtChildren[2].forEach((child) => {
      sum += child.calculatedWidth;
    });
    expect(sum).toBe(150);
  });
});

describe('Other components like: RegexInput...', () => {
  // RegexInput for 'ab.*'
  /*
    Not fixed dimension of parent
    -----------------
    | a | b | . | * |
    -----------------
  */
  const simpleRegexInputLayout = new KonvaLayout({
    id: 'generated-id',
    x: 0,
    y: 0,
    width: 'MATCH_CONTENT',
    height: 35,
    children: [
      [
        {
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

  // onCreate
  simpleRegexInputLayout.onCreate();

  test('RegexInput with 4 chars: builtChildren', () => {
    expect(simpleRegexInputLayout.builtChildren.length).toBe(1);
  });

  test('RegexInput with 4 chars: parent width', () => {
    expect(simpleRegexInputLayout.calculatedWidth).toBe(44 * 4);
  });

  test('RegexInput with 4 chars: parent height', () => {
    expect(simpleRegexInputLayout.calculatedHeight).toBe(35);
  });

  test('RegexInput with 4 chars: parent filledHeight => xyz', () => {
    expect(simpleRegexInputLayout.filledHeight).toBe(35 * 4);
  });

  test('RegexInput with 4 chars: parent sum of widths, row0', () => {
    let sum = 0;
    simpleRegexInputLayout.builtChildren[0].forEach((child) => {
      sum += child.calculatedWidth;
    });
    expect(sum).toBe(44 * 4);
  });
});
