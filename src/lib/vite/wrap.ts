import type { Component } from "svelte";
import { type ChildProps, type Props } from "./Wrapper.svelte";

export const wrap = async (target: Component<ChildProps>, options: Omit<Props, "Client">): Promise<Component> => {
    const wrapper = await import("./Wrapper.svelte");
    return ((internals, props) => {
        return wrapper.default(internals, { ...props, ...options, Client: target });
    });
}