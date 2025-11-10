export interface UserActivity {
  id: string;
  unitId: string;
  userId: string;
  username: string;
  activity: string;
  type: string;
  old: string;
  new: string;
  ipAdd: string;
  notes: string;
  hostname: string;
  createdAt: Date;
  updatedAt: Date;
}
