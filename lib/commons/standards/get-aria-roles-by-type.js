import cache from '../../core/base/cache';
import standards from '../../standards';

/**
 * Return a list of aria roles whose type matches the provided value.
 * @param {String} type The desired role type
 * @return {String[]} List of all roles matching the type
 */
function getAriaRolesByType(type) {
  // cached per run (cleared on teardown, like getGlobalAriaAttrs) as some
  // rule matchers call this for every element
  const rolesByType = cache.get('ariaRolesByType', () => new Map());
  if (!rolesByType.has(type)) {
    rolesByType.set(
      type,
      Object.keys(standards.ariaRoles).filter(roleName => {
        return standards.ariaRoles[roleName].type === type;
      })
    );
  }
  return rolesByType.get(type);
}

export default getAriaRolesByType;
