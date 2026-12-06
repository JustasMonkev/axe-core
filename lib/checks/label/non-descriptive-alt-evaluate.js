import { getRole } from '../../commons/aria';
import { isVisibleToScreenReaders } from '../../commons/dom';
import { accessibleTextVirtual, sanitize } from '../../commons/text';

/**
 * Whether the text alternative of an image is not an alternative to it: the
 * name of an image file or a URL to one, such as "IMG_0423.jpg" or
 * "/assets/hero.png", or placeholder text such as "image" or "spacer" (WCAG
 * failure technique F30).
 *
 * Only a name without spaces is taken for a file name, so that a description
 * that happens to end in a file extension is not reported. Placeholder text has
 * to be the whole text alternative.
 * @param {HTMLElement} node
 * @param {Object} options
 * @param {String[]} options.extensions File extensions of images, without the dot
 * @param {String[]} options.placeholders Text that is not an alternative to any image
 * @param {VirtualNode} virtualNode
 * @return {Boolean} True when the text alternative is not descriptive
 */
export default function nonDescriptiveAltEvaluate(node, options, virtualNode) {
  const { extensions = [], placeholders = [] } = options || {};
  if (['presentation', 'none'].includes(getRole(virtualNode))) {
    return false;
  }

  const name = getTextAlternative(virtualNode);
  if (!name) {
    return false;
  }

  if (isFileName(name, extensions)) {
    this.data({ messageKey: 'fileName', name });
    return true;
  }

  const lowerCaseName = name.toLowerCase();
  if (placeholders.some(text => text.toLowerCase() === lowerCaseName)) {
    this.data({ messageKey: 'placeholder', name });
    return true;
  }
  return false;
}

/**
 * @param {String} name
 * @param {String[]} extensions
 * @return {Boolean}
 */
function isFileName(name, extensions) {
  if (!extensions.length) {
    return false;
  }
  const fileName = new RegExp(
    `^\\S*\\.(?:${extensions.map(escapeRegExp).join('|')})(?:[?#]\\S*)?$`,
    'i'
  );
  return fileName.test(name);
}

/**
 * The accessible name, or for a node without a DOM node, which can not resolve
 * references to or text of other nodes, the first of its own text alternatives
 * @param {VirtualNode} virtualNode
 * @return {String}
 */
function getTextAlternative(virtualNode) {
  if (virtualNode.actualNode) {
    // Rules such as area-alt also test hidden elements, which would otherwise
    // have no name. Hidden content is included the way it is for a hidden
    // element referenced with aria-labelledby
    const includeHidden = !isVisibleToScreenReaders(virtualNode);
    return sanitize(accessibleTextVirtual(virtualNode, { includeHidden }));
  }
  // aria-labelledby takes precedence, but its text can not be known
  if (virtualNode.hasAttr('aria-labelledby')) {
    return '';
  }
  for (const attrName of ['aria-label', 'alt', 'title']) {
    const value = sanitize(virtualNode.attr(attrName));
    if (value) {
      return value;
    }
  }
  return '';
}

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
