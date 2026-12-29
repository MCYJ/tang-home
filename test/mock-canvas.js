globalThis.document = {
  createElement: () => ({
    getContext: () => ({
      fillRect() {},
      fillText() {},
      ellipse() {},
      beginPath() {},
      fill() {},
      createRadialGradient: () => ({ addColorStop() {} }),
    }),
  }),
};
