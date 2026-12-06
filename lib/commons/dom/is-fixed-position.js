import memoizeVirtualNode from './memoize-virtual-node';
import { nodeLookup } from '../../core/utils';

/**
 * Determines if an element is inside a position:fixed subtree, even if the element itself is positioned differently.
 * @param {VirtualNode|Element} node
 * @param {Boolean} [options.skipAncestors] If the ancestor tree should not be used
 * @return {Boolean} The element's position state
 */
export default function isFixedPosition(node, { skipAncestors } = {}) {
  const { vNode } = nodeLookup(node);

  // detached element
  if (!vNode) {
    return false;
  }

  if (skipAncestors) {
    return isFixedSelf(vNode);
  }

  return isFixedAncestors(vNode);
}

/**
 * Check the element for position:fixed
 */
const isFixedSelf = memoizeVirtualNode(function isFixedSelfMemoized(vNode) {
  return vNode.getComputedStylePropertyValue('position') === 'fixed';
}, 'isFixedSelf');

/**
 * Check the element and ancestors for position:fixed
 */
const isFixedAncestors = memoizeVirtualNode(function isFixedAncestorsMemoized(
  vNode
) {
  if (isFixedSelf(vNode)) {
    return true;
  }

  if (!vNode.parent) {
    return false;
  }

  return isFixedAncestors(vNode.parent);
}, 'isFixedAncestors');
