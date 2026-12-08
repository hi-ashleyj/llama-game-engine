<script lang="ts">
    import { useBurst } from "#lib/timers.js";
    import { onMount } from "svelte";

    interface Props {
        duration?: number;
        value?: number;
        easing?: (t: number) => number;
        children?: import('svelte').Snippet<[{ smooth: number }]>;
    }

    let { duration = 200, value = 0, easing = (it) => it, children }: Props = $props();

    const burst = useBurst({ duration, immediate: false });
    let from = $state(value);
    let target = $state(value);
    let smooth = $derived(((target - from) * easing(burst.value)) + from);

    $effect(() => {
        from = target + 0;
        target = value + 0;
        burst.trigger();
    });

    onMount(burst.start);

</script>

{@render children?.({ smooth })}