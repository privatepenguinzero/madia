// The flour list, from data/flours.json. W, P/L and protein as published by each mill (official: true) or
// by secondary sources (official: false, shown as "indicativo"); est: W estimated from the protein.
// hidden: not listed, still found by id (saved recipes that use it).
import rows from '../../data/flours.json' with { type: 'json' };
export default rows.map(({ w_min, w_max, ...f }) => ({ ...f, w: [w_min, w_max], ...(f.p != null && { p: Number(f.p) }) }));
