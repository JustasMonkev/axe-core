describe('table.getCellPosition', () => {
  const html = axe.testUtils.html;
  const fixture = document.getElementById('fixture');

  afterEach(() => {
    fixture.innerHTML = '';
    axe._tree = undefined;
  });

  it('should get x, y coordinates given a cell', () => {
    fixture.innerHTML = html`
      <table>
        <tr>
          <td></td>
          <td></td>
          <td></td>
        </tr>
        <tr>
          <td></td>
          <td id="target"></td>
          <td></td>
        </tr>
        <tr>
          <td></td>
          <td></td>
          <td></td>
        </tr>
      </table>
    `;

    const target = document.getElementById('target');

    axe.testUtils.flatTreeSetup(fixture.firstElementChild);
    assert.deepEqual(axe.commons.table.getCellPosition(target), {
      x: 1,
      y: 1
    });
  });

  it('should handle colspans', () => {
    fixture.innerHTML = html`
      <table>
        <tr>
          <td></td>
          <td></td>
          <td></td>
        </tr>
        <tr>
          <td colspan="2"></td>
          <td id="target"></td>
        </tr>
        <tr>
          <td></td>
          <td></td>
          <td></td>
        </tr>
      </table>
    `;

    const target = document.getElementById('target');

    axe.testUtils.flatTreeSetup(fixture.firstElementChild);
    assert.deepEqual(axe.commons.table.getCellPosition(target), {
      x: 2,
      y: 1
    });
  });

  it('should handle rowspans', () => {
    fixture.innerHTML = html`
      <table>
        <tr>
          <td rowspan="2"></td>
          <td></td>
          <td></td>
        </tr>
        <tr>
          <td></td>
          <td id="target"></td>
        </tr>
        <tr>
          <td></td>
          <td></td>
          <td></td>
        </tr>
      </table>
    `;

    const target = document.getElementById('target');

    axe.testUtils.flatTreeSetup(fixture.firstElementChild);
    assert.deepEqual(axe.commons.table.getCellPosition(target), {
      x: 2,
      y: 1
    });
  });

  it('should handle rowspans and colspans', () => {
    fixture.innerHTML = html`
      <table>
        <tr>
          <td rowspan="2" colspan="2"></td>
          <td></td>
        </tr>
        <tr>
          <td id="target"></td>
        </tr>
        <tr>
          <td></td>
          <td></td>
          <td></td>
        </tr>
      </table>
    `;

    const target = document.getElementById('target');

    axe.testUtils.flatTreeSetup(fixture.firstElementChild);
    assert.deepEqual(axe.commons.table.getCellPosition(target), {
      x: 2,
      y: 1
    });
  });

  it('should handle intermittent empty rows', () => {
    fixture.innerHTML = html`
      <table>
        <tr>
          <td></td>
          <td></td>
          <td></td>
        </tr>
        <tr></tr>
        <tr>
          <td></td>
          <td id="target"></td>
          <td></td>
        </tr>
        <tr>
          <td></td>
          <td></td>
          <td></td>
        </tr>
        <tr></tr>
      </table>
    `;

    const target = document.getElementById('target');

    axe.testUtils.flatTreeSetup(fixture.firstElementChild);
    assert.deepEqual(axe.commons.table.getCellPosition(target), {
      x: 1,
      y: 2
    });
  });
  it('should use the table grid when passed', () => {
    const a = document.createElement('td');
    const b = document.createElement('td');
    const c = document.createElement('td');
    const tableGrid = [
      [a, a],
      [b, c]
    ];
    assert.deepEqual(axe.commons.table.getCellPosition(a, tableGrid), {
      x: 0,
      y: 0
    });
    assert.deepEqual(axe.commons.table.getCellPosition(c, tableGrid), {
      x: 1,
      y: 1
    });
  });

  it('should return the first position of a spanning cell', () => {
    const a = document.createElement('td');
    const b = document.createElement('td');
    const tableGrid = [
      [b, a],
      [a, a]
    ];
    assert.deepEqual(axe.commons.table.getCellPosition(a, tableGrid), {
      x: 1,
      y: 0
    });
  });

  it('should skip missing rows and empty positions in the table grid', () => {
    const a = document.createElement('td');
    const b = document.createElement('td');
    const row = [];
    row[2] = a;
    const tableGrid = [undefined, row, [b]];
    assert.deepEqual(axe.commons.table.getCellPosition(a, tableGrid), {
      x: 2,
      y: 1
    });
    assert.isUndefined(axe.commons.table.getCellPosition(undefined, tableGrid));
  });

  it('should return undefined for a cell that is not in the table grid', () => {
    const a = document.createElement('td');
    const b = document.createElement('td');
    assert.isUndefined(axe.commons.table.getCellPosition(b, [[a]]));
  });

  it('should return the same position object for repeated calls', () => {
    const a = document.createElement('td');
    const b = document.createElement('td');
    const tableGrid = [[a, b]];
    assert.strictEqual(
      axe.commons.table.getCellPosition(b, tableGrid),
      axe.commons.table.getCellPosition(b, tableGrid)
    );
  });
});
