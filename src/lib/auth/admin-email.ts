export const ADMIN_EMAIL = "nilesh_ag1@hotmail.com";

export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  return email?.trim().toLowerCase() === ADMIN_EMAIL;
}
