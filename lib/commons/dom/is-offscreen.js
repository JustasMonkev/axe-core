import getComposedParent from './get-composed-parent';
import getScrollOffset from './get-scroll-offset';
import getViewportSize from './get-viewport-size';
import { nodeLookup } from '../../core/utils';
import cache from '../../core/base/cache';
import isFixedPosition from './is-fixed-position';

function noParentScrolled(element, offset) {
  element = getComposedParent(element);
  while (element && element.nodeName.toLowerCase() !== 'html') {
    if (element.scrollTop) {
      offset += element.scrollTop;
      if (offset >= 0) {
        return false;
      }
    }
    element = getComposedParent(element);
  }
  return true;
}

/**
 * Determines if element is off screen
 * @method isOffscreen
 * @memberof axe.commons.dom
 * @instance
 * @param  {Element} element
 * @param {Object} [options]
 * @param {Boolean} [options.isAncestor] If this function is being called on an ancestor of the target node
 * @return {Boolean|undefined}
 */
function isOffscreen(element, { isAncestor } = {}) {
  if (isAncestor) {
    return false;
  }

  const { vNode, domNode } = nodeLookup(element);
  if (!domNode) {
    return undefined;
  }

  // With a virtual tree (i.e. during a run) axe treats the page as static, so
  // the document measurements and the element's rect can come from the cache
  const page = vNode
    ? cache.get('isOffscreen.pageMetrics', getPageMetrics)
    : getPageMetrics();
  const isFixed = isFixedPosition(vNode || domNode);
  const rect = vNode
    ? vNode.boundingClientRect
    : domNode.getBoundingClientRect();
  const coords = isFixed ? rect : toDocumentCoords(rect, page.scrollOffset);

  // Consider 0 height/ width elements at origin visible
  if (coords.top === 0 && coords.bottom === 0) {
    return false;
  }
  if (coords.left === 0 && coords.right === 0) {
    return false;
  }

  if (
    coords.bottom <= 0 &&
    (noParentScrolled(domNode, coords.bottom) ||
      getPosition(vNode, domNode) === 'absolute')
  ) {
    return true;
  }

  const { viewportSize, direction: dir } = page;
  if (isFixed && coords.top >= viewportSize.height) {
    return true; // Positioned below the viewport
  }

  const rightEdge = Math.max(page.scrollWidth, viewportSize.width);
  if ((isFixed || dir === 'rtl') && coords.left >= rightEdge) {
    return true; // Positioned right of the viewport, preventing right scrolling
  }

  if ((isFixed || dir === 'ltr') && coords.right <= 0) {
    return true; // Positioned left of the viewport, preventing left scrolling
  }

  return false;
}

/**
 * Get the document measurements isOffscreen compares elements against.
 * @return {Object}
 */
function getPageMetrics() {
  const docElement = document.documentElement;
  return {
    scrollOffset: getScrollOffset(document),
    viewportSize: getViewportSize(window),
    scrollWidth: docElement.scrollWidth,
    direction: window
      .getComputedStyle(document.body || docElement)
      .getPropertyValue('direction')
  };
}

/**
 * Convert a viewport-relative rect to document coordinates, the same way
 * getElementCoordinates does.
 * @param {DOMRect} rect
 * @param {Object} scrollOffset Document scroll offset (`left` and `top`)
 * @return {Object} `top`, `right`, `bottom` and `left` of the rect
 */
function toDocumentCoords(rect, { left, top }) {
  return {
    top: rect.top + top,
    right: rect.right + left,
    bottom: rect.bottom + top,
    left: rect.left + left
  };
}

/**
 * Get the computed position of an element.
 * @param {VirtualNode} [vNode]
 * @param {Element} domNode
 * @return {String}
 */
function getPosition(vNode, domNode) {
  if (vNode) {
    return vNode.getComputedStylePropertyValue('position');
  }
  return window.getComputedStyle(domNode).position;
}

export default isOffscreen;
