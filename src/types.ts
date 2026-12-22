/**
 * Types of the `Voucherly` global exposed by Voucherly.js (https://js.voucherly.it/embed/v1/voucherly.js).
 * Reference: https://docs.voucherly.it/en/guides/online-payments/components/reference/
 */

export type ComponentName = "element" | "express";

export type Visibility = "auto" | "never";

/**
 * What happens to your page once the Payment closes.
 * `always` sends it to the `redirectOkUrl` or `redirectKoUrl` of the Payment, with the outcome in the query string, and the component fails to load with `redirect_url_missing` when the Payment has not both.
 * `if_required` keeps it and reports the outcome to `onPaymentComplete` and `onPaymentError`; it leaves only when a payment method needs a redirect.
 * A Payment already closed when the component is mounted is always reported to the callbacks.
 */
export type RedirectBehavior = "always" | "if_required";

/** Status of a Payment, as returned by the Voucherly API. */
export type PaymentStatus =
    | "Requested"
    | "Paid"
    | "Confirmed"
    | "Refunded"
    | "Cancelled"
    | "Voided"
    | "Expired"
    | "Dropped"
    | "Failed"
    | "ImpossibleRefund"
    | (string & {});

export interface TransactionError {
    code:
        | "Generic"
        | "Cancelled"
        | "NotCompleted"
        | "MissingPaymentMethod"
        | "Declined"
        | "System"
        | (string & {});
    declineErrorCode?: string;
    externalError?: {
        message?: string;
        code?: string;
    };
}

export interface ReadyEvent {
    /** Height of the Express Checkout Component in pixels once its buttons are drawn, already applied to its iframe; later changes come through `onResize`. The Payment Component is drawn in your page and takes its height by itself. */
    height?: number;
    /** Express Checkout Component only: `true` when it has nothing to show on this device, such as Apple Pay alone in Chrome or a payment provider's express that draws no button. Its iframe is then 0px tall. */
    empty?: boolean;
    /** `true` when the component is reloading after the customer came back from a redirect-based payment method. */
    resumed?: boolean;
    /** The Payment Component's, as `Voucherly.getMealVoucherSummary()` returns it. */
    mealVoucherSummary?: MealVoucherSummary | null;
}

/** How much the meal vouchers can still pay, as the header of their group in the Payment Component says it. */
export interface MealVoucherSummary {
    /** In cents. */
    payableAmount: number;
    /** Already paid with meal vouchers, in cents. */
    paidAmount: number;
    /** The sentence the component shows, in Italian, such as `Puoi pagare fino a 12,50 €. Hai già pagato 5,00 €.`. */
    text: string;
}

export interface PaymentCompleteEvent {
    success: true;
    paymentId: string;
    /** Total paid, in cents. */
    amount: number;
    status: PaymentStatus;
}

export interface PaymentErrorEvent {
    success?: false;
    paymentId?: string;
    status?: PaymentStatus;
    /** The error of the failed Transaction, the same object the Voucherly API returns in `transactions[].error`. */
    error?: TransactionError;
    gatewayName?: string;
    message?: string;
    /** Set on a configuration error: the component could not be rendered at all. `popup_blocked` means the browser refused to open the popup. */
    code?:
        | "popup_blocked"
        | "public_key_required"
        | "invalid_public_key"
        | "public_key_tenant_mismatch"
        | "payment_not_found"
        | "merchant_not_active"
        | "redirect_url_missing"
        | (string & {});
}

export interface PaymentPartialCompleteEvent {
    paymentId: string;
    /** Paid so far, in cents. */
    paidAmount: number;
    /** Still to pay, in cents. */
    remainingAmount: number;
    transactionId: string;
    gatewayName?: string;
}

