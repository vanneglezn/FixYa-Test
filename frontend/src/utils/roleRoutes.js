export const roleHome = {
  ADMIN: '/admin',
  CLIENTE: '/cliente',
  TECNICO: '/tecnico',
};

export function getRoleHome(role) {
  return roleHome[String(role || '').toUpperCase()] || '/';
}
