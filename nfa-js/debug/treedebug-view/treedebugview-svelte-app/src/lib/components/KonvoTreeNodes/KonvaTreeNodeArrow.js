import Konva from 'konva';

const KonvaTreeNodeArrow = (node1, node2) => {
    console.log('node1', node1.width);
    const line = new Konva.Line({
        points: [
            node1.getX() + node1.width() / 2, 
            node1.getY(), 
            node2.getX() + node2.width() / 2, 
            node2.getY() + node2.height(),
        ],
        stroke: 'blue',
        strokeWidth: 4,
        lineCap: 'round',
        lineJoin: 'round',
    });

    return line;
};

export default KonvaTreeNodeArrow;