export interface VoucherlyInitOptions {
    /** `inline`, the default, renders the component inside `containerId`. */
    displayMode?: "inline";
    /** Publishable key of your merchant account, `pk_live_…` or `pk_sand_…`. Never a secret key. */
    publicKey: string;
    /** Id of the Payment created server-side, `pay_…`. */
    paymentId: string;
    /** Id of the DOM element the component is rendered into. */
    containerId: string;
    /** Page the customer lands on after a redirect-based payment method. Defaults to the current URL. */
    returnUrl?: string;
    /** Defaults to `always`. */
    redirect?: RedirectBehavior;
    onReady?: (event: ReadyEvent) => void;
    onResize?: (height: number) => void;
    onPaymentComplete?: (event: PaymentCompleteEvent) => void;
    onPaymentError?: (event: PaymentErrorEvent) => void;
    onPaymentPartialComplete?: (event: PaymentPartialCompleteEvent) => void;
    /** Called when a payment method needs a top-level navigation. Defaults to `window.location.href = url`. */
    onRedirect?: (url: string) => void;
    /** Called when the customer tries to pay while the component is `locked`: show what is still missing on your page. */
    onLockedAttempt?: (event: LockedAttemptEvent) => void;
    /** Called when the customer approves Google Pay or Apple Pay in the wallet's own sheet, and again if that payment ends without leaving the page. Let your own pay button wait with it. */
    onProcessing?: (event: ProcessingEvent) => void;
    /** Called when the customer chooses a method, and with `null` ids when none is chosen. While `ownButton` is `true` the component shows the provider's own pay button for it, such as PayPal's: hide your pay button meanwhile, the customer pays from that one. */
    onMethodChange?: (event: MethodChangeEvent) => void;
    /** For a Google Pay or Apple Pay button that stands in for your own place-order button. Called when the customer taps it, before the wallet's sheet opens: return `true`, or a promise of it, within a second to open the sheet. `false`, a rejection or no answer in time keeps it closed. Check your form here, without a server round trip. */
    onWalletClick?: (event: WalletEvent) => boolean | Promise<boolean>;
    /** Called once the customer approved in the wallet's sheet, before anything is charged: create your order and resolve. Reject with an `Error` and nothing is charged: the sheet shows its message. Apple Pay closes the sheet; Google Pay keeps it open, and a new attempt from it calls `onWalletConfirm` again, so creating the order must be safe to repeat. Resolve within 20 seconds. */
    onWalletConfirm?: (event: WalletEvent) => void | Promise<void>;
}

export interface CanMakePaymentOptions {
    /** Publishable key of your merchant account, `pk_live_…` or `pk_sand_…`. Never a secret key. */
    publicKey: string;
}

export interface CanMakePaymentResult {
    applePay: boolean;
    googlePay: boolean;
}

export interface WalletEvent {
    /** `GPAY` and `APLPAY` for Voucherly's own wallets, the gateway id when a payment provider draws them, such as `STRIPE`. */
    paymentGatewayId: string;
    /** Missing when the provider does not say which wallet the customer chose. */
    wallet?: "googlePay" | "applePay";
}

export interface LockedAttemptEvent {
    /** The payment method the customer tried, when there is one. */
    paymentGatewayId?: string;
    /** `fiscalDocuments` when the fiscal documents element stopped the payment: the element already brought the customer to what is missing. Missing when only your own `locked` stopped it. */
    blockedBy?: "fiscalDocuments";
}

/** What the fiscal documents element still needs before a payment can start: the receipt's email, the billing data of the invoice, or nothing. */
export type FiscalDocumentsBlocker = "receipt_email" | "invoice" | "none";

export interface FiscalDocumentsReadyEvent {
    blocker: FiscalDocumentsBlocker;
    /** `true` when nothing stops the payment. */
    complete: boolean;
    /** `true` when the element has nothing to ask, because the merchant issues neither receipt nor invoice on this payment: you can hide its container. */
    empty: boolean;
}

export interface FiscalDocumentsChangeEvent {
    blocker: FiscalDocumentsBlocker;
    complete: boolean;
}

export interface FiscalDocumentsErrorEvent {
    code: string;
}

export interface VoucherlyFiscalDocumentsOptions {
    /** Publishable key of your merchant account, `pk_live_…` or `pk_sand_…`. Never a secret key. */
    publicKey: string;
    /** Id of the Payment the Payment Component pays, `pay_…`. */
    paymentId: string;
    /** Id of the DOM element the element is rendered into, usually above the Payment Component. */
    containerId: string;
    onReady?: (event: FiscalDocumentsReadyEvent) => void;
    /** Called when what stops the payment changes, for example once the customer saves the billing data. */
    onChange?: (event: FiscalDocumentsChangeEvent) => void;
    onResize?: (height: number) => void;
    /** Called when the element cannot be drawn: it then stops no payment, and Voucherly still declines a payment whose invoice lacks its data. */
    onError?: (event: FiscalDocumentsErrorEvent) => void;
}

