/*
  Responsible for destination calculation with vectors START, LEFT, RIGHT, TOP, BOTTOM
  - LEFT -> x -=
  - RIGHT -> x +=
  - UP -> y +=
  - DOWN -> y -=

  Calculation process:
  - Make 2 pointers => currentX, currenY = startingPoint.x, startingPoint.y

  Possible features, which will make working easier:
  - % support
  - offset handling
*/
class KonvaLayoutDirs {

  constructor() {}

  calculateDestination(startingPoint, dirs) {
    let currentX = startingPoint.x;
    let currentY = startingPoint.y;

    for (let i = 0; i < dirs.length; i++) {
      const dir = dirs[i][0];
      const diff = dirs[i][1];

      if (dir === 'LEFT') {
        currentX -= diff;
      } else if (dir === 'RIGHT') {
        currentX += diff;
      } else if (dir === 'UP') {
        currentY -= diff;
      } else if (dir === 'DOWN') {
        currentY += diff;
      }
    }

    return { x: currentX, y: currentY };
  }

}

export default KonvaLayoutDirs;
