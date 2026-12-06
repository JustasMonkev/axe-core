import cache from '../../core/base/cache';

/**
 * Get the `label` elements in a root whose `for` attribute is a given value,
 * in document order. Gives the same elements as
 * `root.querySelectorAll('label[for="' + escapeSelector(id) + '"]')`.
 *
 * Attribute selectors can not use an index, so each of those queries walks the
 * whole root. Instead, the labels of a root are grouped by their `for` value
 * once per run, which makes pages with many form fields much faster to test.
 * Like the rest of axe, this assumes the DOM does not change while the virtual
 * tree exists.
 *
 * @private
 * @param {Document|DocumentFragment|Element} root The node to search in. As with
 * `querySelectorAll`, the root itself is not included
 * @param {*} id The value of the `for` attribute, converted to a string
 * @return {HTMLElement[]} A new array, which callers can change
 */
export default function getExplicitLabels(root, id) {
  // escapeSelector replaces NULL characters with the replacement character,
  // so a selector built from the id looks for that instead
  const forValue = String(id).replace(/\0/g, '�');
  const labels = getLabelsByFor(root).get(forValue);
  return labels ? labels.slice() : [];
}

/**
 * Get the labels of a root grouped by their `for` value. They are kept for as
 * long as the virtual tree is, which is rebuilt on every run, and are not kept
 * when there is no virtual tree.
 * @param {Document|DocumentFragment|Element} root
 * @return {Map<String, HTMLElement[]>}
 */
function getLabelsByFor(root) {
  const tree = axe._tree;
  if (!tree) {
    return groupLabelsByFor(root);
  }

  let labelsCache = cache.get('explicitLabels');
  if (labelsCache?.tree !== tree) {
    labelsCache = { tree, labelsByRoot: new Map() };
    cache.set('explicitLabels', labelsCache);
  }

  const { labelsByRoot } = labelsCache;
  let labelsByFor = labelsByRoot.get(root);
  if (!labelsByFor) {
    labelsByFor = groupLabelsByFor(root);
    labelsByRoot.set(root, labelsByFor);
  }
  return labelsByFor;
}

/**
 * @param {Document|DocumentFragment|Element} root
 * @return {Map<String, HTMLElement[]>}
 */
function groupLabelsByFor(root) {
  const labelsByFor = new Map();
  for (const label of root.querySelectorAll('label[for]')) {
    const forValue = label.getAttribute('for');
    const labels = labelsByFor.get(forValue);
    if (labels) {
      labels.push(label);
    } else {
      labelsByFor.set(forValue, [label]);
    }
  }
  return labelsByFor;
}
