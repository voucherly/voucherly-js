const pending = new Map<string, Promise<unknown>>();

function findScript(url: string): HTMLScriptElement | null {
    const scripts = document.querySelectorAll<HTMLScriptElement>("script[src]");

    for (let i = 0; i < scripts.length; i++) {
        if (scripts[i].src === url) {
            return scripts[i];
        }
    }

    return null;
}

function injectScript(url: string, library: string): HTMLScriptElement {
    const script = document.createElement("script");
    script.src = url;
    script.async = true;

    const parent = document.head || document.body;
    if (!parent) {
        throw new Error("[Voucherly] Expected document.head or document.body to exist before loading " + library + ".");
    }

    parent.appendChild(script);
    return script;
}

/**
 * Injects the script once and resolves with the global it defines; later calls for the same address share the same promise.
 * Resolves with `null` outside a browser, so it is safe to call during server-side rendering.
 */
export function loadGlobal<T>(url: string, read: () => T | undefined, library: string, global: string): Promise<T | null> {
    if (typeof window === "undefined" || typeof document === "undefined") {
        return Promise.resolve(null);
    }

    const loaded = read();
    if (loaded) {
        return Promise.resolve(loaded);
    }

    const existing = pending.get(url);
    if (existing) {
        return existing as Promise<T | null>;
    }

    const loading = new Promise<T | null>((resolve, reject) => {
        let script: HTMLScriptElement;
        try {
            script = findScript(url) || injectScript(url, library);
        } catch (error) {
            reject(error);
            return;
        }

        script.addEventListener("load", () => {
            const loadedGlobal = read();
            if (loadedGlobal) {
                resolve(loadedGlobal);
                return;
            }

            reject(new Error("[Voucherly] " + library + " loaded but the " + global + " global is not available."));
        });

        script.addEventListener("error", () => {
            reject(new Error("[Voucherly] Failed to load " + library + " from " + url + "."));
        });
    });

    pending.set(url, loading);

    // A failed load must not poison later calls: the next one injects the script again.
    loading.catch(() => {
        pending.delete(url);
    });

    return loading;
}
