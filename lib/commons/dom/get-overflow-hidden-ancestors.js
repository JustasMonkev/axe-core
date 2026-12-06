import memoize from '../../core/utils/memoize';

/**
 * Get all ancestor nodes (including the passed in node) that have overflow:hidden
 * @method getOverflowHiddenAncestors
 * @memberof axe.commons.dom
 * @param {VirtualNode} vNode
 * @returns {VirtualNode[]}
 */
export default function getOverflowHiddenAncestors(vNode) {
  if (!vNode) {
    return [];
  }

  if (!vNode._cache) {
    return getOverflowHiddenAncestorsMemoized(vNode);
  }

  // find the closest ancestor (or self) whose result is already known, then
  // calculate the result of each node below it, top-down
  const pending = [];
  let ancestors = [];
  for (let current = vNode; current; current = current.parent) {
    const cached = getCachedAncestors(current);
    if (cached) {
      ancestors = cached;
      break;
    }
    pending.push(current);
  }

  for (let i = pending.length - 1; i >= 0; i--) {
    ancestors = addOverflowHiddenNode(pending[i], ancestors);
    pending[i]._cache.overflowHiddenAncestors = ancestors;
  }
  return ancestors;
}

/**
 * Get all ancestor nodes of a virtual node without a `_cache` (such as a
 * SerialVirtualNode), memoized for the run.
 * @param {VirtualNode} vNode
 * @returns {VirtualNode[]}
 */
const getOverflowHiddenAncestorsMemoized = memoize(
  function getOverflowHiddenAncestorsFallback(vNode) {
    return addOverflowHiddenNode(
      vNode,
      getOverflowHiddenAncestors(vNode.parent)
    );
  },
  { primitive: true }
);

/**
 * Return the cached result of a node, if it has one.
 * @param {VirtualNode} vNode
 * @returns {VirtualNode[]|undefined}
 */
function getCachedAncestors(vNode) {
  return vNode._cache
    ? vNode._cache.overflowHiddenAncestors
    : getOverflowHiddenAncestorsMemoized(vNode);
}

/**
 * Return the overflow hidden ancestors of a node from those of its parent:
 * the parent's list (shared, not copied) if the node isn't overflow hidden,
 * otherwise a new list starting with the node.
 * @param {VirtualNode} vNode
 * @param {VirtualNode[]} parentAncestors
 * @returns {VirtualNode[]}
 */
function addOverflowHiddenNode(vNode, parentAncestors) {
  if (vNode.getComputedStylePropertyValue('overflow') !== 'hidden') {
    return parentAncestors;
  }
  return [vNode, ...parentAncestors];
}
