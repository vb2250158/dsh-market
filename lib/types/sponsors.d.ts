/**
 * Dynamic sponsors loader, disk cache, four-layer kill-switch/circuit breaker,
 * effective-list resolution, background refresh scheduler, and Phase 2
 * first-paint 300ms budget / late follow-up support
 * (Spec v1.0 §4, §5, §6, §7.1, §7.2, §8).
 *
 * Timing:
 * - Background refresh: 30s after startup, every 6h, and on page open when
 *   cache is older than 30m.
 * - First-paint budget: `/dsh-market/registry` page 0 starts refresh in
 *   parallel with catalog load and waits at most 300ms from request start
 *   (never waits when catalog fails with 502 or `policy.sponsors === false`).
 * - Late follow-up: `GET /dsh-market/sponsors?after=&have=` shares the inflight
 *   refresh up to 12s and answers 200 only when `effectiveHash` changed.
 * - Zero privacy leakage: GET only, no cookies, no `.npmrc` Authorization, no
 *   query params/user IDs, fixed `User-Agent: dsh-market`; rollout seed/bucket
 *   never leaves this host.
 */
import { marketFetch } from './net.ts';
import { type Policy } from './policy.ts';
import { type VerifiedSponsor, type VerifiedSponsorsPayload } from './sponsors-verify.ts';
/** Gate ①: compile-time master switch for remote sponsor fetching (§6). */
export declare const REMOTE_SPONSORS_ENABLED = true;
export declare const FEATURE_ROLLOUT_ID = "feature:remote-sponsors-v1";
export declare const SPONSORS_NPM_PACKAGE = "dsh-market-sponsors";
export declare const SPONSORS_ORIGIN_BASE = "https://dshmarket.com";
export declare const SPONSORS_FETCH_TIMEOUT_MS = 8000;
export declare const SPONSORS_FETCH_RETRIES = 2;
export declare const SPONSORS_START_DELAY_MS = 30000;
export declare const SPONSORS_RECHECK_MS: number;
export declare const SPONSORS_OPEN_STALE_MS: number;
export declare const SPONSORS_BREAKER_THRESHOLD = 3;
export declare const SPONSORS_FAILURE_PAUSE_MS: number;
export declare const SPONSORS_FAULT_PAUSE_MS: number;
/** Phase 2 (§7.1): max parallel first-paint wait on `/dsh-market/registry` page 0. */
export declare const SPONSORS_FIRST_PAINT_BUDGET_MS = 300;
/** Phase 2 (§7.1): max hang time for `GET /dsh-market/sponsors?after=&have=`. */
export declare const SPONSORS_LATE_WAIT_MAX_MS = 12000;
/** Streaming download caps to prevent memory amplification before validation. */
export declare const SPONSORS_MAX_META_BYTES: number;
export declare const SPONSORS_MAX_TARBALL_BYTES: number;
export declare const SPONSORS_MAX_SIG_BYTES: number;
export interface EffectiveSponsors {
    revision: number;
    variant: 'builtin' | 'stable' | 'canary';
    sponsors: VerifiedSponsor[];
    pinned: string[];
    hash: string;
}
export interface WireSponsors {
    revision: number;
    hash: string;
    list: VerifiedSponsor[];
    pinned: string[];
    /** Present ONLY on `/dsh-market/registry` page 0 when a refresh outlasted the 300ms budget. */
    pending?: true;
}
export interface SponsorsCacheRecord {
    cacheVersion: 1;
    revision: number;
    fetchedAt: string;
    source: 'npm' | 'origin';
    etag?: string;
    rawB64: string;
    sigB64: string;
    keyId: string;
    revokedKeys: string[];
}
export interface SponsorsBreakerState {
    consecutiveFailures: number;
    failurePauseUntil: number;
    faultPauseUntil: number;
}
export interface SponsorsDiagnosticsStatus {
    /** Human-facing list edition number (maps to effective revision; never labelled "revision" in UI). */
    versionNumber: number;
    /** ISO timestamp of last remote update, or null when using the built-in snapshot. */
    updatedAt: string | null;
    /** Active local env override kind, if any. */
    envOverride: 'canary' | 'stable' | 'file' | 'off' | null;
    /** Epoch ms until which remote updates are paused by a local circuit breaker, or null. */
    pausedUntil: number | null;
    /** Reason for active pause ('failures' = 6h fetch/verify breaker, 'fault' = 24h render fault). */
    pauseReason: 'failures' | 'fault' | null;
    /** Hidden by enterprise policy. */
    disabledByPolicy: boolean;
}
export interface ResolveSponsorsContext {
    env?: NodeJS.ProcessEnv;
    seed: Buffer | null;
    now?: number;
    prerelease?: boolean;
    policy?: Pick<Policy, 'sponsors'>;
}
export interface SponsorsRuntimeOptions {
    env?: NodeJS.ProcessEnv;
    now?: () => number;
    version?: string;
    home?: string;
    seedFile?: string;
    policy?: Partial<Policy>;
    fetch?: typeof marketFetch;
    keyring?: Readonly<Record<string, string>>;
    remoteEnabled?: boolean;
    offlineOrPrivateOnly?: boolean;
}
export declare function setSponsorsCacheRootForTests(dir: string | null): void;
export declare function resetSponsorsRuntimeForTests(): void;
export declare function sponsorsCacheDir(home?: string): string;
export declare function sponsorsCacheFile(home?: string): string;
export declare function sponsorsRevokedKeysFile(home?: string): string;
export declare function sponsorsBreakerFile(home?: string): string;
/**
 * Canonical 16-hex-char SHA-256 digest of the effective visible list
 * (`{ sponsors, pinned }` only — excludes `revision`, `rolloutId`, `percent`,
 * `canary.until`, and `control`).
 */
