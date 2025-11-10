export interface IncidentUser {
  uniqueId: string;
  team: string;
  user: {
    username: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  joiningDate: Date;
  role: number;
}

export interface Holiday {
  description: string;
  recurrence: {
    type: string;
    daily: {
      days: number;
      every: string;
    };
    weekly: {
      every: number;
      on: [];
    };
    monthly: {
      type: string;
      every: number;
      month: number;
      quarter: string;
      day: string;
      custom_month: number;
    };
    yearly: {
      every: number;
      type: string;
      on: {
        month: string;
        day: number;
      };
      custom: {
        quarter: string;
        month: string;
        day: string;
      };
    };
  };
  start_date: string;
  end_date: string;
  end_by: string;
  occurrences: number;
}
