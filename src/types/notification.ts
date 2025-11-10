export interface Notification {
  _id: string;
  notification_id: string;
  notification_type: string;
  template_name: string;
  transaction_id: string;
  source: string;
  timestamp: Date;
  scheduled_time?: string;
  priority: number;
  recipient: Recipient;
  payload?: Payload;
  metadata?: Record<string, any>;
  status: string;
}

export interface Recipient {
  email: string;
  name?: string;
  phoneNumber?: string;
}

export interface Payload {
  attachments?: Attachment[];
  placeholders?: {
    subject: string;
    name: string;
    organization: string;
    date: Date;
  };
}

export interface Attachment {
  name: string;
  url: string;
}

export interface NotificationParams {
  perPage: number;
  pageNumber: number;
  notificationId?: string;
  recipient?: string;
  fromDate?: string;
  toDate?: string;
  status?: string;
  type?: string;
  sortBy?: string | null;
}
