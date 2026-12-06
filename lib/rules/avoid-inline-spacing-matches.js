import { isVisibleOnScreen } from '../commons/dom';

/**
 * Only test elements that have visible text, of their own or in a descendant.
 * An element that is not visible can still have a visible descendant. Which
 * text gets its spacing from the element is decided by the checks.
 * @param {HTMLElement} node
 * @param {VirtualNode} virtualNode
 * @return {Boolean}
 */
export default function avoidInlineSpacingMatches(node, virtualNode) {
  return hasVisibleText(virtualNode);
}

/**
 * Whether `visibleVirtual(vNode) !== ''`, without building the text of the
 * whole subtree. Stops at the first visible text, so a style attribute high up
 * in a large page does not cost a walk of the page. The result is cached on
 * the virtual node.
 * @param {VirtualNode} vNode
 * @return {Boolean}
 */
function hasVisibleText(vNode) {
  // Style attributes are often nested; ancestors reuse the result of the walk
  const cache = vNode._cache;
  if (!cache) {
    return hasVisibleTextUncached(vNode);
  }
  cache.hasVisibleSpacingText ??= hasVisibleTextUncached(vNode);
  return cache.hasVisibleSpacingText;
}

/**
 * @param {VirtualNode} vNode
 * @return {Boolean}
 */
function hasVisibleTextUncached(vNode) {
  let isVisible;
  return vNode.children.some(child => {
    if (child.props.nodeType !== 3) {
      return hasVisibleText(child);
    }
    if (!/\S/.test(child.props.nodeValue ?? '')) {
      return false;
    }
    isVisible ??= !vNode.actualNode || isVisibleOnScreen(vNode);
    return isVisible;
  });
}
