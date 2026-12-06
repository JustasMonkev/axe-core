import getNodeGrid from './get-node-grid';

/**
 * Find the elements in the grid cells around a node.
 * @method findNearbyElms
 * @memberof axe.commons.dom
 * @param {VirtualNode} vNode
 * @param {Number} [margin=0] Distance around the node's bounding box to look for elements
 * @param {Object} [options]
 * @param {Boolean} [options.withinMargin=false] Only return elements whose bounding box overlaps the node's bounding box grown by margin. By default, every element in those grid cells is returned, even if it is further away.
 * @returns {VirtualNode[]}
 */
export default function findNearbyElms(
  vNode,
  margin = 0,
  { withinMargin = false } = {}
) {
  const grid = getNodeGrid(vNode);
  if (!grid?.cells?.length) {
    return []; // Elements not in the grid don't have ._grid
  }
  const rect = vNode.boundingClientRect;
  const gridPosition = grid.getGridPositionOfRect(rect, margin);
  // read the edges of the margin rect once, reading DOMRect properties is slow
  const marginRect = withinMargin
    ? toEdges(
        new window.DOMRect(
          rect.left - margin,
          rect.top - margin,
          rect.width + margin * 2,
          rect.height + margin * 2
        )
      )
    : null;

  const neighbors = [];
  const seen = new Set([vNode]);
  grid.loopGridPosition(gridPosition, vNeighbors => {
    for (const vNeighbor of vNeighbors) {
      if (
        vNeighbor &&
        !seen.has(vNeighbor) &&
        (!marginRect ||
          rectsIntersect(marginRect, vNeighbor.boundingClientRect))
      ) {
        seen.add(vNeighbor);
        neighbors.push(vNeighbor);
      }
    }
  });

  return neighbors;
}

/**
 * Determine if two rects intersect, the same way getIntersectionRect does but
 * without creating the intersection rect.
 * @param {DOMRect} rect1
 * @param {DOMRect} rect2
 * @return {Boolean}
 */
function rectsIntersect(rect1, rect2) {
  return !(
    Math.max(rect1.left, rect2.left) >= Math.min(rect1.right, rect2.right) ||
    Math.max(rect1.top, rect2.top) >= Math.min(rect1.bottom, rect2.bottom)
  );
}

/**
 * Copy the edges of a rect to a plain object.
 * @param {DOMRect} rect
 * @return {Object} Object with left, right, top and bottom numbers
 */
function toEdges({ left, right, top, bottom }) {
  return { left, right, top, bottom };
}
