// how much bigger it is than it thinks. By itself, because the words of the shore are read by tests with no page around them
export const zoomed = (e) => e.currentCSSZoom || +getComputedStyle(e).zoom || 1;
