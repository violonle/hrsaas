export class JwtPayload {
  sub: string;       // User ID
  username: string;
  tenantId: string;
  roles: string[];   // e.g. ['SUPER_ADMIN', 'HR_ADMIN']
  permissions: string[]; // e.g. ['employee:read', 'salary:write']
}
