// FIXME: should extend LifeCycle? prob yes
class KonvaLayoutPosition {

  constructor(width, height, konvaLayoutDirs) {
    this.width = width;
    this.height = height;

    // For destination building
    this.konvaLayoutDirs = konvaLayoutDirs;
  }

  setDimension(width, height) {
    this.width = width;
    this.height = height;
  }

  /*
    Top - means starting positions of vector
    Node - means starting position will be node's xy
    Provides function - (x, y, widthIfAny ...props) => {}
    usage - fromTop((x, y, width) => { return [[ 'START', 32 ], [ 'LEFT', stage.width()/2 ]] })
    returns - finalDestination { x, y, distance... }
  */
  fromTop(dirs) {
    return this.konvaLayoutDirs.calculateDestination({ x: 0, y: 0}, dirs);
  }

  fromLeft(dirs) {
    return this.konvaLayoutDirs.calculateDestination({ x: 0, y: 0}, dirs);
  }

  fromRight(dirs) {
    return this.konvaLayoutDirs.calculateDestination({ x: this.width, y: 0}, dirs);
  }

  fromBottom (dirs) {
    console.log('HEIGHT PASSED', this.height);
    return this.konvaLayoutDirs.calculateDestination({ x: 0, y: this.height}, dirs);
  }

  fromNode(dirs, node) {
    return this.konvaLayoutDirs.calculateDestination({ x: node.x, y: node.y }, dirs);
  }

}

export default KonvaLayoutPosition;
