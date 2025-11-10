'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Box, Stack, TextField, IconButton, Typography, CircularProgress, Modal, styled, Container } from '@mui/material';
import { Send, Image as ImageIcon, Microphone2, CloseCircle, Paperclip } from 'iconsax-react';
import { useAuthStore } from 'store/auth';
import { MessageInput } from 'types/chat';
import MessageBubble from './messag-bubble';
import FileInput from '@components/FilledInput';
import Image from 'next/image';
import {
  ChatTokenFetch,
  CreateSRMessage,
  CreateSRNotification,
  NOTIFICATION_TYPES,
  NotificationReadState,
  ServiceRequest,
  UploadedFile
} from 'types/service-request';
import { useParams } from 'next/navigation';
import { capitalizeFirstLetter } from 'utils/formatter';
import { useGetChatToken, useGetPresignedUrl, useSendNotification, useUpdateReadState } from 'hooks/service-request/service-request';
import { createMessage, signInAndSubscribeToMessages } from 'utils/firebase/firebase-config';
import { CustomFile } from 'types/dropzone';
import { FileMetadata } from '@components/StyledUploadButton';
import { MediaContent } from 'types/media-content.type';
import { uploadFiletoS3 } from 'api/service-request/service-request';
import { HttpStatusCode } from 'axios';
import { StyledGridOverlay } from '@components/third-party';

const StyledModal = styled(Modal)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
});

const StyledMessageContainer = styled(Box)(({ theme }) => ({
  flex: 1,
  overflowY: 'auto',
  padding: theme.spacing(2),
  '&::-webkit-scrollbar': {
    width: '6px',
    height: '6px'
  },
  '&::-webkit-scrollbar-track': {
    background: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
    borderRadius: '10px'
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
    borderRadius: '10px',
    '&:hover': {
      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)'
    }
  },
  '&::-webkit-scrollbar-corner': {
    backgroundColor: 'transparent'
  },
  scrollbarWidth: 'thin',
  scrollbarColor: `${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)'} transparent`
}));

