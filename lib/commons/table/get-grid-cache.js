import cache from '../../core/base/cache';

/**
 * Get an object in which values computed from a table grid can be stored, so
 * they are computed once per grid instead of once per cell. The object lives
 * in the axe cache, so it is cleared at the end of each run.
 * @private
 * @param {Array<Array<HTMLTableCellElement>>} tableGrid A matrix of the table obtained using axe.commons.table.toGrid
 * @return {Object}
 */
export default function getGridCache(tableGrid) {
  const gridCaches = cache.get('table.gridCaches', () => new WeakMap());
  let gridCache = gridCaches.get(tableGrid);
  if (!gridCache) {
    gridCache = {};
    gridCaches.set(tableGrid, gridCache);
  }
  return gridCache;
}