export interface FiscalDocumentsComponentOptions {
    appearance?: Appearance;
}

export interface ProcessingEvent {
    /** `true` while the approved wallet payment goes on, `false` once it ends on the page, as after an error. A payment that leaves the page sends no `false`. */
    processing: boolean;
}

export interface MethodChangeEvent {
    /** The chosen method's gateway, as in `GET /v1/payment_gateways`; `null` when none is chosen. */
    paymentGatewayId: string | null;
    /** The chosen modality, as the `code` of `include=Methods`, such as `paylater`; `null` for a gateway with one modality or none chosen. */
    paymentGatewayMethodCode: string | null;
    /** `true` while the component shows the provider's own pay button for the chosen method. */
    ownButton: boolean;
}

/** `done` once the attempt is over, whatever its outcome: the callbacks report it. `no_method` when no method is chosen, `locked` while the component is locked, `unanswered` when the component did not answer. */
export type SubmitStatus = "done" | "no_method" | "locked" | "unanswered";

export interface SubmitResult {
    status: SubmitStatus;
}

export interface SubmitOptions {
    /**
     * A saved method the customer chose in your own checkout, as `GET /v1/customers/{id}/payment_methods` lists it: the component pays its payment with it, even when `paymentGateways.allowed` leaves the method's row out.
     * The component must be mounted, hidden or not, and its payment's customer must see that method there; otherwise the status is `no_method`. Not available in popup mode, where the status is `unanswered`.
     * The card is charged without the customer in front of it: a bank that asks for 3D Secure declines, `onPaymentError` reports it, and the customer chooses another method.
     */
    customerPaymentMethodId?: string;
}

/** The Payment Component opened in a popup by `Voucherly.submit()`: your page is never left, and the outcome is read from Voucherly while the popup is open. */
export interface VoucherlyPopupInitOptions {
    displayMode: "popup";
    /** Publishable key of your merchant account, `pk_live_…` or `pk_sand_…`. Never a secret key. */
    publicKey: string;
    /** Id of the Payment created server-side, `pay_…`. */
    paymentId: string;
    /** Dims your page while the popup is open, with buttons to bring the popup back or close it. Defaults to `true`. */
    overlay?: boolean;
    /** Defaults to `always`. */
    redirect?: RedirectBehavior;
    onPaymentComplete?: (event: PaymentCompleteEvent) => void;
    onPaymentError?: (event: PaymentErrorEvent) => void;
    onPaymentPartialComplete?: (event: PaymentPartialCompleteEvent) => void;
    onPopupOpened?: () => void;
    /** The popup window is no longer reachable. It does not mean the payment was abandoned: `onPaymentComplete` can still follow. */
    onPopupClosed?: () => void;
}

/** Each variable overrides the merchant's branding, which the component starts from. `fontSize` is the root size and scales the whole component. */
export interface AppearanceVariables {
    colorPrimary?: string;
    colorPrimaryHover?: string;
    colorPrimaryText?: string;
    colorText?: string;
    colorTextMuted?: string;
    colorBackground?: string;
    colorBorder?: string;
    colorDanger?: string;
    borderRadius?: string;
    fontFamily?: string;
    fontFamilyHeading?: string;
    fontSize?: string;
}

export interface Appearance {
    variables?: AppearanceVariables;
}

/** Apple Pay and Google Pay. `auto` shows a wallet only where the browser can pay with it. */
export interface WalletGateways {
    applePay?: Visibility;
    googlePay?: Visibility;
}

/** A gateway of Voucherly's own. `show` is `auto` by default, which shows it when the merchant has it; `never` leaves it out. */
export interface VoucherlyCustomGateway {
    show?: Visibility;
}

/** The customer's personal credit, the gateway `WALLET`. */
export interface VoucherlyWalletGateway extends VoucherlyCustomGateway {
    /** `auto` lets the customer top up the credit when the merchant allows it; read by the Payment Component only, since the Express offers only to spend. `show: 'never'` takes the top-up away too. Defaults to `auto`. */
    topUp?: Visibility;
}

/** The customer's personal credit and prepaid quota on Voucherly. */
export interface VoucherlyCustomGateways {
    wallet?: VoucherlyWalletGateway;
    prepaid?: VoucherlyCustomGateway;
}

