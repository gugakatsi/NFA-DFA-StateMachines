import Konva from 'konva';

const konvaTreeNode = (treeProps, styleProps) => {
    const { 
        isRoot,
        pattern,
        depth,
        left,
        right,
        out,
        mappedOut
    } = treeProps;

    const {
        x, 
        y,
        width,
        height,
    } = styleProps;

    const group = new Konva.Group({
        x,    
        y,
        width,
        height,
        draggable: true, 
    });

    const layerRect = new Konva.Rect({
        width,
        height,
        fill: '#fff',
        stroke: 'blue',
        strokeWidth: 4,
    });

    const patternEditableText = new Konva.Text({
        text: pattern,
        fontSize: 28,
        fontFamily: 'Calibri',
        fill: 'blue',
        padding: 20,
        align: 'center',
    });

    const divider1 = new Konva.Line({   
        points: [0, 70, width, 70],
        stroke: 'blue',
        strokeWidth: 4,
        lineCap: 'round',
        lineJoin: 'round',
    });

    const middleDivider = new Konva.Line({   
        points: [width / 2, 70, width / 2, height - 45],
        stroke: 'blue',
        strokeWidth: 4,
        lineCap: 'round',
        lineJoin: 'round',
    });

    const divider2 = new Konva.Line({   
        points: [0, 135, width, 135],
        stroke: 'blue',
        strokeWidth: 4,
        lineCap: 'round',
        lineJoin: 'round',
    });

    const bottomDivider = new Konva.Line({   
        points: [0, 205, width, 205],
        stroke: 'blue',
        strokeWidth: 4,
        lineCap: 'round',
        lineJoin: 'round',
    });

    // Add objects to the group
    [layerRect, patternEditableText, divider1, middleDivider, divider2, bottomDivider].forEach((obj) => {
        group.add(obj); 
    });
    
    return group;
};

export default konvaTreeNode;
