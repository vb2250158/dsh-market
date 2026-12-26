/**
 * Local-only random rollout seed and deterministic HMAC-SHA256 bucketing
 * (Spec v1.0 §5.1, §5.2).
 *
 * Privacy invariants:
 * - Stored in `<DSH_HOME>/dsh-market/sponsors-rollout.json` (mode 0600).
 * - Completely independent from `telemetry.json`'s `id`.
 * - Never transmitted over the network and never returned in any HTTP response.
 * - If `<DSH_HOME>` is read-only / unwritable, returns `null` without creating
 *   an ephemeral in-memory seed (so the machine never flips groups across boots).
 */
import { chmodSync, linkSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
export interface RolloutSeedFs {
    readFileSync: typeof readFileSync;
    writeFileSync: typeof writeFileSync;
    mkdirSync: typeof mkdirSync;
    linkSync: typeof linkSync;
    unlinkSync: typeof unlinkSync;
    renameSync: typeof renameSync;
    chmodSync: typeof chmodSync;
}
export declare function rolloutSeedFile(home?: string): string;
export interface ReadOrCreateSeedOptions {
    file?: string;
    home?: string;
    fs?: Partial<RolloutSeedFs>;
    now?: () => number;
}
/**
 * Read the local 32-byte rollout seed, or create it atomically and exclusively.
 * Returns `null` if `<DSH_HOME>` is read-only / inaccessible (never synthesizes
 * an in-memory fallback seed).
 */
export declare function readOrCreateSeed(options?: ReadOrCreateSeedOptions): Buffer | null;
/**
 * Deterministic bucket 0–99 for `(seed, rolloutId)`.
 * Same `(seed, rolloutId)` is always identical; changing `rolloutId` shuffles
 * independently.
 */
export declare function rolloutBucket(seed: Buffer, rolloutId: string): number;
/**
 * Whether this machine falls inside `percent` (0–100) for `rolloutId`.
 * Monotonic in `percent` for a fixed `rolloutId`. When `seed === null`
 * (read-only DSH_HOME), only `percent >= 100` matches.
 */
export declare function inRollout(seed: Buffer | null, rolloutId: string, percent: number): boolean;
