import toGrid from './to-grid';
import getGridCache from './get-grid-cache';
import findUp from '../dom/find-up';

/**
 * Get the x, y coordinates of a table cell; normalized for rowspan and colspan
 * @method getCellPosition
 * @memberof axe.commons.table
 * @instance
 * @param  {HTMLTableCellElement} cell The table cell of which to get the position
 * @param  {Array} [tableGrid] A matrix of the table obtained using axe.commons.table.toGrid
 * @return {Object} Object with `x` and `y` properties of the coordinates
 */
export default function getCellPosition(cell, tableGrid) {
  if (!tableGrid) {
    tableGrid = toGrid(findUp(cell, 'table'));
  }

  const gridCache = getGridCache(tableGrid);
  gridCache.cellPositions ??= getCellPositions(tableGrid);
  return gridCache.cellPositions.get(cell);
}

/**
 * Map every cell of the grid to the position of its first occurrence, scanning
 * row by row (the cell spans all positions after it).
 * @param {Array} tableGrid A matrix of the table obtained using axe.commons.table.toGrid
 * @return {Map<HTMLTableCellElement, Object>}
 */
function getCellPositions(tableGrid) {
  const positions = new Map();
  for (let y = 0; y < tableGrid.length; y++) {
    const row = tableGrid[y];
    if (!row) {
      continue;
    }

    for (let x = 0; x < row.length; x++) {
      // skip holes, as Array#indexOf does
      if (!(x in row) || positions.has(row[x])) {
        continue;
      }
      positions.set(row[x], { x, y });
    }
  }
  return positions;
}
