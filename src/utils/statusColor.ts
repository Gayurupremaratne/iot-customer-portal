export const getStatusColorString = (status: string | undefined) => {
  const normalizedStatus = status?.startsWith('STATUS_') ? status?.replace('STATUS_', '') : status;

  switch (normalizedStatus) {
    case 'CREATED':
      return 'customStatus.created';
    case 'ASSIGNED':
      return 'customStatus.assigned';
    case 'ACKNOWLEDGED':
      return 'customStatus.acknoledged';
    case 'REJECTED':
      return 'customStatus.rejected';
    case 'CHECKED_IN':
      return 'customStatus.checkIn';
    case 'RESOLVED':
      return 'customStatus.resolved';
    case 'VERIFIED':
      return 'customStatus.verification';
    case 'VERIFICATION_PENDING':
      return 'customStatus.pending';
    case 'CHECKED_OUT':
      return 'customStatus.checkOut';
    case 'COMPLETED':
      return 'customStatus.completed';
    default:
      return 'customStatus.created';
  }
};

export const getStatusTextColorString = (status: string | undefined) => {
  const normalizedStatus = status?.startsWith('STATUS_') ? status?.replace('STATUS_', '') : status;

  switch (normalizedStatus) {
    case 'CREATED':
      return 'customStatusText.created';
    case 'ASSIGNED':
      return 'customStatusText.assigned';
    case 'ACKNOWLEDGED':
      return 'customStatusText.acknoledged';
    case 'REJECTED':
      return 'customStatusText.rejected';
    case 'CHECKED_IN':
      return 'customStatusText.checkIn';
    case 'RESOLVED':
      return 'customStatusText.resolved';
    case 'VERIFIED':
      return 'customStatusText.verification';
    case 'VERIFICATION_PENDING':
      return 'customStatusText.pending';
    case 'CHECKED_OUT':
      return 'customStatusText.checkOut';
    case 'COMPLETED':
      return 'customStatusText.completed';
    default:
      return 'customStatusText.created';
  }
};
//CREATED, ASSIGNED, ACKNOWLEDGED, CHECKED-IN, RESOLVED, VERIFICATION_PENDING, CHECKED-OUT, COMPLETED

export const getNotificationStatusTextColorString = (status: string | undefined) => {
  const normalizedStatus = status?.startsWith('STATUS_') ? status?.replace('STATUS_', '') : status;

  switch (normalizedStatus) {
    case 'CREATED':
      return 'customStatus.created';
    case 'ACKNOWLEDGED':
      return 'customStatus.acknoledged';
    case 'SCHEDULED':
      return 'customStatus.pending';
    case 'TRASNFORMED':
      return 'customStatus.checkIn';
    case 'QUEUED':
      return 'customStatus.verification';
    case 'FAILED':
      return 'customStatus.rejected';
    case 'DELIVERED':
      return 'customStatus.assigned';
    default:
      return 'customStatus.created';
  }
};
