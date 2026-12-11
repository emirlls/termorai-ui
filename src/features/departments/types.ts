export interface Department {
  id: string;
  name: string;
  description: string | null;
  memberCount: number;
  /** Non-archived contracts assigned to the department. */
  documentCount: number;
}

export interface DepartmentSaveInput {
  name: string;
  description: string | null;
}
