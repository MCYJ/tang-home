globalThis.document = {
  createElement: () => ({
    getContext: () => ({
      fillRect() {},
      createRadialGradient: () => ({ addColorStop() {} }),
    }),
  }),
};
