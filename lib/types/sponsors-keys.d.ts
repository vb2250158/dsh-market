/**
 * Built-in Ed25519 public keys for verifying signed dynamic sponsor payloads
 * (Spec v1.0 §4.2, §4.3, §4.4).
 *
 * Production keys:
 * - k1: signing private key stored in GitHub Actions protected environment
 *   `sponsors-release` (never in repo).
 * - k2: offline backup key for rotation/recovery (never in repo).
 *
 * If a test or custom keyring only contains non-PEM placeholder sentinels,
 * `hasRealSponsorPublicKeys()` returns false so the remote loader safely skips
 * outbound fetches and the verifier safely rejects signatures without ever
 * impacting the main market.
 */
export declare const DEFAULT_SPONSOR_PUBLIC_KEYS: Readonly<Record<string, string>>;
/** True when `pem` looks like a real SPKI PEM public key rather than a placeholder sentinel. */
export declare function isRealPublicKeyPem(pem: string | undefined): boolean;
/** Active keyring (defaults to built-in keys; overridable in unit tests). */
export declare function getSponsorPublicKeys(): Readonly<Record<string, string>>;
/** True if at least one non-placeholder public key is configured in `keyring`. */
export declare function hasRealSponsorPublicKeys(keyring?: Readonly<Record<string, string>>): boolean;
/** Test hook to inject ephemeral Ed25519 public keys (pass `null` to restore defaults). */
export declare function setSponsorPublicKeysForTests(keys: Readonly<Record<string, string>> | null): void;
