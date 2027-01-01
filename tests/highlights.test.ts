import assert from 'node:assert/strict'
import { pickDiverseTrio } from '../lib/highlights'

const p = (title: string, category: string) => ({ title, category })
const skSerum = p('Skintific Niacinamide 10% Serum', 'serum')
const skCream = p('SKINTIFIC Barrier Cream', 'moisturizer')
const somethinc = p('Somethinc Niacinamide Serum', 'serum')
const azarine = p('Azarine Sunscreen', 'sunscreen')

// Three categories and three brands beat the newest three.
assert.deepEqual(pickDiverseTrio([skSerum, skCream, somethinc, azarine]), [skCream, somethinc, azarine])
// Ties keep the input order; short lists pass through.
assert.deepEqual(pickDiverseTrio([skSerum, skSerum, skSerum, skSerum]).length, 3)
assert.deepEqual(pickDiverseTrio([skSerum, azarine]), [skSerum, azarine])
assert.deepEqual(pickDiverseTrio([]), [])

console.log('highlights tests passed')
