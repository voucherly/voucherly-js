# Changelog

## 2.3.0

- `Voucherly.canMakePayment({ publicKey })` tells which wallets this browser can pay with, as `{ applePay, googlePay }`, before any payment exists. A shop calls it to show its own Google Pay or Apple Pay row only where it works, for example from `canMakePayment` of a WooCommerce Blocks payment method. Both are `false` when the check does not answer within 5 seconds.
- `Voucherly.initFiscalDocuments(options, { appearance })` renders the fiscal documents element: the receipt's email and the invoice request of the payment, as the merchant set them in Voucherly, with the `billingDetails` you sent already in the fields for the customer to correct. While the merchant requires something the payment lacks, the Payment Component and the Express stay locked, wallets included, `submit()` answers `locked`, and `onLockedAttempt` reports `blockedBy: "fiscalDocuments"`; saving unlocks them without reloading your page. `onReady({ blocker, complete, empty })` and `onChange({ blocker, complete })` tell your page what is still missing.
- `onMethodChange({ paymentGatewayId, paymentGatewayMethodCode, ownButton })` tells your page which method the customer chose. `showProviderButtons: true` shows the provider's own pay button, such as PayPal's, even with `showSubmitButton: false`: hide your pay button while `ownButton` is `true`, the customer pays from that one.
- The Express Checkout Component calls `onReady({ height, empty })` once its buttons are drawn, with their real height, instead of as soon as it loads. `empty: true` says it has nothing to show on this device, and its iframe then takes 0px: `onResize(0)` resizes the iframe too.

## 2.2.0

- `paymentGateways.allowed` offers only what it names, so a shop can give each gateway its own row at checkout and mount the component for that row alone. An entry is a gateway `id` of `GET /v1/payment_gateways` (`STRIPE`), one of its modalities (`STRIPE:cards`, by the `code` of `include=Methods`), or a type (`MealVoucher` for one row with every meal voucher). The limit holds after a part is paid too, so the customer pays the rest from another row of your checkout. `configure` changes it on the same payment, and `null` lifts it. A component limited to one row opens it.
- `layout.header` drops the name, logo and fold of the only row or group left, for a shop whose own checkout row names it. `auto`, the default, does it when `paymentGateways.allowed` leaves one row or only the meal vouchers.
- `Voucherly.getMealVoucherSummary()`, and `mealVoucherSummary` of the ready event, give how much the meal vouchers can still pay, to show it in your own row.
- `locked` reaches the Google Pay and Apple Pay buttons of the Payment Component too.
- The saved payment methods move under `paymentGateways.savedPaymentMethods`, with what the component offers: `remove`, which was `savedPaymentMethods.remove`, and two new keys, each `"auto" | "never"`. The old top-level `savedPaymentMethods` is no longer read.
  - `show: "never"` leaves the saved methods out, for a checkout that lists them itself and pays the chosen one with `Voucherly.submit({ customerPaymentMethodId })`.
  - `save: "never"` hides the offer to save a new card or account, for a guest your site will not recognise next time.
- Each key of `paymentGateways.voucherlyCustoms` is now an object: `wallet: { show, topUp }`, `prepaid: { show }` and, in the Payment Component, `manual: { show }`, each `"auto" | "never"`. `wallet.topUp` replaces the top-level `walletTopUp`, which is no longer read.
- `onWalletClick` and `onWalletConfirm`, for a Google Pay or Apple Pay button in place of your own place-order button. `onWalletClick` checks your form before the wallet's sheet opens, within a second; `onWalletConfirm` creates your order once the customer approved, before anything is charged, and a rejection charges nothing and shows its message in the sheet.
- `Voucherly.submit({ customerPaymentMethodId })` pays the component's payment with a saved method the customer chose in your own checkout, such as the saved cards of your platform listed above the payment methods. The component must be mounted, even hidden; a card whose bank asks for 3D Secure is declined and reported through `onPaymentError`.
- `Voucherly.paymentMessages` also shows HeyLight and Floa, with their official widgets. A Content Security Policy needs, for HeyLight, `upstream.heidipay.com` in `script-src`, `connect-src`, `font-src` and `frame-src`, `fonts.googleapis.com` in `style-src`, `fonts.gstatic.com` in `font-src`, `storage.googleapis.com` in `img-src`, and `'unsafe-inline'` in `script-src` and `style-src`, because its message carries inline scripts and an inline click handler. For Floa it needs `widget.floa.com` in `script-src` and `img-src`, and `'unsafe-inline'` in `style-src`.
- `Voucherly.paymentMessages` also shows Younited Pay. Younited has no widget of its own, so the box is drawn by Voucherly with Younited's figures: up to five durations, the representative example and a dialog with the full figures. It loads nothing from Younited and needs no Content Security Policy change.

## 2.1.1

The Payment Component is drawn in your page instead of an iframe; the integration does not change.

