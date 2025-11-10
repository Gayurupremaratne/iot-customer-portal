import { Stack } from '@mui/material';
import { ServiceRequest } from 'types/service-request';
import Chat from 'views/chat/chat';

interface ViewSRChatProps {
  serviceRequest: ServiceRequest;
}
// eslint-disable-next-line react/prop-types
const ViewSRChat: React.FC<ViewSRChatProps> = ({ serviceRequest }) => {
  return (
    <Stack sx={{ height: '100%', minHeight: '60vh' }}>
      <Chat serviceRequest={serviceRequest} />
    </Stack>
  );
};

export default ViewSRChat;
