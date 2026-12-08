<script lang="ts">

    import { getGame } from "#lib/core/game.js";
    import { onMount } from "svelte";

    const game = getGame();

    let frameTime = $state(1);
    let renderTime = $state(1);
    let fps = $derived(1000 / frameTime);
    let budget = $derived(renderTime / frameTime);

    let before: number = 0;

    onMount(() => {
        const un1 = game.on("before", ({ delta }) => {
            before = performance.now().valueOf();
        })

        const un2 = game.on("after", ({ delta }) => {
            const smoothing = 1.0 - Math.exp(-frameTime / 0.4);
            frameTime += (delta - frameTime) * smoothing;
            renderTime += ((performance.now().valueOf() - before!) - renderTime) * smoothing;
        })

        return () => { un1(); un2(); };
    })

</script>

<div class="-llama-profiler--">
    <span>FPS:</span><span class="-llama-profiler-right--">{fps.toFixed(1)}</span>
    <span>Frame Time:</span><span class="-llama-profiler-right--">{frameTime.toFixed(2)}ms</span>
    <span>Render Time:</span><span class="-llama-profiler-right--">{renderTime.toFixed(2)}ms</span>
    <span>Budget:</span><span class="-llama-profiler-right--">{(budget * 100).toFixed(2)}%</span>
</div>

<style>
    .-llama-profiler-- {
        position: absolute;
        top: 0;
        left: 0;
        width: max-content;
        height: max-content;
        display: grid;
        grid-template-columns: max-content max-content;
        row-gap: 0.5rem;
        column-gap: 1rem;
        padding: 1rem;
        z-index: 999;
        color: white;
        background-color: rgba(0, 0, 0, 0.5);
    }

    .-llama-profiler-right-- {
        font-weight: bold;
        text-align: right;
        font-family: monospace;
    }

</style>