interface ChatProps {
  serviceRequest: ServiceRequest;
}
// eslint-disable-next-line react/prop-types
const Chat: React.FC<ChatProps> = ({ serviceRequest }) => {
  const createNotification = useSendNotification();
  const updateReadStatus = useUpdateReadState();
  const getSignedUrl = useGetPresignedUrl();
  const [messageInput, setMessageInput] = useState<MessageInput>({ text: '' });
  const [messages, setMessages] = useState<CreateSRMessage[]>();
  const [isLoading, setIsLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [resourceType, setResourceType] = useState<string>('');
  const [previewAttachment, setPreviewAttachment] = useState<MediaContent | null>(null);
  const [files, setFiles] = useState<CustomFile[]>([]);
  const [fileMetadata, setFileMetadata] = useState<FileMetadata[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const bottomRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const { user } = useAuthStore.getState();
  const params = useParams();
  const { sr } = params;

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    handleNotificationRead(serviceRequest.id);
  }, [serviceRequest]);

  const tokenParams: ChatTokenFetch = {
    userId: user?.id,
    role: 'user'
  };
  const { isLoading: loadingToken, data: token } = useGetChatToken(tokenParams);

  useEffect(() => {
    if (!loadingToken) {
      loadMessages();
    }
  }, [token]);

  const handleNotificationRead = async (srId: string) => {
    try {
      const readState: NotificationReadState = {
        serviceRequestId: srId || '',
        notificationType: NOTIFICATION_TYPES.CHAT
      };
      updateReadStatus.mutateAsync(readState);
    } catch (error) {
      console.error('Error update read state:', error);
    }
  };

  const loadMessages = async () => {
    try {
      if (token) {
        await signInAndSubscribeToMessages(token, sr as string, (updatedMessages) => {
          const sortedMessages = updatedMessages.sort((a, b) => {
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();

            // Default to 0 if either date is invalid
            if (isNaN(dateA) || isNaN(dateB)) {
              return 0;
            }

            return dateA - dateB; // Descending order
          });
          setMessages(sortedMessages);
          setIsLoading(false);
        });
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const checkResourceType = (resourceType: string) => {
    const imageTypes = /^image\//;
    const audioTypes = /^audio\//;
    const fileTypes = /^application\//;
    const videoTypes = /^video\//;

    if (imageTypes.test(resourceType)) {
      setResourceType('Image');
      return 'image';
    } else if (audioTypes.test(resourceType)) {
      setResourceType('Audio');
      return 'audio';
    } else if (fileTypes.test(resourceType)) {
      setResourceType('Document');
      return 'file';
    } else if (videoTypes.test(resourceType)) {
      setResourceType('Video');
      return 'video';
    }
    return 'file';
  };

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFileChange = useCallback((newFiles: CustomFile[]) => {
    setFiles(newFiles);
  }, []);

  const handleFileMetadataChange = useCallback((metadata: FileMetadata[]) => {
    setFileMetadata(metadata);
  }, []);

  useEffect(() => {
    onHandleFileChange(files, fileMetadata);
  }, [fileMetadata]);

  const onHandleFileChange = useCallback(
    async (newFiles: CustomFile[], metadata: FileMetadata[]) => {
      newFiles.forEach(async (file, index) => {
        const payload: MediaContent = {
          fileName: metadata[index].name,
          contentType: metadata[index].type,
          module: 'cmms',
          fileSize: metadata[index].size
        };

        try {
          setIsSending(true);
          setPreviewAttachment(payload);
          // Call signed url api
          const { data } = await getSignedUrl.mutateAsync(payload);
          // Upload file to s3
          if (data) {
            const fileUploadResponse = await uploadFiletoS3(file as File, data.s3Url);
            if (fileUploadResponse.status === HttpStatusCode.Ok) {
              const uploadFile: UploadedFile = {
                resourceType: checkResourceType(metadata[index].type),
                resourceName: metadata[index].name,
                resourceLink: `cmms/${data.uniqueFileName}`
              };
              // Add to uploadedFiles state
              setUploadedFiles((prevFiles) => [...prevFiles, uploadFile]);
              setIsSending(false);
            }
          }
        } catch (error) {
          return;
        }
      });
    },
    [setFiles, setFileMetadata]
  );

  const generateNotification = (userName: string, comment: string) => {
    if (comment != '') {
      return userName + ' : ' + comment;
    }
    return userName + ' : ' + resourceType;
  };

  const generateVideoThumbnail = async (videoFile: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Create object URL for the video file
      const videoUrl = URL.createObjectURL(videoFile);
      video.src = videoUrl;

      // Set video to load metadata first
      video.preload = 'metadata';

      video.onloadedmetadata = () => {
        // Seek to 1 second or 25% of video duration, whichever is less
        const seekTime = Math.min(1, video.duration * 0.25);
        video.currentTime = seekTime;
      };

      video.onloadeddata = () => {
        try {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);

          canvas.toBlob(
            (blob) => {
              if (blob) {
                // Clean up
                URL.revokeObjectURL(videoUrl);

                // Convert Blob to File
                const thumbnailFile = new File([blob], `${videoFile.name}.jpg`, {
                  type: 'image/jpeg',
                  lastModified: Date.now()
                });
                resolve(thumbnailFile);
              } else {
                reject(new Error('Failed to generate thumbnail'));
              }
            },
            'image/jpeg',
            0.7
          );
        } catch (error) {
          URL.revokeObjectURL(videoUrl);
          reject(error);
        }
      };

      video.onerror = (error) => {
        URL.revokeObjectURL(videoUrl);
        reject(error);
      };
    });
  };

  const handleSendMessage = async () => {
    if (!user) {
      return;
    }
    setIsSending(true);

    let thumbnailImage = '';

    // Generate and upload thumbnail if there's a video file
    if (uploadedFiles.length > 0 && uploadedFiles[0].resourceType === 'video') {
      try {
        const videoFile = files[0];
        const thumbnailBlob = await generateVideoThumbnail(videoFile);
        // Prepare thumbnail metadata
        const thumbnailMetadata: MediaContent = {
          fileName: `${uploadedFiles[0].resourceName}.jpg`,
          contentType: 'image/jpeg',
          module: 'cmms',
          fileSize: thumbnailBlob.size
        };

        // Get signed URL for thumbnail
        const { data: thumbnailData } = await getSignedUrl.mutateAsync(thumbnailMetadata);
        // Upload thumbnail to S3
        if (thumbnailData) {
          const thumbnailUploadResponse = await uploadFiletoS3(thumbnailBlob, thumbnailData.s3Url);
          if (thumbnailUploadResponse.status === HttpStatusCode.Ok) {
            thumbnailImage = `cmms/${thumbnailData.uniqueFileName}`;
          }
        }
      } catch (error) {
        console.error('Error generating/uploading thumbnail:', error);
      }
    }

    const sendMessage: CreateSRMessage = {
      serviceRequestId: sr as string,
      comment: messageInput.text,
      resourceLink: uploadedFiles && uploadedFiles.length > 0 ? uploadedFiles[0].resourceLink : '',
      resourceType: uploadedFiles && uploadedFiles.length > 0 ? uploadedFiles[0].resourceType : '',
      thumbnailImage, // Add the thumbnail link to the message
      createdBy: user?.id,
      createdByName: capitalizeFirstLetter(user?.firstName) + ' ' + capitalizeFirstLetter(user?.lastName),
      createdByRole: user?.role?.name,
      createdAt: new Date().toISOString()
    };

    const notification: CreateSRNotification = {
      serviceRequestId: sr as string,
      media: ['WEB'],
      message: {
        title: serviceRequest?.srId + ' | ' + serviceRequest?.title,
        description: generateNotification(capitalizeFirstLetter(user?.firstName), messageInput.text)
      },
      type: NOTIFICATION_TYPES.CHAT,
      timingId: null
    };
    try {
      await createMessage(sr as string, sendMessage);
      createNotification.mutateAsync(notification);
      setMessageInput({ text: '' });
      setPreviewAttachment(null);
      setIsSending(false);
      setFiles([]);
      setFileMetadata([]);
      setUploadedFiles([]);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleVoiceRecording = async () => {
    if (isRecording) {
      stopRecording();
    } else {
      await startRecording();
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      const audioChunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, {
          type: 'audio/webm;codecs=opus'
        });

        // Use FileReader to extract file metadata
        const metadata = {
          name: `recording-${Date.now()}.webm`,
          type: audioBlob.type,
          size: audioBlob.size
        };

        if (user) {
          // Create the payload
          const metaData: MediaContent = {
            fileName: metadata.name,
            contentType: 'audio/webm',
            module: 'cmms',
            fileSize: metadata.size
          };

          // Use the payload as needed (e.g., send it to a server)
          try {
            setPreviewAttachment(metaData);
            // Call signed url api
            const { data } = await getSignedUrl.mutateAsync(metaData);
            // Upload file to s3
            if (data) {
              const fileUploadResponse = await uploadFiletoS3(audioBlob as File, data.s3Url);
              if (fileUploadResponse.status === HttpStatusCode.Ok) {
                const uploadFile: UploadedFile = {
                  resourceType: checkResourceType(metadata.type),
                  resourceName: metadata.name,
                  resourceLink: `cmms/${data.uniqueFileName}`
                };
                // Add to uploadedFiles state
                setUploadedFiles((prevFiles) => [...prevFiles, uploadFile]);
              }
            }
          } catch (error) {
            return;
          }
        }
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      // Handle error appropriately
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  if (loadingToken || isLoading) {
    return (
      <Box sx={{ p: 5, height: '35vh' }}>
        <StyledGridOverlay sx={{ height: '35vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <Box sx={{ height: 'calc(100vh - 300px)', display: 'flex', flexDirection: 'column' }}>
      <StyledMessageContainer sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
        {messages?.map((msg, index) => (
          <MessageBubble
            key={`${msg.createdBy}-${index}`} // Dynamically generate a key
            message={msg}
            isOwnMessage={msg.createdBy === user?.id}
            onImageClick={(url) => setSelectedImage(url)}
          />
        ))}
        <div ref={bottomRef} />
      </StyledMessageContainer>

      <Container
        sx={{
          borderTop: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          pt: 1
        }}
      >
        {previewAttachment && (
          <Box sx={{ p: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="caption">{previewAttachment.fileName}</Typography>
              <IconButton
                size="small"
                onClick={() => {
                  setPreviewAttachment(null);
                  setMessageInput((prev) => ({ ...prev, attachments: undefined }));
                }}
              >
                <CloseCircle size={16} />
              </IconButton>
            </Stack>
          </Box>
        )}

        <Stack direction="row" spacing={2} alignItems="center" sx={{ p: 1 }}>
          <IconButton
            onClick={handleVoiceRecording}
            sx={{
              color: isRecording ? 'error.main' : 'text.secondary',
              '&:hover': {
                backgroundColor: 'action.hover'
              }
            }}
            title={isRecording ? 'Stop recording' : 'Start voice recording'}
          >
            <Microphone2 />
          </IconButton>

          <TextField
            fullWidth
            multiline
            maxRows={4}
            value={messageInput.text}
            onChange={(e) => setMessageInput((prev) => ({ ...prev, text: e.target.value }))}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder={isRecording ? 'Recording...' : 'Type your message...'}
            disabled={isRecording || isSending}
            sx={{
              '& .MuiOutlinedInput-root': {
                backgroundColor: 'background.paper'
              }
            }}
          />

          <Box sx={{ display: 'flex', gap: 1 }}>
            <FileInput
              onChange={(file: File | null) => {
                if (!file) {
                  return;
                }

                handleFileChange([file]); // Pass as a single-item array to your handler

                const fileMetadata: FileMetadata = {
                  name: file.name,
                  size: file.size,
                  type: file.type,
                  file // Include the raw File object
                };

                handleFileMetadataChange([fileMetadata]); // Pass as a single-item array
              }}
              accept="image/*, video/*"
              disabled={isRecording}
              maxSize={25 * 1024 * 1024}
              icon={<ImageIcon />}
              buttonText="Upload image"
              helperText={''}
              error={previewAttachment?.fileSize && previewAttachment.fileSize > 25 * 1024 * 1024 ? 'File too large' : undefined}
            />

            <FileInput
              onChange={(file: File | null) => {
                if (!file) {
                  return;
                }

                handleFileChange([file]); // Pass as a single-item array to your handler

                const fileMetadata: FileMetadata = {
                  name: file.name,
                  size: file.size,
                  type: file.type,
                  file // Include the raw File object
                };

                handleFileMetadataChange([fileMetadata]); // Pass as a single-item array
              }}
              accept=".pdf,.doc,.docx,.txt,.mp3,.mp4,.mov"
              disabled={isRecording}
              maxSize={25 * 1024 * 1024}
              icon={<Paperclip />}
              buttonText="Upload file"
              helperText={''}
              error={previewAttachment?.fileSize && previewAttachment.fileSize > 25 * 1024 * 1024 ? 'File too large' : undefined}
            />
          </Box>

          <IconButton
            color="primary"
            onClick={handleSendMessage}
            disabled={(!messageInput.text.trim() || isRecording || isSending) && uploadedFiles.length === 0}
            sx={{
              bgcolor: 'primary.main',
              color: 'common.white',
              '&:hover': {
                bgcolor: 'primary.dark'
              },
              '&.Mui-disabled': {
                bgcolor: 'action.disabledBackground'
              }
            }}
          >
            {isSending ? <CircularProgress size={24} color="inherit" /> : <Send />}
          </IconButton>
        </Stack>
      </Container>

      <StyledModal open={!!selectedImage} onClose={() => setSelectedImage(null)}>
        <Box
          sx={{
            maxWidth: '100vw',
            maxHeight: '100vh',
            bgcolor: 'background.paper',
            borderRadius: 1,
            p: 2,
            position: 'relative'
          }}
        >
          <IconButton onClick={() => setSelectedImage(null)} sx={{ position: 'absolute', right: 8, top: 8 }}>
            <CloseCircle />
          </IconButton>
          <Image src={selectedImage || ''} alt="Preview" style={{ maxWidth: '100%', maxHeight: '85vh', objectFit: 'contain' }} />
        </Box>
      </StyledModal>
    </Box>
  );
};

export default Chat;