export declare function effectiveHash(list: {
    sponsors: readonly VerifiedSponsor[];
    pinned?: readonly string[];
}): string;
export declare function builtinEffective(revisionOverride?: number): EffectiveSponsors;
/**
 * Pure resolution of the effective sponsor list for this machine (Spec §5.3, §5.4).
 *
 * Precedence:
 *   1. Enterprise policy (`policy.sponsors === false`) -> `null`
 *   2. `DSH_MARKET_SPONSORS === '0'` -> built-in snapshot
 *   3. Candidate payload (`p`) evaluated with `DSH_MARKET_SPONSORS_CHANNEL`,
 *      `prerelease`, and HMAC-SHA256 rollout buckets.
 *
 * When a signed payload's `control.applyPercent` excludes this machine (e.g.
 * remote kill switch `applyPercent=0`), the built-in list is returned WITH
 * `payload.revision` preserved so already-open tabs do not ignore the fallback
 * due to monotonic revision checks.
 */
export declare function resolveEffective(payload: VerifiedSponsorsPayload | null, ctx: ResolveSponsorsContext): EffectiveSponsors | null;
/** Remove leftover `.tmp-*` files in `sponsors-cache/` from interrupted writes (§4.5). */
export declare function cleanupSponsorsCacheTemps(home?: string): void;
export interface LoadedCache {
    record: SponsorsCacheRecord;
    payload: VerifiedSponsorsPayload;
    rawBytes: Buffer;
    keyId: string;
    revokedKeys: string[];
}
/**
 * Load the cached raw bytes + signature, re-verify the Ed25519 signature and
 * re-validate the payload schema every time (§4.5, R2). Invalid or tightened-out
 * caches are discarded cleanly so callers fall back to the built-in snapshot.
 */
export declare function loadVerifiedSponsorsCache(options?: {
    home?: string;
    keyring?: Readonly<Record<string, string>>;
}): LoadedCache | null;
export declare function readSponsorsBreaker(home?: string): SponsorsBreakerState;
/**
 * Record a local browser rendering fault caught by `SponsorErrorBoundary` (§6 Gate ③).
 * Disables remote sponsors locally for 24 hours; never sends anything over the network.
 */
export declare function recordSponsorClientFault(options?: {
    home?: string;
    now?: () => number;
}): SponsorsBreakerState;
/**
 * Load and validate a local preview payload from `DSH_MARKET_SPONSORS_FILE`
 * (absolute path only, no network, no signature check, no cache write).
 */
export declare function loadLocalSponsorsFile(filePath: string | undefined): VerifiedSponsorsPayload | null;
/**
 * Why outbound remote sponsor fetching is suppressed right now, or `null` when
 * permitted (Spec §4.1, §6, §8; CI/test gating mirrors `telemetry.ts:70`).
 */
