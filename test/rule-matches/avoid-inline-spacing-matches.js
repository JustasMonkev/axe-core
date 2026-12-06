describe('avoid-inline-spacing-matches', () => {
  const html = axe.testUtils.html;
  const queryFixture = axe.testUtils.queryFixture;
  const queryShadowFixture = axe.testUtils.queryShadowFixture;
  let rule;

  beforeEach(() => {
    rule = axe.utils.getRule('avoid-inline-spacing');
  });

  it('returns true for a visible element with text', () => {
    const vNode = queryFixture(
      '<p id="target" style="letter-spacing: 0.1em !important">Hello</p>'
    );
    assert.isTrue(rule.matches(vNode.actualNode, vNode));
  });

  it('returns true for an element with text in a descendant', () => {
    const vNode = queryFixture(html`
      <div id="target" style="word-spacing: 0.1em !important">
        <p>Hello</p>
      </div>
    `);
    assert.isTrue(rule.matches(vNode.actualNode, vNode));
  });

  it('returns true when the text is in a descendant that sets its own spacing', () => {
    const vNode = queryFixture(html`
      <div id="target" style="word-spacing: 0.1em !important">
        <p style="word-spacing: 0.2em !important">Hello</p>
      </div>
    `);
    assert.isTrue(rule.matches(vNode.actualNode, vNode));
  });

  it('returns false for an empty element', () => {
    const vNode = queryFixture(
      '<div id="target" style="letter-spacing: 0.1em !important"></div>'
    );
    assert.isFalse(rule.matches(vNode.actualNode, vNode));
  });

  it('returns false for an element with only whitespace', () => {
    const vNode = queryFixture(
      '<div id="target" style="letter-spacing: 0.1em !important"><p> </p></div>'
    );
    assert.isFalse(rule.matches(vNode.actualNode, vNode));
  });

  it('returns false when the text is in a hidden descendant', () => {
    const vNode = queryFixture(html`
      <div id="target" style="letter-spacing: 0.1em !important">
        <p style="display: none">Hello</p>
      </div>
    `);
    assert.isFalse(rule.matches(vNode.actualNode, vNode));
  });

  it('returns true when a visibility:hidden element has a visible descendant', () => {
    const vNode = queryFixture(html`
      <div
        id="target"
        style="visibility: hidden; letter-spacing: 0.1em !important"
      >
        <p style="visibility: visible">Hello</p>
      </div>
    `);
    assert.isTrue(rule.matches(vNode.actualNode, vNode));
  });

  it('returns false for a hidden element with text', () => {
    const vNode = queryFixture(
      '<p id="target" style="display: none; letter-spacing: 0.1em !important">Hello</p>'
    );
    assert.isFalse(rule.matches(vNode.actualNode, vNode));
  });

  it('returns false for an element with opacity: 0', () => {
    const vNode = queryFixture(
      '<p id="target" style="opacity: 0; letter-spacing: 0.1em !important">Hello</p>'
    );
    assert.isFalse(rule.matches(vNode.actualNode, vNode));
  });

  it('returns true for an element with text in the shadow DOM of a descendant', () => {
    const vNode = queryShadowFixture(
      '<div id="target" style="letter-spacing: 0.1em !important"><div id="shadow"></div></div>',
      '<p>Hello</p>'
    );
    assert.isTrue(rule.matches(vNode.actualNode, vNode));
  });

  it('returns true for an element with text in shadow DOM', () => {
    const vNode = queryShadowFixture(
      '<div id="shadow"></div>',
      '<p id="target" style="letter-spacing: 0.1em !important">Hello</p>'
    );
    assert.isTrue(rule.matches(vNode.actualNode, vNode));
  });

  it('returns false for an element with only non-breaking spaces and line breaks', () => {
    const vNode = queryFixture(
      '<div id="target" style="letter-spacing: 0.1em !important">&nbsp; <br /> &nbsp;</div>'
    );
    assert.isFalse(rule.matches(vNode.actualNode, vNode));
  });

  it('returns true when visible text follows text in a hidden descendant', () => {
    const vNode = queryFixture(html`
      <div id="target" style="word-spacing: 0.1em !important">
        <p style="display: none">Hidden</p>
        <p>Visible</p>
      </div>
    `);
    assert.isTrue(rule.matches(vNode.actualNode, vNode));
  });
  it('returns the same result for nested elements with a style attribute', () => {
    const vNode = queryFixture(html`
      <div id="target" style="word-spacing: 0.1em !important">
        <div id="empty" style="word-spacing: 0.1em !important"></div>
        <div id="hidden" style="display: none">
          <p style="word-spacing: 0.1em !important">Hidden</p>
        </div>
        <div id="inner" style="word-spacing: 0.1em !important">
          <p>Hello</p>
        </div>
      </div>
    `);
    const [empty, hidden, inner] = ['#empty', '#hidden', '#inner'].map(
      selector => axe.utils.querySelectorAll(vNode, selector)[0]
    );
    const hiddenP = hidden.children.find(child => child.props.nodeType === 1);
    assert.isTrue(rule.matches(vNode.actualNode, vNode));
    assert.isFalse(rule.matches(empty.actualNode, empty));
    assert.isFalse(rule.matches(hiddenP.actualNode, hiddenP));
    assert.isTrue(rule.matches(inner.actualNode, inner));
    // repeated calls return the same result
    assert.isTrue(rule.matches(vNode.actualNode, vNode));
    assert.isFalse(rule.matches(empty.actualNode, empty));
  });

  it('works with virtual nodes without an actual node', () => {
    const vNode = new axe.SerialVirtualNode({
      nodeName: 'p',
      attributes: { style: 'word-spacing: 0.1em !important' }
    });
    const text = new axe.SerialVirtualNode({
      nodeName: '#text',
      nodeValue: 'Hello'
    });
    text.parent = vNode;
    vNode.children = [text];
    assert.isTrue(rule.matches(null, vNode));
  });
});
