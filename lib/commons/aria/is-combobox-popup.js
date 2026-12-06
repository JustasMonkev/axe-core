import getRole from './get-role';
import ariaAttrs from '../../standards/aria-attrs';
import cache from '../../core/base/cache';
import { getRootNode } from '../../core/utils';

/**
 * Whether an element is the popup for a combobox
 * @method isComboboxPopup
 * @memberof axe.commons.aria
 * @instance
 * @param {VirtualNode} virtualNode
 * @param {Object} options
 * @property {String[]} popupRoles Overrides which roles can be popup. Defaults to aria-haspopup values
 * @returns {boolean}
 */
export default function isComboboxPopup(virtualNode, { popupRoles } = {}) {
  const role = getRole(virtualNode);
  popupRoles ??= ariaAttrs['aria-haspopup'].values;
  if (!popupRoles.includes(role)) {
    return false;
  }

  // in ARIA 1.1 the container has role=combobox
  const vParent = nearestParentWithRole(virtualNode);
  if (isCombobox(vParent)) {
    return true;
  }

  const { id } = virtualNode.props;
  if (!id) {
    return false;
  }

  if (!virtualNode.actualNode) {
    throw new Error('Unable to determine combobox popup without an actualNode');
  }
  const root = getRootNode(virtualNode.actualNode);
  // ids the index can not answer exactly like the selector would are
  // looked up with the selector itself
  if (unsafeSelectorIdRegex.test(id)) {
    const ownedCombobox = root.querySelectorAll(
      // aria-owns was from ARIA 1.0, aria-controls was from ARIA 1.2
      `[aria-owns~="${id}"][role~="combobox"]:not(select),
     [aria-controls~="${id}"][role~="combobox"]:not(select)`
    );
    return Array.from(ownedCombobox).some(isCombobox);
  }

  const ownedCombobox = getComboboxesByOwnedId(root).get(id) ?? [];
  return ownedCombobox.some(isCombobox);
}

// characters that change the meaning of, or invalidate, the attribute
// selector string the id is put into (quotes, escapes, newlines, and
// characters that CSS preprocessing replaces)
const unsafeSelectorIdRegex = /["\\\n\r\f\0\uD800-\uDFFF]/;
// whitespace for the `~=` attribute selector
const selectorWhitespaceRegex = /[ \t\n\r\f]+/;

/**
 * Index the combobox elements of a root by the ids they reference with
 * aria-owns (ARIA 1.0) or aria-controls (ARIA 1.2). Is equivalent to
 * running `[aria-owns~="${id}"][role~="combobox"]:not(select),
 * [aria-controls~="${id}"][role~="combobox"]:not(select)` for each id, but
 * only queries the root once per run instead of once per popup.
 * @param {Document|DocumentFragment|Element} root
 * @returns {Map<String, Element[]>} Comboboxes in document order per id
 */
function getComboboxesByOwnedId(root) {
  const indexByRoot = cache.get('comboboxesByOwnedId', () => new Map());
  if (indexByRoot.has(root)) {
    return indexByRoot.get(root);
  }

  const comboboxesById = new Map();
  const comboboxes = root.querySelectorAll(
    '[aria-owns][role~="combobox"]:not(select), [aria-controls][role~="combobox"]:not(select)'
  );
  for (const combobox of comboboxes) {
    const ids = new Set([
      ...getSelectorTokens(combobox.getAttribute('aria-owns')),
      ...getSelectorTokens(combobox.getAttribute('aria-controls'))
    ]);
    for (const id of ids) {
      if (!comboboxesById.has(id)) {
        comboboxesById.set(id, []);
      }
      comboboxesById.get(id).push(combobox);
    }
  }

  indexByRoot.set(root, comboboxesById);
  return comboboxesById;
}

function getSelectorTokens(value) {
  if (!value) {
    return [];
  }
  return value.split(selectorWhitespaceRegex).filter(token => token !== '');
}

const isCombobox = node => node && getRole(node) === 'combobox';

function nearestParentWithRole(vNode) {
  while ((vNode = vNode.parent)) {
    if (getRole(vNode, { noPresentational: true }) !== null) {
      return vNode;
    }
  }
  return null;
}
