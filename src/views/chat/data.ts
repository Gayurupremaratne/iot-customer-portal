import { ChatMessage } from 'types/chat';

export const getRoleColor = (role: string): string => {
  switch (role.toUpperCase()) {
    case 'TECHNICIAN':
      return '#2196f3';
    case 'FACILITY_MANAGER':
      return '#4caf50';
    case 'CS_AGENT':
      return '#ff9800';
    default:
      return '#757575';
  }
};

export const sampleChats: ChatMessage[] = [
  {
    id: '1',
    type: 'text',
    text: "I've checked the AC unit in room 203, there seems to be a refrigerant leak.",
    senderId: 'tech1',
    senderName: 'John Technician',
    senderRole: 'TECHNICIAN',
    timestamp: '2024-11-28T09:00:00Z',
    serviceRequestId: 'SR001'
  },
  {
    id: '2',
    type: 'image',
    text: "Here's a photo of the leak:",
    attachments: [
      {
        id: '1',
        url: '/assets/images/color-logo.png',
        type: 'image/jpeg',
        name: 'leak.jpg',
        size: 245000
      }
    ],
    senderId: 'tech1',
    senderName: 'John Technician',
    senderRole: 'TECHNICIAN',
    timestamp: '2024-11-28T09:01:00Z',
    serviceRequestId: 'SR001'
  },
  {
    id: '3',
    type: 'voice',
    voiceUrl: '/assets/test.opus',
    voiceDuration: 15,
    senderId: 'fm1',
    senderName: 'Sarah Manager',
    senderRole: 'FACILITY_MANAGER',
    timestamp: '2024-11-28T09:05:00Z',
    serviceRequestId: 'SR001'
  }
];
