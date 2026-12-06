import memoize from '../../core/utils/memoize';

/**
 * Memoize a function that takes a virtual node and an optional `isAncestor`
 * flag, and whose result depends only on the node and on whether `isAncestor`
 * is truthy.
 *
 * The result is stored on the virtual node's own cache (`vNode._cache`), which
 * lives exactly as long as the virtual tree of the current run. That is much
 * faster than a memoizee lookup, which has to build and hash a string key on
 * every call. Virtual nodes without a cache (e.g. SerialVirtualNode) fall back
 * to memoize.
 * @param {Function} fn Function with the signature `(vNode, [isAncestor]) => *`;
 * it must not return undefined
 * @param {String} key Unique name the results are stored under in `vNode._cache`
 * @return {Function} Memoized function with the same signature as `fn`
 */
export default function memoizeVirtualNode(fn, key) {
  const ancestorKey = `${key}Ancestor`;
  const memoized = memoize(fn, { primitive: true });

  return function memoizedVirtualNode(vNode, isAncestor) {
    const cache = vNode._cache;
    if (!cache) {
      return memoized(vNode, isAncestor);
    }

    const cacheKey = isAncestor ? ancestorKey : key;
    let result = cache[cacheKey];
    if (result === undefined) {
      result = fn(vNode, isAncestor);
      cache[cacheKey] = result;
    }
    return result;
  };
}
