(() => {
  const info = Object.freeze({ product: 'family-island', version: '1.3.0', channel: '最终网页版' });
  if (typeof module === 'object' && module.exports) module.exports = info;
  else globalThis.FAMILY_RELEASE = info;
})();
