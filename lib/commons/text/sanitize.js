/**
 * Matches the characters sanitize replaces: non-breaking spaces and runs of
 * whitespace (which includes `\r\n`)
 * @private
 */
const NEEDS_REPLACING = / |\s\s/;

/**
 * Removes carriage returns, newline characters, tabs, non-breaking spaces, and trailing spaces from string
 * @method sanitize
 * @memberof axe.commons.text
 * @instance
 * @param  {String} str String to be cleaned
 * @return {String} Sanitized string
 */
function sanitize(str) {
  if (!str) {
    return '';
  }

  // Most strings have nothing to replace. One test is about twice as fast as
  // running the replacements, which then do nothing.
  if (!NEEDS_REPLACING.test(str)) {
    return str.trim();
  }

  return str
    .replace(/\r\n/g, '\n')
    .replace(/ /g, ' ')
    .replace(/[\s]{2,}/g, ' ')
    .trim();
}

export default sanitize;
