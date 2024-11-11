<script>
    import { onMount } from 'svelte';
    import Konva from 'konva';
    import konvaTreeNode from './KonvoTreeNodes/KonvoTreeNode';
    import KonvaTreeNodeArrow from './KonvoTreeNodes/KonvaTreeNodeArrow';

    let stage, layer;

    const initKonvaCanvas = () => {
        stage = new Konva.Stage({
            container: 'container',
            width: 1000,
            height: 1000,
        });

        layer = new Konva.Layer();

        const node1 = konvaTreeNode({
            pattern: '(a|b)oo'
        }, {
            x: stage.width() / 2,
            y: stage.height() / 2,
            width: 250,
            height: 250
        });

        const node2 = konvaTreeNode({
            pattern: '(a|b)oo'
        }, {
            x: stage.width() / 4,
            y: 32,
            width: 250,
            height: 250
        });

        [node1, node2].forEach((obj) => {
            layer.add(obj);
        })

        layer.add(KonvaTreeNodeArrow(node1, node2))

        // Add layer to stage
        stage.add(layer);

        // Draw layer
        layer.draw();
    };

    onMount(() => {
        initKonvaCanvas();
    });
</script>

<div id="container" style="border: 1px solid #ccc; width: 100%; height: 1000px;"></div>
