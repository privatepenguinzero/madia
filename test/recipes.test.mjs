// Every style × leaven × yeast type × 17 setpoints in 5 languages: valid plans, consistent sums and
// timelines, out-of-range inputs blocked, the user's own teglia dose (scripts/audit-recipes.mjs).
import { test } from 'node:test';

test('recipe audit', async () => { await import('../scripts/audit-recipes.mjs'); });