/** Which gateways a component offers. Every one is `auto` by default, which shows it when the merchant has it; `never` leaves it out. */
export interface PaymentGatewaysOptions<TVoucherly extends VoucherlyCustomGateways = VoucherlyCustomGateways> {
    wallets?: WalletGateways;
    voucherlyCustoms?: TVoucherly;
    /** Offers only what it names, also for what remains after a part is paid. An entry is the `id` of a gateway of `GET /v1/payment_gateways` with all its modalities (`STRIPE`, `FAKEVOU`), one of its modalities by the `code` that `include=Methods` returns (`STRIPE:cards`, `SATISPY:digital`), or a type, which takes every row of that type (`MealVoucher`). `null` lifts the limit. A component limited to one row opens it. */
    allowed?: string[] | null;
}

export interface PaymentComponentVoucherlyCustomGateways extends VoucherlyCustomGateways {
    /** The merchant's manual payment methods, such as cash at the counter. */
    manual?: VoucherlyCustomGateway;
}

/** The customer's saved payment methods. Every one is `auto` by default. */
export interface SavedPaymentMethodsOptions {
    /** The group of saved methods. `never` leaves it out, for a checkout that lists them itself: `Voucherly.submit({ customerPaymentMethodId })` still pays the one chosen there. */
    show?: Visibility;
    /** `auto` lets the customer remove a saved payment method from the list. */
    remove?: Visibility;
    /** `auto` offers the customer to save a new card or account for next time. `never` hides the offer: use it for a guest, whose Payment carries no `customerId` your site keeps, so the saved method would never come back to them. Read when a method's form opens. */
    save?: Visibility;
}

export interface PaymentComponentGatewaysOptions extends PaymentGatewaysOptions<PaymentComponentVoucherlyCustomGateways> {
    savedPaymentMethods?: SavedPaymentMethodsOptions;
}

/** `auto` lets Voucherly choose the layout; today it is `list`. */
export type PaymentComponentLayoutType = "auto" | "list";

export interface PaymentComponentLayout {
    /** Defaults to `auto`. */
    type?: PaymentComponentLayoutType;
    /** The radio of every row. `auto` and `always` show it, `if_multiple` only when the component offers more than one method. Defaults to `auto`. */
    radios?: "auto" | "always" | "never" | "if_multiple";
    /** The name, logo and fold of the only row or group left, for a shop whose own row names it already. `auto` drops them when `paymentGateways.allowed` leaves one row, or only the meal vouchers, which keep their rows and lose the fold of their group. `never` drops them whenever that is all that is left, `always` keeps them. Defaults to `auto`. */
    header?: "auto" | "always" | "never";
    /** Where a gateway's logo goes in its row: `start` right after the radio, `end` at the end. Defaults to `end`. */
    paymentGatewayLogoPosition?: "start" | "end";
    /** How many of the other methods show before the row that opens the rest. `0` shows them all. Defaults to `4`. */
    visibleItemsCount?: number;
}

export interface PaymentComponentOptions {
    appearance?: Appearance;
    /** With the Express Checkout Component on the same page, Apple Pay and Google Pay stay in the Express, and so do personal credit and prepaid quota when the Express shows them. */
    paymentGateways?: PaymentComponentGatewaysOptions;
    /** Read when the component is mounted: to change it, mount the component again. Defaults to `auto`. */
    layout?: PaymentComponentLayoutType | PaymentComponentLayout;
    /** Hide the pay button to submit from your own page with `Voucherly.submit()`. Defaults to `true`. */
    showSubmitButton?: boolean;
    /** Show the provider's own pay button, such as PayPal's, in place of the pay button for its method. Defaults to `showSubmitButton`. With `showSubmitButton: false` and this `true`, hide your own pay button while `onMethodChange` says `ownButton`. */
    showProviderButtons?: boolean;
    /** While `true`, no payment starts from the component, wallets included, and `onLockedAttempt` is called instead. Keep it current with `configure({ locked })`, for example until the customer accepts your terms. Defaults to `false`. */
    locked?: boolean;
}

export type WalletButtonType = "buy" | "pay" | "plain" | (string & {});

export interface ExpressComponentOptions {
    appearance?: Appearance;
    /** Height of the wallet buttons in pixels. */
    buttonHeight?: number;
    buttonType?: {
        applePay?: WalletButtonType;
        googlePay?: WalletButtonType;
    };
    /**
     * Whatever the Express Checkout Component shows, the Payment Component on the same page leaves out.
     * `auto` shows personal credit and prepaid quota only when they cover the whole remaining amount: a partial payment stays in the Payment Component.
     */
    paymentGateways?: PaymentGatewaysOptions;
}

