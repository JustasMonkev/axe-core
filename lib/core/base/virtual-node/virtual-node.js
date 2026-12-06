import AbstractVirtualNode from './abstract-virtual-node';
import { isXHTML, validInputTypes, getElementInternals } from '../../utils';
import { isFocusable, getTabbableElements } from '../../../commons/dom';
import cache from '../cache';

let nodeIndex = 0;

export default class VirtualNode extends AbstractVirtualNode {
  /**
   * Wrap the real node and provide list of the flattened children
   * @param {Node} node the node in question
   * @param {VirtualNode} parent The parent VirtualNode
   * @param {String} shadowId the ID of the shadow DOM to which this node belongs
   */
  constructor(node, parent, shadowId) {
    super();
    this.shadowId = shadowId;
    this.children = [];
    this.actualNode = node;
    this.parent = parent;

    if (!parent) {
      nodeIndex = 0;
    }
    this.nodeIndex = nodeIndex++;

    this._isHidden = null; // will be populated by axe.utils.isHidden
    this._cache = {};
    this._isXHTML = isXHTML(node.ownerDocument);

    // we will normalize the type prop for inputs by looking strictly
    // at the attribute and not what the browser resolves the type
    // to be
    if (node.nodeName.toLowerCase() === 'input') {
      let type = node.getAttribute('type');
      type = this._isXHTML ? type : (type || '').toLowerCase();

      if (!validInputTypes().includes(type)) {
        type = 'text';
      }

      this._type = type;
    }

    const nodeMap = cache.get('nodeMap');
    if (nodeMap) {
      nodeMap.set(node, this);
    }
  }

  // abstract Node properties so we can run axe in DOM-less environments.
  // add to the prototype so memory is shared across all virtual nodes
  get props() {
    // one property read on the hot path: this getter is called millions of
    // times on large pages
    const cachedProps = this._cache.props;
    if (cachedProps !== undefined) {
      return cachedProps;
    }

    const { actualNode } = this;
    const { nodeType, nodeName, id, nodeValue } = actualNode;
    const props = {
      nodeType,
      nodeName: this._isXHTML ? nodeName : nodeName.toLowerCase(),
      id,
      type: this._type,
      nodeValue
    };

    // We avoid reading these on node types where they won't be relevant
    // to work around issues like #4316.
    if (nodeType === 1) {
      props.multiple = actualNode.multiple;
      props.value = actualNode.value;
      props.selected = actualNode.selected;
      props.checked = actualNode.checked;
      props.indeterminate = actualNode.indeterminate;
    }

    this._cache.props = props;
    return props;
  }

  /**
   * Get the value of the given attribute name.
   * @param {String} attrName The name of the attribute.
   * @return {String|null} The value of the attribute or null if the attribute does not exist
   */
  attr(attrName) {
    if (typeof this.actualNode.getAttribute !== 'function') {
      return null;
    }

    return this.actualNode.getAttribute(attrName);
  }

  /**
   * Determine if the element has the given attribute.
   * @param {String} attrName The name of the attribute
   * @return {Boolean} True if the element has the attribute, false otherwise.
   */
  hasAttr(attrName) {
    if (typeof this.actualNode.hasAttribute !== 'function') {
      return false;
    }

    return this.actualNode.hasAttribute(attrName);
  }

  /**
   * Return a list of attribute names for the element.
   * @return {String[]}
   */
  get attrNames() {
    const cachedAttrNames = this._cache.attrNames;
    if (cachedAttrNames !== undefined) {
      return cachedAttrNames;
    }

    const { actualNode } = this;
    let attrNames;
    // getAttributeNames returns the same names, in the same order, as the
    // `name` of each Attr in `attributes`, without creating an Attr object
    // for every attribute. It is not a function if the DOM has been clobbered,
    // e.g. <form><input name="getAttributeNames"></form>
    if (typeof actualNode.getAttributeNames === 'function') {
      attrNames = actualNode.getAttributeNames();
    } else {
      let attrs;
      if (actualNode.attributes instanceof window.NamedNodeMap) {
        attrs = actualNode.attributes;
      }
      // if the attributes property is not of type NamedNodeMap
      // then the DOM has been clobbered. E.g. <form><input name="attributes"></form>.
      // We can clone the node to isolate it and then return
      // the attributes
      else {
        attrs = actualNode.cloneNode(false).attributes;
      }
      attrNames = Array.from(attrs).map(attr => attr.name);
    }

    this._cache.attrNames = attrNames;
    return attrNames;
  }

  /**
   * Return a property of the computed style for this element and cache the result. This is much faster than called `getPropteryValue` every time.
   * @see https://jsperf.com/get-property-value
   * @return {String}
   */
  getComputedStylePropertyValue(property) {
    // Values are kept in their own object keyed by the property name, rather
    // than as `'computedStyle_' + property` keys on `_cache`. Building that
    // key allocated a new string on every call, which then had to be hashed
    // for the lookup; property names are usually literals whose hash is
    // already known. This is called millions of times on large pages.
    const vNodeCache = this._cache;
    let values = vNodeCache.computedStyleValues;
    if (values === undefined) {
      // no prototype, so `in` only finds values cached here
      values = vNodeCache.computedStyleValues = Object.create(null);
    }
    // values are strings, so one read answers a cache hit
    let value = values[property];
    if (value !== undefined || property in values) {
      return value;
    }

    if (!vNodeCache.hasOwnProperty('computedStyle')) {
      vNodeCache.computedStyle = window.getComputedStyle(this.actualNode);
    }
    value = vNodeCache.computedStyle.getPropertyValue(property);
    values[property] = value;
    return value;
  }

  /**
   * Determine if the element is focusable and cache the result.
   * @return {Boolean} True if the element is focusable, false otherwise.
   */
  get isFocusable() {
    if (!this._cache.hasOwnProperty('isFocusable')) {
      this._cache.isFocusable = isFocusable(this.actualNode);
    }
    return this._cache.isFocusable;
  }

  /**
   * Return the list of tabbable elements for this element and cache the result.
   * @return {VirtualNode[]}
   */
  get tabbableElements() {
    if (!this._cache.hasOwnProperty('tabbableElements')) {
      this._cache.tabbableElements = getTabbableElements(this);
    }
    return this._cache.tabbableElements;
  }

  /**
   * Return the client rects for this element and cache the result.
   * @return {DOMRect[]}
   */
  get clientRects() {
    if (this._cache.clientRects === undefined) {
      this._cache.clientRects = Array.from(
        this.actualNode.getClientRects()
      ).filter(rect => rect.width > 0);
    }
    return this._cache.clientRects;
  }

  /**
   * Return the bounding rect for this element and cache the result.
   * @return {DOMRect}
   */
  get boundingClientRect() {
    if (!this._cache.hasOwnProperty('boundingClientRect')) {
      this._cache.boundingClientRect = this.actualNode.getBoundingClientRect();
    }
    return this._cache.boundingClientRect;
  }

  /**
   * Return the element internals for this element and cache the result.
   * @return {ElementInternals}
   */
  get elementInternals() {
    if (!this._cache.hasOwnProperty('elementInternals')) {
      this._cache.elementInternals = getElementInternals(this.actualNode);
    }

    return this._cache.elementInternals;
  }

  set elementInternals(value) {
    this._cache.elementInternals = value;
  }
}
