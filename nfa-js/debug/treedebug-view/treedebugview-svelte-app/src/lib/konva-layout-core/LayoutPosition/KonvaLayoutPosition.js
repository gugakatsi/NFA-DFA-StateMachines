// FIXME: should extend LifeCycle? prob yes
class KonvaLayoutPosition {

  constructor(width, height, konvaLayoutDirs, storage) {
    this.id = '';
    this.fn = undefined;

    this.width = width;
    this.height = height;

    // For destination building
    this.storage = storage;
    this.konvaLayoutDirs = konvaLayoutDirs;
  }

  isFinished() {
    return this.fn !== undefined;
  }

  isReadyForPool() {
    return this.isFinished() && this.id;
  }

  setDimension(width, height) {
    this.width = width;
    this.height = height;
  }

  setId(id) {
    this.id = id;
    return this;
  }

  /*
    Top - means starting positions of vector
    Node - means starting position will be node's xy
    Provides function - (x, y, widthIfAny ...props) => {}
    usage - fromTop((x, y, width) => { return [[ 'START', 32 ], [ 'LEFT', stage.width()/2 ]] })
    returns - finalDestination { x, y, distance... }
  */
  fromTop(dirsAsFn) {
    this.fn = () => {
      const dirs = dirsAsFn();
      return this.konvaLayoutDirs.calculateDestination({ x: 0, y: 0}, dirs)
    };
    return this;
  }

  fromLeft(dirsAsFn) {
    this.fn = () => {
      const dirs = dirsAsFn();
      return this.konvaLayoutDirs.calculateDestination({ x: 0, y: 0}, dirs);
    }
    return this;
  }

  fromRight(dirsAsFn) {
    this.fn = () => {
      const dirs = dirsAsFn();
      return this.konvaLayoutDirs.calculateDestination({ x: this.width, y: 0}, dirs);
    }
    return this;
  }

  fromBottom (dirsAsFn) {
    this.fn = () => {
      const dirs = dirsAsFn();
      return this.konvaLayoutDirs.calculateDestination({ x: 0, y: this.height}, dirs);
    };
    return this;
  }

  fromNode(dirsAsFn) {
    this.fn = () => {
      const { dirs, node } = dirsAsFn();
      console.log('NODE', node.width, 'DIRS', dirs);
      return this.konvaLayoutDirs.calculateDestination({ x: node.x, y: node.y }, dirs)
    };
    return this;
  }

  addToPool() {
    if (!this.isReadyForPool()) throw Error('LayoutPosition error: not fn assigned');
    const layoutPos = {
      id: this.id,
      fn: this.fn,
    };
    this.storage.layoutPositionPool.push(layoutPos);
    return layoutPos;
  }

  getCoords() {
    if (!this.isFinished()) throw Error('LayoutPosition error: not fn assigned');
    return this.fn();
  }

  clear() {
    this.id = '';
    this.fn = undefined;
  }

}

export default KonvaLayoutPosition;
