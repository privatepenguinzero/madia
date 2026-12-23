// Start-up order. Every module sets itself up in init(); work that needs every module ready
// is queued with afterInit and run by main.js last.
const queue = [];
let done = false;
export function afterInit(fn) { if (done) fn(); else queue.push(fn); }
export function runAfterInit() { done = true; for (const fn of queue.splice(0)) fn(); }
// Fills a module's exported API object, getters included (Object.assign would freeze their value).
export const defineApi = (target, api) => Object.defineProperties(target, Object.getOwnPropertyDescriptors(api));
