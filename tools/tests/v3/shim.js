// old test hooks on top of the modular app: __S = state, __apply(id) = quiet preset apply
module.exports = async (ctx) => { await require('./serve.js')(ctx); await ctx.addInitScript(() => {
  Object.defineProperty(window, '__S', { get() { return window.__SJ && window.__SJ.state; }, configurable: true });
  window.__apply = (id) => window.__SJ.applySetupPreset(id, true); }); };
