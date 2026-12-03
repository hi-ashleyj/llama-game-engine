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
    <span>FPS: <span class="-llama-bold--">{fps}</span></span>
    <span>Frame Time: <span class="-llama-bold--">{frameTime}</span></span>
    <span>Render Time: <span class="-llama-bold--">{frameTime}</span></span>
    <span>Budget: <span class="-llama-bold--">{budget * 100}%</span></span>
</div>

<style>
    .-llama-profiler-- {
        position: absolute;
        top: 0;
        left: 0;
        width: max-content;
        height: max-content;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        padding: 0.5rem;
        z-index: 999;
        color: white;
        background-color: rgba(0, 0, 0, 0.5);
    }

    .-llama-bold-- {
        font-weight: bold;
    }

</style>