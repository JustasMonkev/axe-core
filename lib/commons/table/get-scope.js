import toGrid from './to-grid';
import getCellPosition from './get-cell-position';
import getGridCache from './get-grid-cache';
import findUp from '../dom/find-up';
import { nodeLookup } from '../../core/utils';
import getExplicitRole from '../aria/get-explicit-role';

/**
 * Determine if a `HTMLTableCellElement` is a column header, if so get the scope of the header
 * @method getScope
 * @memberof axe.commons.table
 * @instance
 * @param {HTMLTableCellElement|AbstractVirtualNode} cell The table cell to test
 * @return {Boolean|String} Returns `false` if not a header, or its scope: `col`, `row`, `colgroup`, `rowgroup` or `auto`
 */
export default function getScope(el) {
  const { vNode, domNode: cell } = nodeLookup(el);

  const scope = vNode.attr('scope');
  const role = getExplicitRole(vNode);

  if (!['td', 'th'].includes(vNode.props.nodeName)) {
    throw new TypeError('Expected TD or TH element');
  }

  if (role === 'columnheader') {
    return 'col';
  } else if (role === 'rowheader') {
    return 'row';
  } else if (['col', 'row', 'colgroup', 'rowgroup'].includes(scope)) {
    return scope;
  } else if (vNode.props.nodeName !== 'th') {
    return false;
  } else if (!vNode.actualNode) {
    return 'auto';
  }
  const tableGrid = toGrid(findUp(cell, 'table'));
  const pos = getCellPosition(cell, tableGrid);

  // The element is in a row with all th elements, that makes it a column header
  if (isHeaderRow(tableGrid, pos.y)) {
    return 'col';
  }

  // The element is in a column with all th elements, that makes it a row header
  if (isHeaderColumn(tableGrid, pos.x)) {
    return 'row';
  }
  return 'auto';
}

/**
 * Whether every cell in a row of the grid is a TH element; cached per grid
 * @param {Array} tableGrid A matrix of the table obtained using axe.commons.table.toGrid
 * @param {Number} y Index of the row
 * @return {Boolean}
 */
function isHeaderRow(tableGrid, y) {
  const gridCache = getGridCache(tableGrid);
  gridCache.headerRows ??= [];
  gridCache.headerRows[y] ??= tableGrid[y].every(isTh);
  return gridCache.headerRows[y];
}

/**
 * Whether every row of the grid has a TH element in a column; cached per grid
 * @param {Array} tableGrid A matrix of the table obtained using axe.commons.table.toGrid
 * @param {Number} x Index of the column
 * @return {Boolean}
 */
function isHeaderColumn(tableGrid, x) {
  const gridCache = getGridCache(tableGrid);
  gridCache.headerColumns ??= [];
  gridCache.headerColumns[x] ??= tableGrid
    .map(row => row[x])
    .every(node => node && isTh(node));
  return gridCache.headerColumns[x];
}

function isTh(node) {
  return node.nodeName.toUpperCase() === 'TH';
}
