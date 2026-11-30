import { loadGlobal } from "./load.js";
import type { VoucherlyStatic } from "./types.js";

export * from "./types.js";

export const VOUCHERLY_JS_URL = "https://js.voucherly.it/embed/v1/voucherly.js";

export interface LoadVoucherlyOptions {
    /** Only for development against a local checkout. Production integrations must load Voucherly.js from js.voucherly.it. */
    scriptUrl?: string;
}

/**
 * Loads Voucherly.js and resolves with the `Voucherly` global once it is available.
 * The script is injected once, on the first call; later calls share the same promise.
 * Resolves with `null` outside a browser, so it is safe to call during server-side rendering.
 */
export function loadVoucherly(options: LoadVoucherlyOptions = {}): Promise<VoucherlyStatic | null> {
    return loadGlobal(options.scriptUrl || VOUCHERLY_JS_URL, () => window.Voucherly, "Voucherly.js", "Voucherly");
}
