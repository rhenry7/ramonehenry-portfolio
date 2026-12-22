/**
 * How much an element is scaled on screen: 1 normally, other values when the
 * desktop is drawn on the 3D monitor. Pointer positions come in screen pixels,
 * so divide by this to get the element's own pixels.
 */
export function scaleOf(el: Element | null | undefined): number {
  if (!(el instanceof HTMLElement) || !el.offsetWidth) return 1;
  const s = el.getBoundingClientRect().width / el.offsetWidth;
  return s > 0 ? s : 1;
}
