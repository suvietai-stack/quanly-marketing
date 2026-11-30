export interface EffectiveBizAccess {
  user_id: string;
  permissions: string[];
  server_now: string;
  next_change: string | null;
  super_admin: boolean;
  appointments: AccessAppointment[];
  legacy_assignments: AccessAppointment[];
  exceptions: { id: string; permission: string; scope_kind: string; reason: string; granted_by: string; ended_at: string | null }[];
}
export interface AccessAppointment { id: string; position: string; scope: string; unit_name: string; started_at: string; ended_at: string | null }
/** Business / 3K permissions come from biz_effective_access, not the general Base snapshot.
 * CRM integration permissions are intentionally managed by the general Base role system. */
export function isBusinessScopedPermission(key: string): boolean {
  return key.startsWith('k3.') || (key.startsWith('biz.') && !key.startsWith('biz.crm_'));
}
