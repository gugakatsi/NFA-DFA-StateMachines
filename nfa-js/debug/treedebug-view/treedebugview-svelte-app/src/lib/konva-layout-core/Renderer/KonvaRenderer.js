import AttachLogCat from "../../logger/AttachLogCat.js";

class KonvaRenderer extends AttachLogCat {
  canvasRenderer = null;
  konvaObjMap = null;

  constructor(canvasRenderer) {
    super();

    this.canvasRenderer = canvasRenderer;
    this.init();
  }

  init() {
    this.numOfRenderings = 0;
    this.currentPool = [];

    this.konvaObjMap = {
      'group': this.renderGroup.bind(this),
      'rect': this.renderRect.bind(this),
      'text': this.renderText.bind(this),
      'circle': null,
      'line': this.renderLine.bind(this),
      'arrow': this.renderArrow.bind(this),
    };
  }

  setMeta(meta) {
    const { numOfRenderings } = meta;
    this.numOfRenderings = numOfRenderings || this.numOfRenderings;
  }

  setPool(batch) {
    this.currentPool = batch;
  }

  clearPool() {
    this.currentPool = [];
  }

  renderPool(currentPool = this.currentPool) {
    if (this.canvasRenderer === null) throw Error('Error rendering: no canvas renderer provided');
    let renderedPool = [];
    for (let i = 0; i < currentPool.length; i++) {
      const obj = currentPool[i];
      const transformedObj = this.transformLayoutObject(obj);
      const renderedObj = this.konvaObjMap[obj.type](transformedObj);
      const wrappedWithGroup = transformedObj.type === 'rect' ? this.wrapRenderedLayoutObjWithGroup(
        {
          x: transformedObj.x,
          y: transformedObj.y,
          width: transformedObj.width,
          height: transformedObj.height,
          draggable: transformedObj.draggable,
        },
        renderedObj,
      ) : renderedObj;

      renderedPool.push(
        {
          nodeRef: wrappedWithGroup, // FIXME after testing phase 0
        }
      );
    }

    this.numOfRenderings++;
    this.clearPool();

    return renderedPool;
  }

  wrapRenderedLayoutObjWithGroup(groupObj, renderedObj) {
    const group = this.renderGroup(groupObj);
    if (Array.isArray(renderedObj)) {
      for (let i = 0; i < renderedObj.length; i++) {
        const child = renderedObj[i];
        group.add(child);
      }
    } else {
      group.add(renderedObj);
    }
    return group;
  }

  renderGroup(transformedLayoutObj) {
    return new this.canvasRenderer.Group(transformedLayoutObj);
  }

  // FIXME better pointers
  renderRect(transformedLayoutObj) {
    let finalRender;
    let rendered = new this.canvasRenderer.Rect(transformedLayoutObj);
    if (transformedLayoutObj.children && transformedLayoutObj.children.length > 0) {
      finalRender = [ rendered ];
      transformedLayoutObj.children.forEach((child) => {
        finalRender.push(this.konvaObjMap[child.type](child));
      })
    }
    return finalRender && finalRender.length > 0 ? finalRender : rendered;
  }

  renderText(transformedLayoutObj) {
    return new this.canvasRenderer.Text(transformedLayoutObj);
  }

  renderLine(transformedLayoutObj) {
    return new this.canvasRenderer.Line(transformedLayoutObj);
  }

  renderArrow(transformedLayoutObj) {
    return new this.canvasRenderer.Arrow(transformedLayoutObj);
  }

  transformLayoutObject(layoutObj) {
    let transformedObjects = [];
    let pool = Array.isArray(layoutObj) ? layoutObj : [ layoutObj ];

    // console.log('POOL RECEIVED IN TRANSFORMER', pool);

    for (let i = 0; i < pool.length; i++) {
      let obj = pool[i];
      let transformed;

      if (Array.isArray(obj)) {
        transformed = [];
        for (let j = 0; j < obj.length; j++) {
          transformed.push(this.layoutObjectMapper(obj[j]));
        }
        transformedObjects = [ ...transformedObjects, ...transformed ];
      } else {
        transformed = this.layoutObjectMapper(obj);
        transformedObjects.push(transformed);
      }
    }

    return Array.isArray(layoutObj) ? transformedObjects : transformedObjects[0]; // FIXME: possibly bug
  }

  layoutObjectMapper(obj) {
    let transformed;

    if (obj.type === 'rect') {
      transformed = this.transformRect(obj);
    } else if (obj.type === 'text') {
      transformed = this.transformText(obj);
    } else if (obj.type === 'circle') {
      transformed = this.transformCircle(obj);
    } else if (obj.type === 'line') {
      transformed = this.transformLine(obj);
    } else if (obj.type === 'arrow') {
      transformed = this.transformArrow(obj);
    } else {
      throw Error('Error transforming object during rendering: not support type ' + obj.type);
    }

    return transformed;
  }

  // FIXME fill, stroke, strokeWidth
  transformRect(layoutObj) {
    let transformedObj = {
      'type': 'rect',
    };
    transformedObj['draggable'] = layoutObj.draggable;
    transformedObj['x'] = layoutObj.x;
    transformedObj['y'] = layoutObj.y;
    transformedObj['width'] = layoutObj.calculatedWidth;
    transformedObj['height'] = layoutObj.calculatedHeight;
    transformedObj['padding'] = layoutObj.calculatedPadding;
    if (layoutObj.builtChildren && layoutObj.builtChildren.length > 0) {
      // console.log('PASSED =>', layoutObj.children);
      transformedObj['children'] = this.transformLayoutObject(layoutObj.builtChildren);
    }
    return transformedObj;
  }

  transformText(layoutObj) {
    let transformedObj = {
      'type': 'text',
    };
    transformedObj['draggable'] = layoutObj.draggable;
    transformedObj['x'] = layoutObj.x;
    transformedObj['y'] = layoutObj.y;
    transformedObj['text'] = layoutObj.title;
    transformedObj['width'] = layoutObj.calculatedWidth;
    // transformedObj['padding'] = layoutObj.calculatedPadding; // FIXME padding, allign, fontFamily, fill
    transformedObj['fontSize'] = layoutObj.titleSize;
    return transformedObj;
  }

  transformCircle(layoutObj) {}

  // FIXME stroke, lineCap and styling
  transformLine(layoutObj) {
    let transformedObj = {
      'type': 'line',
    };
    transformedObj['draggable'] = layoutObj.draggable;
    transformedObj['points'] = layoutObj.points;
    transformedObj['stroke'] = '#000';
    transformedObj['strokeWidth'] = layoutObj.calculatedWidth;
    transformedObj['lineCap'] = 'round';
    transformedObj['lineJoin'] = 'round';
    // transformedObj['width'] = layoutObj.calculatedWidth;
    // transformedObj['height'] = layoutObj.calculatedHeight;
    // transformedObj['padding'] = layoutObj.calculatedPadding;
    return transformedObj;
  }

  transformArrow(layoutObj) {
    let transformedObj = {
      'type': 'arrow',
    };
    transformedObj['draggable'] = layoutObj.draggable;
    transformedObj['points'] = layoutObj.points;
    transformedObj['pointerLength'] = layoutObj.calculatedWidth;
    transformedObj['pointerWidth'] = layoutObj.calculatedHeight;
    transformedObj['fill'] = '#000';
    transformedObj['stroke'] = '#000';
    transformedObj['strokeWidth'] = 4;
    return transformedObj;
  }

}

export default KonvaRenderer;
