describe('isComboboxPopup', () => {
  const html = axe.testUtils.html;
  const { isComboboxPopup } = axe.commons.aria;
  const { queryFixture } = axe.testUtils;

  it('does not match non-popup roles', () => {
    const roles = ['main', 'combobox', 'textbox', 'button'];
    for (const role of roles) {
      const vNode = queryFixture(
        html`<div role="combobox" aria-controls="target"></div>
          <div role="${role}" id="target"></div>`
      );
      assert.isFalse(isComboboxPopup(vNode));
    }
  });

  for (const role of ['menu', 'listbox', 'tree', 'grid', 'dialog']) {
    describe(role, () => {
      it('is false when not related to the combobox', () => {
        const vNode = queryFixture(
          html`<div role="combobox"></div>
            <div role="${role}" id="target"></div>`
        );
        assert.isFalse(isComboboxPopup(vNode));
      });

      describe('using aria-controls (ARIA 1.2 pattern)', () => {
        it('is true when referenced', () => {
          const vNode = queryFixture(
            html`<div role="combobox" aria-controls="target"></div>
              <div role="${role}" id="target"></div>`
          );
          assert.isTrue(isComboboxPopup(vNode));
        });

        it('is false when controlled by a select element', () => {
          const vNode = queryFixture(
            html`<select role="combobox" aria-controls="target"></select>
              <div role="${role}" id="target"></div>`
          );
          assert.isFalse(isComboboxPopup(vNode));
        });

        it('is false when not controlled by a combobox', () => {
          const vNode = queryFixture(
            html`<div role="button combobox" aria-controls="target"></div>
              <div role="${role}" id="target"></div>`
          );
          assert.isFalse(isComboboxPopup(vNode));
        });
      });

      describe('using parent owned (ARIA 1.1 pattern)', () => {
        it('is true when its a child of the combobox', () => {
          const vNode = queryFixture(
            html`<div role="combobox">
              <div role="${role}" id="target"></div>
            </div>`
          );
          assert.isTrue(isComboboxPopup(vNode));
        });

        it('is false when its not a child of a real combobox', () => {
          const vNode = queryFixture(
            html`<div role="button combobox">
              <div role="${role}" id="target"></div>
            </div>`
          );
          assert.isFalse(isComboboxPopup(vNode));
        });

        it('is false when its nearest parent with a role is not a combobox', () => {
          const vNode = queryFixture(
            html`<div role="combobox">
              <div role="region">
                <div role="${role}" id="target"></div>
              </div>
            </div>`
          );
          assert.isFalse(isComboboxPopup(vNode));
        });

        it('is true when its nearest parent with a role is not a combobox', () => {
          const vNode = queryFixture(
            html`<div role="combobox">
              <div>
                <div role="none">
                  <div role="presentation">
                    <div role="${role}" id="target"></div>
                  </div>
                </div>
              </div>
            </div>`
          );
          assert.isTrue(isComboboxPopup(vNode));
        });
      });

      describe('when using aria-owns (ARIA 1.0 pattern)', () => {
        it('is true when referenced', () => {
          const vNode = queryFixture(
            html`<div role="combobox" aria-owns="target"></div>
              <div role="${role}" id="target"></div>`
          );
          assert.isTrue(isComboboxPopup(vNode));
        });

        it('is false when owned by a select element', () => {
          const vNode = queryFixture(
            html`<select role="combobox" aria-owns="target"></select>
              <div role="${role}" id="target"></div>`
          );
          assert.isFalse(isComboboxPopup(vNode));
        });

        it('is false when not owned by a combobox', () => {
          const vNode = queryFixture(
            html`<div role="button combobox" aria-owns="target"></div>
              <div role="${role}" id="target"></div>`
          );
          assert.isFalse(isComboboxPopup(vNode));
        });
      });
    });
  }

  describe('referencing ids', () => {
    it('is true when the id is one of several ids', () => {
      const vNode = queryFixture(
        html`<div role="combobox" aria-controls="foo target bar"></div>
          <div role="listbox" id="target"></div>`
      );
      assert.isTrue(isComboboxPopup(vNode));
    });

    it('splits ids on tabs and newlines', () => {
      const vNode = queryFixture(
        html`<div role="combobox" aria-owns="foo&#9;target&#10;bar"></div>
          <div role="listbox" id="target"></div>`
      );
      assert.isTrue(isComboboxPopup(vNode));
    });

    it('does not split ids on non-breaking spaces', () => {
      const vNode = queryFixture(
        html`<div role="combobox" aria-controls="foo&nbsp;target"></div>
          <div role="listbox" id="target"></div>`
      );
      assert.isFalse(isComboboxPopup(vNode));
    });

    it('is false when the id only partially matches', () => {
      const vNode = queryFixture(
        html`<div role="combobox" aria-controls="target-1 my-target"></div>
          <div role="listbox" id="target"></div>`
      );
      assert.isFalse(isComboboxPopup(vNode));
    });

    it('matches ids case-sensitively', () => {
      const vNode = queryFixture(
        html`<div role="combobox" aria-controls="TARGET"></div>
          <div role="listbox" id="target"></div>`
      );
      assert.isFalse(isComboboxPopup(vNode));
    });

    it('is true when any of the referencing elements is a combobox', () => {
      const vNode = queryFixture(
        html`<div role="combobox button" aria-controls="target"></div>
          <select role="combobox" aria-controls="target"></select>
          <div role="combobox" aria-owns="target"></div>
          <div role="listbox" id="target"></div>`
      );
      assert.isTrue(isComboboxPopup(vNode));
    });

    it('is true for each popup referenced by the same combobox', () => {
      queryFixture(
        html`<div role="combobox" aria-controls="target popup2"></div>
          <div role="listbox" id="target"></div>
          <div role="tree" id="popup2"></div>
          <div role="tree" id="popup3"></div>`
      );
      const popup2 = axe.utils.querySelectorAll(axe._tree[0], '#popup2')[0];
      const popup3 = axe.utils.querySelectorAll(axe._tree[0], '#popup3')[0];
      const target = axe.utils.querySelectorAll(axe._tree[0], '#target')[0];
      assert.isTrue(isComboboxPopup(target));
      assert.isTrue(isComboboxPopup(popup2));
      assert.isFalse(isComboboxPopup(popup3));
    });

    it('works with ids that contain selector characters', () => {
      const vNode = queryFixture(
        html`<div role="combobox" aria-controls="a.b:c[d]#e'f"></div>
          <div role="listbox" id="a.b:c[d]#e'f"></div>`,
        '[role=listbox]'
      );
      assert.isTrue(isComboboxPopup(vNode));
    });

    it('handles ids with selector escapes the same as querySelectorAll', () => {
      // [aria-controls~="a\62"] matches aria-controls="ab"
      const vNode = queryFixture(
        html`<div role="combobox" aria-controls="ab"></div>
          <div role="listbox" id="a\\62"></div>`,
        '[role=listbox]'
      );
      assert.isTrue(isComboboxPopup(vNode));
    });

    it('only finds comboboxes in the same shadow root', () => {
      const vNode = queryFixture(
        html`<div role="combobox" aria-controls="target"></div>
          <div id="shadow">
            <template shadowrootmode="open">
              <div role="listbox" id="target"></div>
            </template>
          </div>`
      );
      assert.isFalse(isComboboxPopup(vNode));
    });

    it('finds comboboxes per shadow root', () => {
      const shadowPopup = queryFixture(
        html`<div role="listbox" id="target" class="light"></div>
          <div id="shadow">
            <template shadowrootmode="open">
              <div role="combobox" aria-controls="target"></div>
              <div role="listbox" id="target"></div>
            </template>
          </div>`
      );
      const lightPopup = axe.utils.querySelectorAll(axe._tree[0], '.light')[0];
      assert.isTrue(isComboboxPopup(shadowPopup));
      assert.isFalse(isComboboxPopup(lightPopup));
    });
  });

  describe('options.popupRoles', () => {
    it('allows custom popup roles', () => {
      const vNode = queryFixture(
        html`<div role="combobox" aria-controls="target"></div>
          <div role="button" id="target"></div>`
      );
      assert.isFalse(isComboboxPopup(vNode));
      assert.isTrue(isComboboxPopup(vNode, { popupRoles: ['button'] }));
    });

    it('overrides the default popup roles', () => {
      const vNode = queryFixture(
        html`<div role="combobox" aria-controls="target"></div>
          <div role="listbox" id="target"></div>`
      );
      assert.isTrue(isComboboxPopup(vNode));
      assert.isFalse(isComboboxPopup(vNode, { popupRoles: ['button'] }));
    });
  });
});
