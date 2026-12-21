import type { Loader, Fetch } from "./collect.svelte.js";

export type AudioAssetList = { [K: string]: string };
export type AudioInstance<T extends AudioAssetList> = Loader<"audio", T>;

export type AudioInstantiate = <T extends AudioAssetList>(param: T) => AudioInstance<T>;

export const setupAudio: AudioInstantiate = (assets) => {
    let fetch: Fetch;

    const lookup = (key: keyof typeof assets) => {
        if (!fetch) throw new Error("Not Initialised");
        const info = assets[key];
        return fetch("audio", info);
    }

    const out: AudioInstance<typeof assets> = Object.assign(lookup, {
        _type: "audio",
        _go: (fetcher) => {
            fetch = fetcher;
            const wayyyy = Object.values(assets);
            return { all: wayyyy };
        },
        use: (...keys) => {
            return keys.map(it => assets[it]);
        }
    } satisfies Pick<AudioInstance<typeof assets>, keyof AudioInstance<typeof assets>>)

    return out;
}