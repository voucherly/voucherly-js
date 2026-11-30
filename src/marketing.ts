/**
 * Loader and types of the `VoucherlyMarketing` global exposed by the Marketing plugin (https://js.voucherly.it/marketing/v1/voucherly-marketing.js).
 * Reference: https://docs.voucherly.it/en/guides/products/marketing/plugin/
 */

import { loadGlobal } from "./load.js";

export const VOUCHERLY_MARKETING_URL = "https://js.voucherly.it/marketing/v1/voucherly-marketing.js";

export interface LoadVoucherlyMarketingOptions {
    /** Only for development against a local build of the plugin. Production integrations must load it from js.voucherly.it. */
    scriptUrl?: string;
}

/** The logged-in user: the site's own id and the HMAC-SHA256 of that id under the site's identity secret, as 64 hex characters, computed on the server. */
export interface MarketingUser {
    id: string;
    hash: string;
}

export interface MarketingInitOptions {
    /** `auto`, the default, declares every page and every history change; `manual` leaves it to `page()`. */
    pages?: "auto" | "manual";
    /** Otherwise the language of `<html lang>`. */
    locale?: string;
    user?: MarketingUser;
    /** Only for development against a local API. */
    apiBaseUrl?: string;
}

/** The visitor's choices on the site's banner; a purpose left out counts as refused. */
export interface MarketingConsent {
    analytics?: boolean;
    personalization?: boolean;
    marketing?: boolean;
}

export interface MarketingCartLine {
    /** The site's code of the product, or its `prod_` id. */
    product: string;
    quantity: number;
    /** Unit price in cents before coupons, only where the site sets the price. */
    price?: number;
    /** For a bundle, the products inside it summed over its units. */
    items?: { product: string; quantity: number }[];
}

export interface MarketingCart {
    lines: MarketingCartLine[];
    /** The site's coupons applied to the cart. */
    coupons?: string[];
}

/** A value of the site for the popups: a list of labels or a text, or a function returning one, also through a promise. */
export type MarketingValue = unknown | (() => unknown | Promise<unknown>);

export interface VoucherlyMarketingInstance {
    page(options: { type: string }): void;
    /** `vses_…`, to put in the `voucherly_marketing_session` metadata of the Payment, or `null`. */
    sessionId(): string | null;
    consent(options: MarketingConsent): void;
    /** `null` forgets the user, at logout. */
    identify(user: MarketingUser | null): void;
    values(values: Record<string, MarketingValue | null>): void;
    /** The whole cart, at every change. */
    cart(cart: MarketingCart): void;
    cartOpened(): void;
    /** Go to the payment once it settles. It never rejects. */
    checkoutStarted(): Promise<void>;
    track(name: string): void;
    context(options: { store?: string; mode?: "delivery" | "pickup" | "table" }): void;
    on<K extends keyof MarketingEventDetails>(name: K, handler: (detail: MarketingEventDetails[K], event: CustomEvent<MarketingEventDetails[K]>) => void): () => void;
    destroy(): void;
}

export interface VoucherlyMarketingStatic {
    version: string;
    /** Never throws: with a secret or invalid key it logs an error and returns an instance that does nothing. A second call returns the same instance. */
    init(publishableKey: string, options?: MarketingInitOptions): VoucherlyMarketingInstance;
}

export interface MarketingOfferReference {
    offer: string;
    funnel: string;
    node: string;
}

export interface MarketingProductReference extends MarketingOfferReference {
    /** The site's code of the product, or its `prod_` id when it has none. */
    product: string;
    productId: string;
}

/** The site answers with `resolve(true)` when it did it; no answer within 8 seconds counts as a failure. */
export interface MarketingHostAnswer {
    resolve(result: boolean): void;
}

export interface MarketingEventDetails {
    ready: { version: string };
    "offer-show": MarketingOfferReference & { version: number; upsell: boolean; format: string; defer(promise: Promise<unknown>): void };
    "offer-shown": MarketingOfferReference & { version: number; upsell: boolean };
    "offer-exit": MarketingOfferReference & { version: number; upsell: boolean; exit: string; element: string };
    /** A form saved by the server. */
    submitted: { funnel: string; node: string; version: number };
    navigate: { url: string; offer?: string };
    "identity-rejected": Record<string, never>;
    error: { code: string; status?: number };
    "add-to-cart": MarketingProductReference & MarketingHostAnswer & { quantity: number };
    "open-product": MarketingProductReference;
    "set-quantity": MarketingProductReference & MarketingHostAnswer & { quantity: number };
    "product-info": MarketingProductReference & { resolve(): void };
    "apply-coupon": MarketingOfferReference & MarketingHostAnswer & { code: string };
    "remove-coupon": MarketingHostAnswer & { code: string; offer: string };
}

declare global {
    interface Window {
        VoucherlyMarketing?: VoucherlyMarketingStatic;
    }

    interface WindowEventMap {
        "voucherly:ready": CustomEvent<MarketingEventDetails["ready"]>;
        "voucherly:offer-show": CustomEvent<MarketingEventDetails["offer-show"]>;
        "voucherly:offer-shown": CustomEvent<MarketingEventDetails["offer-shown"]>;
        "voucherly:offer-exit": CustomEvent<MarketingEventDetails["offer-exit"]>;
        "voucherly:submitted": CustomEvent<MarketingEventDetails["submitted"]>;
        "voucherly:navigate": CustomEvent<MarketingEventDetails["navigate"]>;
        "voucherly:identity-rejected": CustomEvent<MarketingEventDetails["identity-rejected"]>;
        "voucherly:error": CustomEvent<MarketingEventDetails["error"]>;
        "voucherly:add-to-cart": CustomEvent<MarketingEventDetails["add-to-cart"]>;
        "voucherly:open-product": CustomEvent<MarketingEventDetails["open-product"]>;
        "voucherly:set-quantity": CustomEvent<MarketingEventDetails["set-quantity"]>;
        "voucherly:product-info": CustomEvent<MarketingEventDetails["product-info"]>;
        "voucherly:apply-coupon": CustomEvent<MarketingEventDetails["apply-coupon"]>;
        "voucherly:remove-coupon": CustomEvent<MarketingEventDetails["remove-coupon"]>;
    }
}

/**
 * Loads the Marketing plugin and resolves with the `VoucherlyMarketing` global once it is available.
 * The script is injected once, on the first call; later calls share the same promise.
 * Resolves with `null` outside a browser, so it is safe to call during server-side rendering.
 */
export function loadVoucherlyMarketing(options: LoadVoucherlyMarketingOptions = {}): Promise<VoucherlyMarketingStatic | null> {
    return loadGlobal(options.scriptUrl || VOUCHERLY_MARKETING_URL, () => window.VoucherlyMarketing, "the Voucherly Marketing plugin", "VoucherlyMarketing");
}
