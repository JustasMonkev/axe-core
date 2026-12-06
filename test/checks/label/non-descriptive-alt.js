describe('non-descriptive-alt', () => {
  const { checkSetup, html } = axe.testUtils;
  const checkContext = axe.testUtils.MockCheckContext();
  const check = checks['non-descriptive-alt'];
  const options = check.options;

  afterEach(() => {
    checkContext.reset();
  });

  it('returns true when alt is a file name', () => {
    const params = checkSetup(
      html`<img id="target" alt="IMG_0423.JPG" />`,
      options
    );
    assert.isTrue(check.evaluate.apply(checkContext, params));
    assert.deepEqual(checkContext._data, {
      messageKey: 'fileName',
      name: 'IMG_0423.JPG'
    });
  });

  it('returns true when alt is a URL to an image', () => {
    const params = checkSetup(
      html`<img id="target" alt="https://example.com/img/hero.webp?v=2" />`,
      options
    );
    assert.isTrue(check.evaluate.apply(checkContext, params));
  });

  it('returns true when alt is a file name surrounded by whitespace', () => {
    const params = checkSetup(
      html`<img id="target" alt="  logo.svg " />`,
      options
    );
    assert.isTrue(check.evaluate.apply(checkContext, params));
    assert.deepEqual(checkContext._data, {
      messageKey: 'fileName',
      name: 'logo.svg'
    });
  });

  it('returns true when aria-label is a file name', () => {
    const params = checkSetup(
      html`<div id="target" role="img" aria-label="chart.png"></div>`,
      options
    );
    assert.isTrue(check.evaluate.apply(checkContext, params));
  });

  it('returns true when aria-labelledby points to a file name', () => {
    const params = checkSetup(
      html`
        <span id="lbl">banner.gif</span>
        <img id="target" aria-labelledby="lbl" />
      `,
      options
    );
    assert.isTrue(check.evaluate.apply(checkContext, params));
  });

  it('returns false when alt describes the image', () => {
    const params = checkSetup(
      html`<img id="target" alt="Company logo" />`,
      options
    );
    assert.isFalse(check.evaluate.apply(checkContext, params));
  });

  it('returns false when a description with spaces ends in an extension', () => {
    const params = checkSetup(
      html`<img id="target" alt="Screenshot of the export to logo.png" />`,
      options
    );
    assert.isFalse(check.evaluate.apply(checkContext, params));
  });

  it('returns false when the extension is not of an image', () => {
    const params = checkSetup(html`<img id="target" alt="Node.js" />`, options);
    assert.isFalse(check.evaluate.apply(checkContext, params));
  });

  it('returns false when the file name is only part of a word', () => {
    const params = checkSetup(
      html`<img id="target" alt="photo.jpgx" />`,
      options
    );
    assert.isFalse(check.evaluate.apply(checkContext, params));
  });

  it('returns false when alt is empty', () => {
    const params = checkSetup(html`<img id="target" alt="" />`, options);
    assert.isFalse(check.evaluate.apply(checkContext, params));
  });

  it('returns false when aria-label overrides a file name alt', () => {
    const params = checkSetup(
      html`<img id="target" alt="logo.png" aria-label="Company logo" />`,
      options
    );
    assert.isFalse(check.evaluate.apply(checkContext, params));
  });

  it('returns false when the role is presentation', () => {
    const params = checkSetup(
      html`<img id="target" alt="logo.png" role="presentation" />`,
      options
    );
    assert.isFalse(check.evaluate.apply(checkContext, params));
  });

  it('returns false when the role is none', () => {
    const params = checkSetup(
      html`<img id="target" alt="logo.png" role="none" />`,
      options
    );
    assert.isFalse(check.evaluate.apply(checkContext, params));
  });

  it('returns true when the role is presentation but has conflict resolution', () => {
    const params = checkSetup(
      html`<img id="target" alt="logo.png" role="presentation" tabindex="0" />`,
      options
    );
    assert.isTrue(check.evaluate.apply(checkContext, params));
  });

  it('uses the extensions option', () => {
    const params = checkSetup(html`<img id="target" alt="photo.raw" />`, {
      extensions: ['raw']
    });
    assert.isTrue(check.evaluate.apply(checkContext, params));
  });

  it('escapes the extensions option', () => {
    const params = checkSetup(html`<img id="target" alt="photo.png" />`, {
      extensions: ['p.g']
    });
    assert.isFalse(check.evaluate.apply(checkContext, params));
  });

  it('returns false when the extensions option is empty', () => {
    const params = checkSetup(html`<img id="target" alt="photo.png" />`, {
      extensions: []
    });
    assert.isFalse(check.evaluate.apply(checkContext, params));
  });

  it('returns true when a hidden element has a file name', () => {
    const params = checkSetup(
      html`<img id="target" alt="logo.png" style="display: none" />`,
      options
    );
    assert.isTrue(check.evaluate.apply(checkContext, params));
  });

  it('returns true when alt is placeholder text', () => {
    const params = checkSetup(html`<img id="target" alt="Image" />`, options);
    assert.isTrue(check.evaluate.apply(checkContext, params));
    assert.deepEqual(checkContext._data, {
      messageKey: 'placeholder',
      name: 'Image'
    });
  });

  it('returns true when placeholder text has extra whitespace', () => {
    const params = checkSetup(
      html`<img id="target" alt="  alt&nbsp;  text " />`,
      options
    );
    assert.isTrue(check.evaluate.apply(checkContext, params));
    assert.deepEqual(checkContext._data, {
      messageKey: 'placeholder',
      name: 'alt text'
    });
  });

  it('returns true when title is placeholder text', () => {
    const params = checkSetup(
      html`<input type="image" id="target" title="spacer" />`,
      options
    );
    assert.isTrue(check.evaluate.apply(checkContext, params));
  });

  it('returns false when placeholder text is only part of the alt', () => {
    const params = checkSetup(
      html`<img id="target" alt="Photo of the team" />`,
      options
    );
    assert.isFalse(check.evaluate.apply(checkContext, params));
  });

  it('uses the placeholders option', () => {
    const params = checkSetup(html`<img id="target" alt="Bild" />`, {
      placeholders: ['bild']
    });
    assert.isTrue(check.evaluate.apply(checkContext, params));
  });

  it('returns false when the placeholders option is empty', () => {
    const params = checkSetup(html`<img id="target" alt="image" />`, {
      placeholders: []
    });
    assert.isFalse(check.evaluate.apply(checkContext, params));
  });
});
