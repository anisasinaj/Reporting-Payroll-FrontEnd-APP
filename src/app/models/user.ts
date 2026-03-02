export type UserRole = 'ADMIN' | 'HR' | 'REPORTER' | 'EMPLOYEE';

export interface User {
  user_id: number;
  name: string;
  email: string;
  role: UserRole;
  user_status: boolean | 0 | 1;
  created_at?: string;
  updated_at?: string;
  iduser: string;
}
