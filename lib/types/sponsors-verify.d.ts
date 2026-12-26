/**
 * Schema validation, SVG/image checks, Beijing-time expiry, and pure Ed25519
 * signature verification for dynamic sponsor payloads (Spec v1.0 §3, §4).
 *
 * Pure module: performs zero network requests and zero filesystem I/O.
 */
export declare const SPONSORS_SCHEMA_ID = "dsh-market/sponsors/v1";
export declare const SPONSORS_SIG_PREFIX: Buffer<ArrayBuffer>;
export declare const MIN_REVISION = 1;
export declare const MAX_REVISION = 2147483647;
export declare const MIN_APPLY_PERCENT = 0;
export declare const MAX_APPLY_PERCENT = 100;
export declare const MAX_PAYLOAD_BYTES: number;
export declare const MAX_IMAGE_DATA_URL_LENGTH = 32800;
export declare const MAX_IMAGE_DECODED_BYTES: number;
export declare const MAX_SPONSORS_PER_LIST = 12;
export declare const MAX_PINNED_PER_LIST = 8;
export declare const MIN_PINNED_ITEM_LENGTH = 1;
export declare const MAX_PINNED_ITEM_LENGTH = 512;
export declare const MAX_PLUGINS_PER_SPONSOR = 5;
export declare const MIN_PLUGIN_ITEM_LENGTH = 1;
export declare const MAX_PLUGIN_ITEM_LENGTH = 214;
export declare const MAX_URL_LENGTH = 512;
export declare const MIN_MARK_WIDTH = 16;
export declare const MAX_MARK_WIDTH = 160;
export declare const MAX_REVOKED_KEYS = 8;
export declare const MAX_CANARY_WINDOW_MS: number;
export declare const MAX_NAME_GRAPHEMES = 24;
export declare const MAX_SCOPE_ZH_GRAPHEMES = 40;
export declare const MAX_SCOPE_EN_GRAPHEMES = 64;
export type SponsorLabel = {
    zh: string;
    en: string;
    [locale: string]: string;
};
export interface VerifiedSponsor {
    id: string;
    name: SponsorLabel;
    scope: SponsorLabel;
    url: string;
    pluginUrl: string;
    plugins: string[];
    mark: string;
    markDark?: string;
    markWidth?: number;
    pluginLogo?: string;
    until: string | null;
}
export interface VerifiedSponsorList {
    sponsors: VerifiedSponsor[];
    pinned: string[];
}
export interface VerifiedCanaryList extends VerifiedSponsorList {
    rolloutId: string;
    percent: number;
    until: string;
}
export interface VerifiedSponsorsPayload {
    schema: typeof SPONSORS_SCHEMA_ID;
    revision: number;
    issuedAt: string;
    control: {
        applyPercent: number;
    };
    revokedKeys: string[];
    stable: VerifiedSponsorList;
    canary: VerifiedCanaryList | null;
}
export interface SponsorsSignature {
    alg: 'ed25519';
    keyId: string;
    sig: string;
}
export type ValidationResult<T> = {
    ok: true;
    value: T;
} | {
    ok: false;
    error: string;
};
export declare const ID_RE: RegExp;
export declare const KEY_ID_RE: RegExp;
export declare const ROLLOUT_ID_RE: RegExp;
/**
 * Exact millisecond timestamp when a sponsor's `until` date ("YYYY-MM-DD")
 * expires: 23:59:59.999 Asia/Shanghai (exclusive bound = next day 00:00+08:00,
 * i.e. 16:00:00.000Z of that date).
 */
export declare function sponsorEndsAt(until: string): number;
/** Whether a sponsor with `until` is active at `now` (epoch ms). */
export declare function isSponsorActive(until: string | null, now?: number): boolean;
export declare function stripControlAndBidi(text: string): string;
export declare function countGraphemes(text: string): number;
/**
 * Check SVG text against forbidden active/external constructs per Spec §3.3.
 * Checks the raw unstripped input first (preventing CDATA/comment smuggling
 * such as `<![CDATA[<!--]]><script>...</script><![CDATA[-->]]>`), then strips
 * XML comments and re-checks the cleaned output so comment-splitting attacks
 * (`<scr<!--x-->ipt>`) are also rejected.
 */
export declare function sanitizeSvgText(svgText: string): ValidationResult<string>;
export declare function validateDataImage(value: unknown, field: string): ValidationResult<string>;
export declare function validateSponsorUrl(value: unknown, field: string): ValidationResult<{
    href: string;
    hostname: string;
}>;
export declare function isSameHostOrSubdomain(pluginHost: string, urlHost: string): boolean;
/**
 * Strictly validate and normalize a dynamic sponsors payload (from Buffer,
 * UTF-8 JSON string, or already-parsed object). Unknown fields are ignored.
 */
export declare function validateSponsorsPayload(input: Buffer | Uint8Array | string | unknown): ValidationResult<VerifiedSponsorsPayload>;
export declare function parseSponsorsSignature(input: Buffer | Uint8Array | string | unknown): ValidationResult<SponsorsSignature>;
/**
 * Verify an Ed25519 signature over `dsh-market/sponsors/v1\0` + `rawBytes`
 * using the supplied keyring (trying `sig.keyId` first, then any other
 * non-revoked key in `keyring`). Pure crypto, no network or disk I/O.
 */
export declare function verifySponsorsSignature(rawBytes: Buffer | Uint8Array, signature: unknown, keyring: Readonly<Record<string, string>>, revokedKeys?: readonly string[]): ValidationResult<{
    keyId: string;
}>;
export interface PayloadAcceptanceState {
    currentRevision?: number;
    currentRawBytes?: Buffer;
    currentKeyId?: string;
    revokedKeys?: readonly string[];
}
export interface AcceptedPayload {
    payload: VerifiedSponsorsPayload;
    keyId: string;
    revokedKeys: string[];
    bypassedRevision: boolean;
}
/**
 * Pure verification + anti-rollback + key-revocation check (§4.2, §4.4, R3).
 *
 * - Verifies signature against unrevoked keys in `keyring`.
 * - Strictly validates the JSON payload.
 * - Rejects a key revoking itself (must be signed by another trusted key).
 * - If signed by an unrevoked key and revokes `state.currentKeyId`, bypasses
 *   the monotonic revision check so emergency recovery works even if a leaked
 *   key signed a huge revision.
 * - Otherwise rejects `revision < currentRevision`, and rejects
 *   `revision === currentRevision` when `rawBytes` differ (R3).
 */
export declare function verifySignedSponsorsPayload(rawBytes: Buffer | Uint8Array, signature: unknown, keyring: Readonly<Record<string, string>>, state?: PayloadAcceptanceState): ValidationResult<AcceptedPayload>;
