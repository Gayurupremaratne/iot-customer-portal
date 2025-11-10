import { FC, useState } from 'react';
import { Box, Card, CardContent, Dialog, DialogContent, IconButton, Stack, Typography, useTheme } from '@mui/material';
import { DocumentDownload, CloseSquare } from 'iconsax-react';
import AudioPlayer from './audio-player';
import { CreateSRMessage } from 'types/service-request';
import moment from 'moment';
import { capitalizeEachWord } from 'utils/formatter';
import Image from 'next/image';
import ReactPlayer from 'react-player';

interface MessageBubbleProps {
  message: CreateSRMessage;
  isOwnMessage: boolean;
  onImageClick: (url: string) => void;
}

const getInitials = (name: string): string => {
  if (!name) {
    return '';
  }
  return name
    .split(' ')
    .map((part: string) => part[0])
    .join('')
    .toUpperCase();
};

const getRoleName = (role: string | undefined) => {
  switch (role) {
    case 'engineering-assistant':
      return 'Dispatch';
    case 'technician':
      return 'Technician';
    default:
      return 'Agent';
  }
};

const MessageBubble: FC<MessageBubbleProps> = ({ message, isOwnMessage }) => {
  const theme = useTheme();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showVideoModal, setShowVideoModal] = useState(false); // Add this line

  const handlePreviewImage = (resourceLink: string) => {
    const imageUrl = `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${resourceLink}`;
    setPreviewImage(imageUrl);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setPreviewImage(null);
  };

  const loaderProp = ({ src }: { src: string }): string => {
    return src;
  };

  const handleDownload = (resourceLink: string) => {
    const fullUrl = `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${resourceLink}`;
    const link = document.createElement('a');
    link.href = fullUrl;
    link.download = resourceLink;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderAttachment = (): JSX.Element | null => {
    switch (message.resourceType) {
      case 'image':
        return (
          <Box
            sx={{
              mt: message.comment ? 1 : 0,
              cursor: 'pointer'
            }}
          >
            <Image
              src={`${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${message.resourceLink}`}
              alt="Attached image"
              width={400}
              height={300}
              style={{ maxWidth: '100%', display: 'block' }}
              onClick={() => handlePreviewImage(message.resourceLink)}
              loader={loaderProp}
            />
          </Box>
        );
      case 'file':
        return (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{
              mt: message.comment ? 1 : 0,
              color: isOwnMessage ? 'common.white' : 'primary.main',
              cursor: 'pointer',
              pl: 1,
              pr: 1
            }}
          >
            <Typography variant="body1">{message.resourceLink}</Typography>
            <DocumentDownload size={20} onClick={() => handleDownload(message.resourceLink)} />
          </Stack>
        );
      case 'audio':
        return (
          <Box sx={{ mt: message.comment ? 1 : 0, pl: 1, pr: 1 }}>
            <AudioPlayer url={`${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${message.resourceLink}`} duration={60} />
          </Box>
        );
      case 'video':
        return (
          <>
            <Box
              sx={{
                width: '200px',
                height: '200px',
                mt: message.comment ? 1 : 0,
                position: 'relative',
                cursor: 'pointer'
              }}
              onClick={() => setShowVideoModal(true)}
            >
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${message.thumbnailImage}`}
                alt="Video thumbnail"
                width={200}
                height={200}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '8px',
                  objectFit: 'cover'
                }}
                loader={loaderProp}
              />
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  bgcolor: 'common.white',
                  borderRadius: '50%',
                  width: 60,
                  height: 60,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Box component="svg" viewBox="0 0 24 24" sx={{ width: 30, height: 30, fill: 'primary.main' }}>
                  <path d="M8 5v14l11-7z" />
                </Box>
              </Box>
            </Box>

            <Dialog open={showVideoModal} onClose={() => setShowVideoModal(false)} maxWidth="md" fullWidth>
              <DialogContent>
                <IconButton onClick={() => setShowVideoModal(false)} sx={{ position: 'absolute', top: 8, right: 8 }}>
                  <CloseSquare />
                </IconButton>
                <ReactPlayer
                  url={`${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${message.resourceLink}`}
                  controls
                  width="100%"
                  height="450px"
                  playing
                />
              </DialogContent>
            </Dialog>
          </>
        );
      default:
        return null;
    }
  };

  const AvatarCircle: FC<{ name: string; role: string | undefined }> = ({ name, role }) => {
    // Determine the background color based on the role
    const getBackgroundColor = (role: string | undefined) => {
      switch (role) {
        case 'engineering-assistant':
          return 'customStatusText.checkOut';
        case 'technician':
          return 'customStatusText.verification';
        default:
          return 'success.main';
      }
    };

    return (
      <Box
        sx={{
          width: 30,
          height: 30,
          borderRadius: '50%',
          backgroundColor: getBackgroundColor(role),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '0.88rem',
          fontWeight: 'bold'
        }}
      >
        {getInitials(name)}
      </Box>
    );
  };

  return (
    <Stack direction="row" spacing={2} justifyContent={isOwnMessage ? 'flex-end' : 'flex-start'} sx={{ mb: 1 }}>
      {!isOwnMessage && <AvatarCircle name={message.createdByName} role={message.createdByRole} />}

      <Stack sx={{ maxWidth: '70%' }}>
        <Stack
          direction="column"
          spacing={0}
          alignItems="start"
          sx={{
            ml: isOwnMessage ? 'auto' : 0
          }}
        >
          {!isOwnMessage && (
            <div>
              <Typography
                variant="subtitle2"
                sx={{
                  color: isOwnMessage ? 'primary.main' : 'text.primary'
                }}
              >
                {capitalizeEachWord(message.createdByName)}
              </Typography>
              <Box
                sx={{
                  color: 'text.secondary',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'between',
                  gap: 2
                }}
              >
                <Typography variant="caption">{getRoleName(message.createdByRole || '')}</Typography>
                <Typography variant="caption">•</Typography>
                <Typography variant="caption">{moment(message.createdAt).format('MMM D, h:mm A')}</Typography>
              </Box>
            </div>
          )}
          {isOwnMessage && <Typography variant="caption">{moment(message.createdAt).format('MMM D, h:mm A')}</Typography>}
        </Stack>
        <Card
          sx={{
            bgcolor: isOwnMessage ? 'primary.main' : 'background.paper',
            boxShadow: theme.customShadows?.z1
          }}
        >
          <CardContent sx={{ p: 0.3, '&:last-child': { pb: 0 } }}>
            {message.comment && (
              <Typography
                sx={{
                  color: isOwnMessage ? 'common.white' : 'text.primary',
                  wordBreak: 'break-word',
                  p: 1
                }}
                variant="body1"
              >
                {message.comment}
              </Typography>
            )}

            {message.resourceType && renderAttachment()}

            {message.resourceType === 'voice' && (
              <Box sx={{ mt: message.comment ? 1 : 0 }}>
                <AudioPlayer
                  url={message.resourceLink.startsWith('/') ? `${window.location.origin}${message.resourceLink}` : message.resourceLink}
                  duration={60}
                />
              </Box>
            )}
          </CardContent>
        </Card>
      </Stack>
      <Dialog open={isModalOpen} onClose={closeModal} maxWidth="md" fullWidth>
        <DialogContent style={{ position: 'relative', textAlign: 'center' }}>
          <IconButton onClick={closeModal} style={{ position: 'absolute', top: '10px', right: '10px' }} aria-label="close">
            <CloseSquare />
          </IconButton>
          {previewImage && (
            <Image
              src={previewImage}
              alt="Preview"
              width={800}
              height={600}
              style={{ maxWidth: '100%', height: 'auto' }}
              loader={loaderProp}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* {isOwnMessage && <AvatarCircle name={message.createdByName} />} */}
    </Stack>
  );
};

export default MessageBubble as FC<MessageBubbleProps>;
