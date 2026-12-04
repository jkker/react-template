/**
 * Tooling script that uses zx for CLI
 *
 * @remarks
 *
 *   Use `node scripts/hello-world.ts` to run this script directly (node >= 24).
 * @see https://google.github.io/zx
 */
import { $ } from 'zx'

await $`echo "Hello, World!"`.verbose()
