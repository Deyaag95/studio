export type MaintenanceAction = {
  id: string;
  date: string; // ISO string format
  equipmentId: string;
  description: string;
  status: 'Pending' | 'Done';
};
