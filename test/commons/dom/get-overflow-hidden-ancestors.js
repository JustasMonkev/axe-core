describe('dom.getOverflowHiddenAncestors', () => {
  const html = axe.testUtils.html;
  const { getOverflowHiddenAncestors } = axe.commons.dom;
  const { queryFixture } = axe.testUtils;

  function ids(vNodes) {
    return vNodes.map(vNode => vNode.props.id);
  }

  it('returns parent node', () => {
    const vNode = queryFixture(html`
      <div style="overflow: hidden">
        <div id="target"></div>
      </div>
    `);

    const actual = getOverflowHiddenAncestors(vNode);
    assert.deepEqual(actual, [vNode.parent]);
  });

  it('returns ancestor node', () => {
    const vNode = queryFixture(html`
      <div style="overflow: hidden">
        <div>
          <div id="target"></div>
        </div>
      </div>
    `);

    const actual = getOverflowHiddenAncestors(vNode);
    assert.deepEqual(actual, [vNode.parent.parent]);
  });

  it('returns itself', () => {
    const vNode = queryFixture(
      html`<div id="target" style="overflow: hidden"></div>`
    );

    const actual = getOverflowHiddenAncestors(vNode);
    assert.deepEqual(actual, [vNode]);
  });

  it('returns all nodes with overflow:hidden', () => {
    const vNode = queryFixture(html`
      <div id="1" style="overflow: hidden">
        <div>
          <div>
            <div id="2" style="overflow: hidden">
              <div id="target" style="overflow: hidden"></div>
            </div>
          </div>
        </div>
      </div>
    `);
    const actual = getOverflowHiddenAncestors(vNode);
    assert.deepEqual(ids(actual), ['target', '2', '1']);
  });

  it('ignores other overflow types', () => {
    const vNode = queryFixture(html`
      <div id="1" style="overflow: visible">
        <div>
          <div>
            <div id="2" style="overflow: hidden">
              <div id="target" style="overflow: auto"></div>
            </div>
          </div>
        </div>
      </div>
    `);
    const actual = getOverflowHiddenAncestors(vNode);
    assert.deepEqual(ids(actual), ['2']);
  });

  it('returns the same result when an ancestor was looked up first', () => {
    const vNode = queryFixture(html`
      <div id="1" style="overflow: hidden">
        <div id="2">
          <div id="3" style="overflow: hidden">
            <div id="target"></div>
          </div>
        </div>
      </div>
    `);
    const vMiddle = vNode.parent.parent;
    assert.deepEqual(ids(getOverflowHiddenAncestors(vMiddle)), ['1']);
    assert.deepEqual(ids(getOverflowHiddenAncestors(vNode)), ['3', '1']);
    assert.deepEqual(ids(getOverflowHiddenAncestors(vNode.parent)), ['3', '1']);
    assert.deepEqual(ids(getOverflowHiddenAncestors(vMiddle)), ['1']);
  });

  it('returns an empty array without a node', () => {
    assert.deepEqual(getOverflowHiddenAncestors(null), []);
  });

  it('works with virtual nodes without a cache', () => {
    const vParent = new axe.SerialVirtualNode({ nodeName: 'div' });
    const vNode = new axe.SerialVirtualNode({ nodeName: 'div' });
    vNode.parent = vParent;
    vParent.getComputedStylePropertyValue = () => 'hidden';
    vNode.getComputedStylePropertyValue = () => 'visible';
    assert.deepEqual(getOverflowHiddenAncestors(vNode), [vParent]);
  });
});