export declare function remoteSponsorsSuppressedBy(options?: SponsorsRuntimeOptions): string | null;
export interface RefreshSponsorsResult {
    status: 'skipped' | 'updated' | 'not-modified' | 'failed';
    reason?: string;
    source?: 'npm' | 'origin';
    revision?: number;
}
/**
 * Perform one background refresh of remote sponsors: npm first, origin fallback,
 * 8s timeout, 2 retries per source, ETag/304, Ed25519 + schema verification,
 * atomic disk cache write, and 3-failure 6h circuit breaker. Never throws.
 */
export declare function refreshRemoteSponsors(options?: SponsorsRuntimeOptions): Promise<RefreshSponsorsResult>;
/**
 * Start the background sponsor refresh schedule (30s after host boot, then
 * every 6 hours). Cleans up leftover `.tmp-*` cache files on start.
 */
export declare function startSponsorsRefresh(options?: SponsorsRuntimeOptions): () => void;
export interface OpenRefreshHandle {
    promise: Promise<RefreshSponsorsResult>;
    isSettled: () => boolean;
}
/**
 * Start (or join) a background refresh when the page opens and the local cache
 * is absent or older than 30 minutes (Spec §7.1). Returns `null` when no
 * network refresh is needed or remote sponsors are suppressed.
 */
export declare function startOpenRefreshIfNeeded(options?: SponsorsRuntimeOptions): OpenRefreshHandle | null;
/**
 * Wait for `handle` up to `remainingMs` (always clearing the timer). Returns
 * `true` if the refresh settled within the budget, or `false` if still pending.
 */
export declare function awaitSponsorsBudget(handle: OpenRefreshHandle, remainingMs: number, signal?: AbortSignal): Promise<boolean>;
/**
 * Called on market page open: triggers a non-blocking background refresh if the
 * cache is absent or older than 30 min.
 */
export declare function maybeRefreshSponsorsOnOpen(options?: SponsorsRuntimeOptions): void;
export interface WaitSponsorsUpdateOptions extends SponsorsRuntimeOptions {
    /** Client's last known revision (`?after=<rev>`). */
    after?: number;
    /** Client's current effective hash (`?have=<hash>`). */
    have?: string;
    /** Override max hang time (capped at `SPONSORS_LATE_WAIT_MAX_MS`). */
    maxWaitMs?: number;
    /** Aborted when the client disconnects before the refresh finishes. */
    signal?: AbortSignal;
}
/**
 * Phase 2 late follow-up (`GET /dsh-market/sponsors?after=<rev>&have=<hash>`, Spec §7.1–§7.2):
 * - Returns `null` (204) when `policy.sponsors === false`.
 * - Shares any inflight refresh promise (or starts one if cache >= 30m stale),
 *   waiting up to 12s (aborting cleanly on client disconnect with no timer leak).
 * - Returns wire sponsors (200, without `pending`) ONLY when the resolved
 *   `effectiveHash` differs from `have` (and `revision >= after` when provided);
 *   same hash (even with a larger revision) returns `null` (204).
 */
export declare function waitForSponsorsUpdate(options?: WaitSponsorsUpdateOptions): Promise<WireSponsors | null>;
export interface LocalSponsorsOptions {
    env?: NodeJS.ProcessEnv;
    now?: number;
    version?: string;
    home?: string;
    seedFile?: string;
    policy?: Partial<Policy>;
    keyring?: Readonly<Record<string, string>>;
    remoteEnabled?: boolean;
    offlineOrPrivateOnly?: boolean;
}
/**
 * Resolve the currently effective sponsor list from local state only (zero
 * network wait):
 *   1. `policy.sponsors === false` -> `null`
 *   2. `DSH_MARKET_SPONSORS=0` -> built-in snapshot
 *   3. `DSH_MARKET_SPONSORS_FILE` -> validated local preview file (no sig check, no cache write)
 *   4. Verified local disk/memory cache if `revision >= BUILTIN_SPONSORS_REVISION`
 *      and remote sponsors are not disabled by policy/breaker/offline-only mode
 *   5. Built-in snapshot
 */
export declare function resolveLocalSponsors(options?: LocalSponsorsOptions): EffectiveSponsors | null;
/** Strip internal fields (`variant`, etc.) before sending to the browser (§7.2). */
export declare function toWireSponsors(effective: EffectiveSponsors | null, options?: {
    pending?: boolean;
}): WireSponsors | undefined;
/** Plain-language-ready status metadata for the collapsed Diagnostics section (§8). */
export declare function getSponsorsDiagnosticsStatus(options?: LocalSponsorsOptions): SponsorsDiagnosticsStatus;
