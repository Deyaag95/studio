
export type MaintenanceAction = {
  id: string;
  date: string; // ISO string format
  equipmentId: string;
  user: string;
  description: string;
  status: 'Pending' | 'Done';
};