- `ReadyEvent.height` comes only from the Express Checkout Component, which stays in an iframe. The Payment Component takes its height in your page by itself, and `onResize` still reports it once it settles.
- Your page's CSS does not reach the component, custom properties and the font size of your `html` included: `appearance.variables.fontSize` still scales the whole component.
- `configure` merges `appearance.variables` key by key, as it does `paymentGateways`: a call that passes only `fontSize` keeps the `colorPrimary` set before, and an empty value goes back to the merchant's branding.
- The Express Checkout Component no longer fails on a page where the customer has personal credit or a prepaid quota.
- A Content Security Policy needs `js.voucherly.it` and `checkout.voucherly.it` in `script-src`, `checkout.voucherly.it` in `connect-src`, `frame-src` and `font-src`, and the hosts of the payment providers you use, whose SDKs now run in your page.

## 2.1.0

The Payment Component in its final shape, instalment messages, and the Voucherly Marketing plugin.

- `paymentGateways`, the same option on both components, says which gateways a component offers, each `"auto" | "never"` and `auto` by default: `wallets.applePay` and `wallets.googlePay`; `voucherlyCustoms.wallet` (personal credit), `voucherlyCustoms.prepaid` and, on the Payment Component only, `voucherlyCustoms.manual`, the merchant's manual methods such as cash at the counter. It replaces `wallets` of the Payment Component and `paymentMethods` of the Express Checkout Component.
- On the Express Checkout Component, `auto` shows personal credit and prepaid quota only when they cover the whole remaining amount; `always` is gone, and a partial payment stays in the Payment Component.
- `layout` of the Payment Component, read when it is mounted: `"auto"` (the default) or `"list"`, or an object with `type`, `radios` (`auto`, `always`, `never`, `if_multiple`), `paymentGatewayLogoPosition` (`start`, `end`) and `visibleItemsCount` (`4` by default, `0` shows every method).
- `walletTopUp` and `savedPaymentMethods.remove` on the Payment Component, `"auto" | "never"`, for topping up personal credit and removing a saved payment method.
- `locked` on the Payment Component and the `onLockedAttempt` callback: while `locked` is `true` no payment starts from the component, wallets included, and the callback tells your page the customer tried, so it can show what is still missing.
- The `onProcessing` callback, on both components: `{ processing: true }` once the customer approves Google Pay or Apple Pay in the wallet's own sheet, `{ processing: false }` if that payment ends without leaving the page. Your own pay button can wait with it.
- `Voucherly.submit()` returns a promise of `{ status }`, settled when the component has handled the submission: `done`, `no_method`, `locked` or `unanswered`.
- The components start from the merchant's branding, and `appearance.variables` override it. `fontSize` sets the root size of the component and scales all of it.
- Types for `Voucherly.paymentMessages({ publicKey, container, amount, currency })`, which shows the official message of each instalment gateway the merchant has active — PayPal Pay Later, Klarna, Scalapay — and returns `update({ amount })` and `destroy()`.
- A Content Security Policy needs `api.voucherly.it` in `connect-src`, and the hosts of the providers the merchant uses: `*.paypal.com` and `*.paypalobjects.com` for PayPal, `js.klarna.com` in `script-src` and `https://*.klarna.com` in `frame-src` for Klarna, `cdn.scalapay.com` for Scalapay.
- A second entry point, `@voucherly/voucherly-js/marketing`, with `loadVoucherlyMarketing()`: it injects `https://js.voucherly.it/marketing/v1/voucherly-marketing.js` once and resolves with the `VoucherlyMarketing` global. `loadVoucherly()` is unchanged.
- Types for `VoucherlyMarketing.init(publishableKey, { pages, locale, user })` and its instance: `page`, `consent`, `identify`, `values`, `cart`, `cartOpened`, `checkoutStarted`, `track`, `context`, `sessionId`, `on` and `destroy`.
- Types for the `voucherly:*` events on `window`, among them `voucherly:add-to-cart`, `voucherly:set-quantity`, `voucherly:apply-coupon` and `voucherly:remove-coupon`, which the site answers with `detail.resolve(result)`.
- The Marketing plugin needs `js.voucherly.it` in `script-src` and `api.voucherly.it` in `connect-src` of a Content Security Policy.

## 2.0.1

Voucherly.js moved to its own host.

- `loadVoucherly()` injects `https://js.voucherly.it/embed/v1/voucherly.js`. The script, its API and the iframe served by `checkout.voucherly.it` are unchanged.
- A Content Security Policy needs `js.voucherly.it` in `script-src`; `frame-src` and `connect-src` stay on `checkout.voucherly.it`.

## 2.0.0

First release of the Voucherly.js loader.

- `loadVoucherly()` injects `https://checkout.voucherly.it/embed/v1/voucherly.js` once and resolves with the `Voucherly` global.
- TypeScript types for `Voucherly.init`, `Voucherly.initExpress`, their options and the events they raise.
- Types for the popup mode of the Payment Component: `Voucherly.init({ displayMode: "popup", … })` with `overlay`, `onPopupOpened` and `onPopupClosed`, and `Voucherly.submit()` opening the popup.
- `redirect` on both components, `always` by default or `if_required`, and the `redirect_url_missing` error code.
- ESM and CommonJS builds, no runtime dependencies.
