describe('text.sanitize', () => {
  it('should collapse whitespace and trim', () => {
    assert.equal(axe.commons.text.sanitize('\thi\t'), 'hi');
    assert.equal(axe.commons.text.sanitize('\t\nhi \t'), 'hi');
    assert.equal(axe.commons.text.sanitize('\thi \n\t '), 'hi');
    assert.equal(axe.commons.text.sanitize(' hi\r\nok'), 'hi\nok');
    assert.equal(axe.commons.text.sanitize('hello\u00A0there'), 'hello there');
  });

  it('should trim strings without whitespace to collapse', () => {
    assert.equal(axe.commons.text.sanitize(' hi '), 'hi');
    assert.equal(axe.commons.text.sanitize('hi there'), 'hi there');
    assert.equal(axe.commons.text.sanitize('hi\tthere\n'), 'hi\tthere');
    assert.equal(axe.commons.text.sanitize('hi\rthere'), 'hi\rthere');
  });

  it('should collapse whitespace runs that include non-breaking spaces', () => {
    assert.equal(axe.commons.text.sanitize('hi\u00A0 there'), 'hi there');
    assert.equal(axe.commons.text.sanitize('\u00A0hi\u00A0'), 'hi');
  });

  it('should accept null', () => {
    assert.equal(axe.commons.text.sanitize(null), '');
  });
});
