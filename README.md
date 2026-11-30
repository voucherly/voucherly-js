# Voucherly.js loader

[![npm](https://img.shields.io/npm/v/@voucherly/voucherly-js.svg)](https://www.npmjs.com/package/@voucherly/voucherly-js)
[![Publish](https://github.com/voucherly/voucherly-js/actions/workflows/publish.yml/badge.svg)](https://github.com/voucherly/voucherly-js/actions/workflows/publish.yml)

Loader and TypeScript types for **Voucherly.js**, the library that renders [Voucherly Components](https://docs.voucherly.it/en/guides/online-payments/components/) — a payment form embedded in your own checkout page, with cards, meal vouchers, Apple Pay, Google Pay and every other payment method of your [Voucherly](https://voucherly.it) account.

This package does not contain Voucherly.js. It injects `https://js.voucherly.it/embed/v1/voucherly.js` into the page and resolves with the `Voucherly` global, so your integration always runs the current version of the library. Voucherly.js must be loaded from `js.voucherly.it`: do not bundle it and do not host a copy.

## Installation

```sh
npm install @voucherly/voucherly-js
```

## Usage

```js
import { loadVoucherly } from "@voucherly/voucherly-js";

const voucherly = await loadVoucherly();

voucherly.init({
    publicKey: "pk_live_…",
    paymentId: "pay_…",
    containerId: "voucherly-payment",
    redirect: "if_required",
    onPaymentComplete: function (event) {
        // Confirm the outcome from your server before fulfilling the order.
    },
});
```

By default, once the Payment closes, Voucherly.js sends your page to the `redirectOkUrl` or `redirectKoUrl` of the Payment. With `redirect: "if_required"` your page stays where it is and the outcome reaches `onPaymentComplete` and `onPaymentError`.

`loadVoucherly()` injects the script once; later calls share the same promise. It resolves with `null` when there is no `window`, so it is safe to call during server-side rendering. The `paymentId` comes from a Payment created on your server with your secret key: see the [integration guide](https://docs.voucherly.it/en/guides/online-payments/components/).

The same library is also available with a plain script tag, without this package:

```html
<script src="https://js.voucherly.it/embed/v1/voucherly.js"></script>
```

## Voucherly Marketing

The same package loads the Voucherly Marketing plugin, which shows the popups of your funnels on your own site, from its second entry point:

```js
import { loadVoucherlyMarketing } from "@voucherly/voucherly-js/marketing";

const VoucherlyMarketing = await loadVoucherlyMarketing();
const marketing = VoucherlyMarketing.init("pk_live_…");

marketing.cart({ lines: [{ product: "prod_…", quantity: 2, price: 850 }], coupons: [] });

payButton.addEventListener("click", async () => {
    await marketing.checkoutStarted();
    goToPayment();
});
```

`init()` never throws, and a second call returns the same instance. The plugin declares every page by itself; your site passes the whole cart at every change, and answers the `voucherly:add-to-cart`, `voucherly:set-quantity`, `voucherly:apply-coupon` and `voucherly:remove-coupon` events on `window` with `event.detail.resolve(result)`. A logged-in user is passed as `{ id, hash }`, where the hash is computed on your server: never put the identity secret of your site in the page. See the [Marketing plugin reference](https://docs.voucherly.it/en/guides/products/marketing/plugin/).

## Versioning

Each major version of this package loads one version of Voucherly.js, identified by the version segment of its path. The two numbers are independent: the table is the mapping.

| `@voucherly/voucherly-js` | Voucherly.js |
| --- | --- |
| `2.x` | `https://js.voucherly.it/embed/v1/voucherly.js`; from 2.2.0, `https://js.voucherly.it/marketing/v1/voucherly-marketing.js` too |

Voucherly.js receives backward-compatible updates on the same path, without any change to your integration or to this package. An incompatible change ships on a new path (`/embed/v2/`) together with a new major of this package that loads it, and the previous path keeps working.

## Documentation

- [Voucherly Components guide](https://docs.voucherly.it/en/guides/online-payments/components/)
- [Voucherly.js reference](https://docs.voucherly.it/en/guides/online-payments/components/reference/)
- [Marketing plugin reference](https://docs.voucherly.it/en/guides/products/marketing/plugin/)

## Development

This repository is a read-only mirror of the `src/Web/voucherly-js/` folder of the Voucherly platform repository, pushed on every merge. Issues are welcome here; changes land through the platform repository and reach npm through the Publish workflow of this mirror.

```sh
npm ci
npm run typecheck
npm run build
```

For any request, bug or comment, [open an issue](https://github.com/voucherly/voucherly-js/issues/new).
