export type AssetTypes = {
    image: HTMLImageElement,
    audio: string
};

export const ASSET_TYPES = {
    image: "image",
    audio: "audio"
} as const satisfies { [K in keyof AssetTypes]: K };

export type LoaderProps<T extends keyof AssetTypes> = { _loader: (fetch: (url: string) => AssetTypes[T]) => { load: string[] }, _type: T };
export type Loader<T extends keyof AssetTypes = keyof AssetTypes, K extends { [X: string]: any } = { [X: string]: any }> = ((asset: keyof K) => AssetTypes[T]) & LoaderProps<T>;
export type CollectedProps = { _loader: () => { [X: string]: string[] }, push: (url: string, asset: AssetTypes[keyof AssetTypes] | null) => void }

type CollectList = Record<string, LoaderProps<keyof AssetTypes>>;

export const collect = <T extends CollectList>(assets: T): (<K extends keyof T>(key: K) => T[K]) & CollectedProps => {
    const list = new Map<string, AssetTypes[keyof AssetTypes]>();

    const fetch = <T extends keyof AssetTypes = keyof AssetTypes>(type: T, url: string): AssetTypes[T] => {
        if (list.has(url)) {
            return list.get(url)! as AssetTypes[T];
        }
        switch (type) {
            case "image": {
                const img = document.createElement("img");
                img.src = url;
                list.set(url, img);
                return img as AssetTypes[T];
            }
            case "audio": {
                list.set(url, url);
                return url as AssetTypes[T];
            }
        }
    }

    return Object.assign(<K extends keyof T>(req: K) => assets[req], {
        _loader: () => {
            const answers = Object.values(assets).map(it => ({ ...it._loader((url) => fetch(it._type, url)), type: it._type } ));
            const grouped = Object.groupBy(answers, (it) => it.type);
            return Object.fromEntries(Object.entries(grouped).map(([ k, v ]) => [ k, [ ...new Set(...v.map(it => it.load).flat()) ] ]));
        },
        push: (url, asset) => {
            if (asset === null) list.delete(url);
            else list.set(url, asset);
        }
    } satisfies CollectedProps);
}