/**
 * Get the scroll position of given element
 * @method getScroll
 * @memberof axe.utils
 * @param {Element} elm
 * @param {buffer} (Optional) allowed negligence in overflow
 * @returns {Object | undefined}
 */
export default function getScroll(elm, buffer) {
  // assigned in the body rather than as a default parameter: default
  // parameters are excluded from fn.length, which memoize uses to decide how
  // many arguments to cache on, so `buffer` would be left out of the key
  buffer ??= 0;

  // only elements can scroll (and have a computed style)
  if (elm.nodeType !== 1) {
    return;
  }

  // check the computed style first: most elements cannot scroll, and
  // reading the scroll and client sizes is much slower
  const style = window.getComputedStyle(elm);
  const scrollableX = isScrollable(style, 'overflow-x');
  const scrollableY = isScrollable(style, 'overflow-y');
  if (!scrollableX && !scrollableY) {
    return;
  }

  /**
   * check direction of `overflow` and `scrollable`
   */
  const overflowX = scrollableX && elm.scrollWidth > elm.clientWidth + buffer;
  const overflowY = scrollableY && elm.scrollHeight > elm.clientHeight + buffer;
  if (!overflowX && !overflowY) {
    return;
  }

  return {
    elm,
    top: elm.scrollTop,
    left: elm.scrollLeft
  };
}

function isScrollable(style, prop) {
  const overflowProp = style.getPropertyValue(prop);
  return ['scroll', 'auto'].includes(overflowProp);
}
