import hasContentVirtual, {
  hasChildTextNodes
} from '../commons/dom/has-content-virtual';
import isComboboxPopup from '../commons/aria/is-combobox-popup';
import { querySelectorAll, getScroll } from '../core/utils';

export default function scrollableRegionFocusableMatches(node, virtualNode) {
  return (
    // The element can scroll. getScroll checks this too, but only after
    // reading the scroll size, which is slower than reading the computed
    // style. Checking the style first gives the same result
    hasScrollableOverflowStyle(virtualNode) &&
    // The element scrolls
    getScroll(node, 13) !== undefined &&
    // It's not a combobox popup, which commonly has keyboard focus added
    isComboboxPopup(virtualNode) === false &&
    // And there's something actually worth scrolling to
    isNonEmptyElementOutsideViewableRect(virtualNode)
  );
}

/**
 * Whether the element's overflow-x or overflow-y would let it scroll,
 * matching the style check getScroll does.
 * @param {VirtualNode} vNode
 * @return {Boolean}
 */
function hasScrollableOverflowStyle(vNode) {
  return ['overflow-x', 'overflow-y'].some(prop =>
    ['scroll', 'auto'].includes(vNode.getComputedStylePropertyValue(prop))
  );
}

function isNonEmptyElementOutsideViewableRect(vNode) {
  const boundingRect = vNode.boundingClientRect;

  return querySelectorAll(vNode, '*').some(elm => {
    // (elm, noRecursion, ignoreAria)
    if (!hasContentVirtual(elm, true, true)) {
      return false;
    }

    let rects = [];
    if (hasChildTextNodes(elm)) {
      rects.push(...getContentRects(elm));
    } else {
      rects = [elm.boundingClientRect];
    }

    return rects.some(rect => {
      return (
        rect.left < boundingRect.left ||
        rect.right > boundingRect.right ||
        rect.top < boundingRect.top ||
        rect.bottom > boundingRect.bottom
      );
    });
  });
}

function getContentRects(vNode) {
  const range = document.createRange();
  range.selectNodeContents(vNode.actualNode);
  return Array.from(range.getClientRects());
}
