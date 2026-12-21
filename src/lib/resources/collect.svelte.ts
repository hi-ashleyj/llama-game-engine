export type AssetTypes = {
    image: HTMLImageElement,
    audio: string
};

export const ASSET_TYPES = {
    image: "image",
    audio: "audio"
} as const satisfies { [K in keyof AssetTypes]: K };

export type Fetch = <T extends keyof AssetTypes = keyof AssetTypes>(type: T, url: string) => AssetTypes[T];

export type LoaderProps<T extends keyof AssetTypes> = { _go: (fetch: Fetch) => { all: string[] }, _type: T };
export type Loader<T extends keyof AssetTypes = keyof AssetTypes, K extends { [X: string]: any } = { [X: string]: any }> = ((asset: keyof K) => AssetTypes[T]) & LoaderProps<T> & { use: ((...assets: (keyof K)[]) => string[]) };
export type CollectedProps = { _meta: () => { [X: string]: string[] }, push: (url: string, asset: AssetTypes[keyof AssetTypes] | null) => void }

export const collect = (assets: { [K in keyof AssetTypes]: LoaderProps<K> }[keyof AssetTypes][] ): CollectedProps => {
    const list = new Map<string, AssetTypes[keyof AssetTypes]>();

    const fetch = (<T extends keyof AssetTypes>(type: T, url: string) => {
        if (list.has(url)) {
            return list.get(url)!;
        }
        switch (type) {
            case "image": {
                const img = document.createElement("img");
                img.src = url;
                list.set(url, img);
                return img;
            }
            case "audio": {
                list.set(url, url);
                return url;
            }
        }
    }) as Fetch;

    return {
        _meta: () => {
            const answers = assets.map(it => ({ ...it._go(fetch), type: it._type } ));
            const grouped = Object.groupBy(answers, (it) => it.type);
            return Object.fromEntries(Object.entries(grouped).map(([ k, v ]) => [ k, [ ...new Set(...v.map(it => it.all).flat()) ] ]));
        },
        push: (url, asset) => {
            if (asset === null) list.delete(url);
            else list.set(url, asset);
        }
    };
}