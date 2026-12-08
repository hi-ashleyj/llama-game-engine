<script lang="ts">
    import { onUpdate } from "#lib";

    interface Props {
        smoothing?: number;
        speed?: number;
        value?: number;
        children?: import('svelte').Snippet<[{ smooth: number }]>;
    }

    let { smoothing = 0.4, speed = 16/200, value = 0, children }: Props = $props();

    let smooth = $state(value);

    onUpdate(({ delta }) => {
        const remains = (value - smooth) * speed * smoothing * delta;
        const middle = smooth + remains;
        smooth = Math.abs(value - middle) > 2 ? middle : value;
    })

</script>

{@render children?.({ smooth })}