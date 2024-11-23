<script>
    import { onMount } from 'svelte';
    import Konva from 'konva';
    import konvaTreeNode from './KonvoTreeNodes/KonvoTreeNode';
    import KonvaTreeNodeArrow from './KonvoTreeNodes/KonvaTreeNodeArrow';

    let stage, layer;

    const initKonvaCanvas = () => {
      const container = document.querySelector('#canvasContainer');

      const originalWidth = container.offsetWidth;
      const originalHeight = container.offsetHeight;

      stage = new Konva.Stage({
            container: 'canvasContainer',
            width: originalWidth,
            height: originalHeight,
            draggable: true,
        });

        layer = new Konva.Layer();

        const node1 = konvaTreeNode({
            pattern: '(a|b)'
        }, {
            x: stage.width() / 2,
            y: stage.height() / 2,
            width: 200,
            height: 250
        });

        const node2 = konvaTreeNode({
            pattern: '(a|b)oo'
        }, {
            x: stage.width() / 2 - 150,
            y: stage.height() / 6,
            width: 200,
            height: 250
        });

        [node1, node2].forEach((obj) => {
            layer.add(obj);
        })

        layer.add(KonvaTreeNodeArrow(node1, node2))

        // Add layer to stage
        stage.add(layer);

        // resize / responsiveness
        const onWindowResize = () => {
          const container = document.querySelector('#canvasContainer');
          const canvasWidth = container.offsetWidth;
          const canvasHeight = container.offsetHeight;

          const scaleX = canvasWidth / originalWidth;
          const scaleY = canvasHeight / originalHeight;
          const scale = Math.min(scaleX, scaleY); // Use min scale to avoid distortion

          stage.width(canvasWidth);
          stage.height(canvasHeight);
          stage.scale({ x: scale, y: scale });
        };

        window.addEventListener('resize', onWindowResize);

        // Draw layers
        layer.draw();
    };

    onMount(() => {
        initKonvaCanvas();
    });
</script>

<div id="canvasContainer" style="border: 1px solid #ccc; width: 100%; height: 1000px;"></div>
