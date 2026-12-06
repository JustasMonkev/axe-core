import visuallySort from './visually-sort';
import { getRectCenter } from '../math';
import cache from '../../core/base/cache';

export function getRectStack(grid, rect, recursed = false) {
  const center = getRectCenter(rect);
  const gridCell = grid.getCellFromPoint(center) || [];

  const floorX = Math.floor(center.x);
  const floorY = Math.floor(center.y);
  let stack = getNodesAtPoint(gridCell, floorX, floorY);

  const gridContainer = grid.container;
  if (gridContainer) {
    stack = getRectStack(
      gridContainer._grid,
      gridContainer.boundingClientRect,
      true
    ).concat(stack);
  }

  if (!recursed) {
    stack = getUniqueActualNodes(stack.sort(visuallySort));
  }

  return stack;
}

/**
 * Return the actual nodes of virtual nodes without duplicates (caused by
 * adding client rects of the same node), always ending with the html element.
 * Doesn't use Array.from, which some libraries (e.g. Prototype) replace with a
 * version that doesn't support a Set.
 * @param {VirtualNode[]} vNodes
 * @return {Node[]}
 */
function getUniqueActualNodes(vNodes) {
  const seen = new Set();
  const nodes = [];
  for (const { actualNode } of vNodes) {
    if (!seen.has(actualNode)) {
      seen.add(actualNode);
      nodes.push(actualNode);
    }
  }

  // always make sure html is the last element
  if (!seen.has(document.documentElement)) {
    nodes.push(document.documentElement);
  }
  return nodes;
}

/**
 * Return the nodes of a grid cell that have a client rect containing the
 * point, in the order of the cell. The point and the edges of the client
 * rects are rounded down, to account for differences in how browsers handle
 * floating point precision of bounding rects.
 * @param {VirtualNode[]} gridCell
 * @param {Number} floorX - x coordinate of the point, rounded down
 * @param {Number} floorY - y coordinate of the point, rounded down
 * @return {VirtualNode[]}
 */
function getNodesAtPoint(gridCell, floorX, floorY) {
  const { rectOffsets, edges } = getCellEdges(gridCell);
  const nodes = [];
  for (let nodeIndex = 0; nodeIndex < gridCell.length; nodeIndex++) {
    const end = rectOffsets[nodeIndex + 1] * 4;
    for (let i = rectOffsets[nodeIndex] * 4; i < end; i += 4) {
      // perform an AABB (axis-aligned bounding box) collision check for the
      // point inside the rect
      if (
        floorX < edges[i + 1] &&
        floorX >= edges[i] &&
        floorY < edges[i + 3] &&
        floorY >= edges[i + 2]
      ) {
        nodes.push(gridCell[nodeIndex]);
        break;
      }
    }
  }
  return nodes;
}

/**
 * Return the rounded down edges of the client rects of every node in a grid
 * cell, as a flat list of left, right, top and bottom values, with the index
 * of the first rect of each node. Cached per cell for the run, since many
 * points are looked up in the same cells and reading the properties of a
 * DOMRect is slow. Rebuilt if nodes are added to the cell.
 * @param {VirtualNode[]} gridCell
 * @return {Object} Object with rectOffsets and edges typed arrays
 */
function getCellEdges(gridCell) {
  const cellEdges = cache.get('getRectStack.cellEdges', () => new WeakMap());
  const cached = cellEdges.get(gridCell);
  if (cached?.size === gridCell.length) {
    return cached;
  }

  const rectOffsets = new Uint32Array(gridCell.length + 1);
  for (let nodeIndex = 0; nodeIndex < gridCell.length; nodeIndex++) {
    rectOffsets[nodeIndex + 1] =
      rectOffsets[nodeIndex] + gridCell[nodeIndex].clientRects.length;
  }

  const edges = new Float64Array(rectOffsets[gridCell.length] * 4);
  let i = 0;
  for (const vNode of gridCell) {
    for (const clientRect of vNode.clientRects) {
      const rectX = clientRect.left;
      const rectY = clientRect.top;
      edges[i++] = Math.floor(rectX);
      edges[i++] = Math.floor(rectX + clientRect.width);
      edges[i++] = Math.floor(rectY);
      edges[i++] = Math.floor(rectY + clientRect.height);
    }
  }

  const result = { size: gridCell.length, rectOffsets, edges };
  cellEdges.set(gridCell, result);
  return result;
}
