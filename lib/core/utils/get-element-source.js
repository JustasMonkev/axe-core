import getNodeAttributes from './get-node-attributes';
import isXHTML from './is-xhtml';

/**
 * Gets the truncated HTML source of an element, or nodeValue for non-element nodes
 * @param  {Node}   node the DOM node (element, text, comment, etc.)
 * @param  {Object} options truncation options
 * @param  {Number} [options.maxLength=300] maximum length of the output
 * @param  {Number} [options.attrLimit=20] maximum length for attribute names and values
 * @returns {String} The outerHTML, truncated representation, or nodeValue for non-elements
 */
export default function getElementSource(
  node,
  { maxLength = 300, attrLimit = 20 } = {}
) {
  if (!node) {
    return '';
  }
  // non-element nodes
  if (node.nodeType !== 1) {
    const value = node.nodeValue ?? '';
    return truncate(value, maxLength);
  }

  // Serializing a large element, such as body, only to throw the result away
  // is a big part of the run time on large pages
  if (isLongerThan(node, maxLength)) {
    return getTruncatedElementSource(node, { maxLength, attrLimit });
  }

  const deepStr = getOuterHtml(node);
  if (deepStr.length > maxLength) {
    return getTruncatedElementSource(node, { maxLength, attrLimit });
  }

  return deepStr;
}

/**
 * Whether the serialized element is known to be longer than maxLength without
 * serializing it. Adds up the least each node can add to the output, and stops
 * as soon as that is over maxLength, so only a few nodes are visited.
 * @param  {Element} element the DOM element
 * @param  {Number} maxLength maximum length of the output
 * @returns {Boolean} True when the source is longer, false when unsure
 */
function isLongerThan(element, maxLength) {
  let length = 0;
  let node = element;
  while (node) {
    if (node.nodeType === 1) {
      // `<name>`. The serializer never writes a shorter name than localName
      length += node.localName.length + 2;
      for (const { name, value } of getNodeAttributes(node)) {
        // ` name="value"`. Escaping only makes the value longer
        length += name.length + value.length + 4;
      }
    } else if (node.nodeType === 8) {
      // `<!--data-->`
      length += node.nodeValue.length + 7;
    } else if (node.nodeType === 3 || node.nodeType === 4) {
      length += node.nodeValue.length;
    }

    if (length > maxLength) {
      return true;
    }
    node = nextNodeWithin(node, element);
  }
  return false;
}

/**
 * The node after this one in document order, without leaving root
 * @param  {Node} node
 * @param  {Node} root
 * @returns {Node|null}
 */
function nextNodeWithin(node, root) {
  if (node.firstChild) {
    return node.firstChild;
  }
  while (node !== root) {
    if (node.nextSibling) {
      return node.nextSibling;
    }
    node = node.parentNode;
  }
  return null;
}

/**
 * Gets the outerHTML of an element, using XMLSerializer as fallback for SVG/MathML
 * @param  {Element} element the DOM element
 * @returns {String} The serialized HTML or empty string
 */
function getOuterHtml(element) {
  let source = element.outerHTML;
  if (!source && typeof window.XMLSerializer === 'function') {
    source = new window.XMLSerializer().serializeToString(element);
  }
  return source || '';
}

/**
 * Builds a truncated HTML representation of an element when outerHTML exceeds maxLength.
 * Note: attribute order may differ from the original source as node.attributes order is not guaranteed.
 * @param  {Element} elm the DOM element
 * @param  {Object} options truncation options
 * @param  {Number} options.maxLength maximum length of the output
 * @param  {Number} options.attrLimit maximum length for attribute names and values
 * @returns {String} Truncated opening tag (e.g. '<div id="foo" ...>')
 */
function getTruncatedElementSource(elm, { maxLength, attrLimit }) {
  const nodeName = isXHTML(elm.ownerDocument || document)
    ? elm.nodeName
    : elm.nodeName.toLowerCase();

  // Get a mutable attribute map, and work out their rendered length
  const nodeAttrs = Array.from(getNodeAttributes(elm)).map(
    ({ name, value }) => ({ name, value })
  );
  const attrsLength = nodeAttrs.reduce((acc, { name, value }) => {
    // 4 = space before name + equals sign + opening quote + closing quote
    return acc + name.length + value.length + 4;
  }, 0);

  // 2 = opening "<" + space before first attribute
  if (2 + nodeName.length + attrsLength > maxLength) {
    nodeAttrs.forEach(attr => {
      attr.name = truncate(attr.name, attrLimit);
      attr.value = truncate(attr.value, attrLimit);
    });
  }

  let source = `<${nodeName}`;
  let tagEnd = '>';
  const truncateEnd = ' ...>';
  // Must check every attribute: an attr that doesn't fit may be followed by one that does
  for (const attr of nodeAttrs) {
    const attrStr = ` ${attr.name}="${attr.value}"`;
    if (source.length + attrStr.length > maxLength - truncateEnd.length) {
      tagEnd = truncateEnd;
      continue;
    }
    source += attrStr;
  }

  return source + tagEnd;
}

/**
 * Truncates a string to max length, appending '...' when truncated
 * @param  {String} str the string to truncate
 * @param  {Number} attrLimit maximum length before truncation
 * @returns {String} The original string or truncated version with '...' suffix
 */
function truncate(str, attrLimit) {
  return str.length <= attrLimit ? str : str.substring(0, attrLimit) + '...';
}