export interface PaymentMessagesOptions {
    /** Merchant publishable key (`pk_live_…` / `pk_sand_…`). Never a secret key. */
    publicKey: string;
    /** Where the messages go: a CSS selector or the element itself, close to the price it describes. */
    container: string | HTMLElement;
    /** The price the messages describe, in cents. */
    amount: number;
    /** Defaults to `EUR`. */
    currency?: string;
}

export interface PaymentMessages {
    /** Changes the price; close updates are grouped, so it can follow a field as the customer types. */
    update(options: { amount: number }): void;
    /** Removes the messages from the container. */
    destroy(): void;
}

export interface VoucherlyStatic {
    /**
     * Shows the official message of each instalment gateway the merchant has active — PayPal Pay Later, Klarna, Scalapay, HeyLight, Floa — one under the other, and for Younited Pay, which has no official message, a box Voucherly draws with Younited's figures.
     * The text is the provider's own. Nothing is drawn, and no provider script is loaded, for a gateway the merchant lacks or an amount outside its range.
     */
    paymentMessages(options: PaymentMessagesOptions): PaymentMessages;
    /** Renders the Payment Component. */
    init(options: VoucherlyInitOptions, componentOptions?: PaymentComponentOptions): void;
    /** Prepares the Payment Component in popup mode: `submit()` opens it. */
    init(options: VoucherlyPopupInitOptions): void;
    /** Renders the Express Checkout Component. */
    initExpress(options: VoucherlyInitOptions, componentOptions?: ExpressComponentOptions): void;
    /**
     * Renders the fiscal documents element: the receipt's email and the invoice request of the payment, as the merchant set them in Voucherly, with the `billingDetails` you sent already in the fields for the customer to correct.
     * While the merchant requires something the payment lacks, such as the billing data of an invoice asked for every payment, no payment of the page starts: the Payment Component and the Express stay locked, wallets included, `onLockedAttempt` reports `blockedBy: "fiscalDocuments"`, and `submit()` answers `locked`. Saving unlocks them without reloading your page.
     * Until it is drawn it stops the payments too. It draws nothing, and stops nothing, when the merchant issues neither receipt nor invoice.
     */
    initFiscalDocuments(options: VoucherlyFiscalDocumentsOptions, componentOptions?: FiscalDocumentsComponentOptions): void;
    /**
     * Which wallets this browser can pay with, asked before any payment exists, to show your own Google Pay or Apple Pay row only where it works.
     * It asks the device, not your account: list your rows from `GET /v1/payment_gateways` first. A row that offers both, such as a payment provider's express, works when either is `true`.
     * A payment provider's express also asks the provider's own SDK, which weighs your account with the provider too, so it can still draw nothing where this answers `true`: the Express's `onReady` reports it with `empty: true`.
     * Every call on the page shares one check. Both wallets are `false` when the check does not answer within 5 seconds; the promise rejects only on a missing or invalid `publicKey`.
     */
    canMakePayment(options: CanMakePaymentOptions): Promise<CanMakePaymentResult>;
    /** Sends new component options to one component, or to both when the name is omitted. */
    configure(name: ComponentName, options: PaymentComponentOptions | ExpressComponentOptions): void;
    configure(options: PaymentComponentOptions | ExpressComponentOptions): void;
    /**
     * Submits the Payment Component from your own page, typically with `showSubmitButton: false`.
     * In popup mode it opens the popup, so call it from a user gesture such as the click handler of your pay button, or the browser blocks it.
     * The promise settles when the component has handled the submission, so your button can show it is busy until then.
     */
    submit(options?: SubmitOptions): Promise<SubmitResult>;
    /** How much the meal vouchers can still pay on the Payment Component's payment, to write it in your own row when `layout.header` drops the group's header. `null` before the component is ready, or when the payment has no meal-voucher share. */
    getMealVoucherSummary(): MealVoucherSummary | null;
    /** Removes every component, the fiscal documents element included. */
    destroy(): void;
    destroyComponent(name: ComponentName | "fiscalDocuments"): void;
}

declare global {
    interface Window {
        Voucherly?: VoucherlyStatic;
    }
}
