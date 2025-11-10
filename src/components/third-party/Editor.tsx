import React, { memo, useState, useEffect, useCallback } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useTheme } from '@mui/material';
import { Box, Stack, IconButton, Typography, Chip, LinearProgress } from '@mui/material';
import { AttachFile, Close, PictureAsPdf, Image, Description, InsertDriveFile, Error as ErrorIcon } from '@mui/icons-material';

interface FileAttachment {
  file: File;
  id: string;
  progress: number;
}

interface EditorProps {
  onChange: (content: string) => void;
  onFileUpload?: (files: File[]) => Promise<string[]>;
  onAttachmentsChange?: (attachments: string[]) => void;
  placeholder?: string;
  value?: string;
  maxFileSize?: number;
  submitted?: boolean;
  isSubmitting?: boolean;
  showAttachment?: boolean;
}

const defaultAcceptedTypes = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/JPG',
  'image/jpeg',
  'image/png',
  'image/gif'
];

const getFileIcon = (type: string) => {
  if (type.startsWith('image/')) {
    return <Image sx={{ fontSize: 16 }} />;
  }
  if (type.includes('pdf')) {
    return <PictureAsPdf sx={{ fontSize: 16 }} />;
  }
  if (type.includes('word') || type.includes('document')) {
    return <Description sx={{ fontSize: 16 }} />;
  }
  return <InsertDriveFile sx={{ fontSize: 16 }} />;
};

const Editor = ({
  onChange,
  onFileUpload,
  onAttachmentsChange,
  placeholder,
  value,
  maxFileSize = 10,
  submitted = false,
  isSubmitting = false,
  showAttachment = true
}: EditorProps) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!value || submitted) {
      setAttachments([]);
      setUploadedUrls([]);
      if (onAttachmentsChange) {
        onAttachmentsChange([]);
      }
    }
  }, [value, submitted, onAttachmentsChange]);

  const handleQuillChange = useCallback(
    (content: string) => {
      const trimmedContent = content.trim();
      onChange(trimmedContent);
    },
    [onChange]
  );

  const modules = {
    toolbar: [
      [{ header: [1, 2, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
      // ['link'],
      ['clean']
    ]
  };

  const formats = ['header', 'bold', 'italic', 'underline', 'strike', 'blockquote', 'list', 'bullet', 'indent', 'link', 'image'];

  const handleFileUpload = async (files: File[]) => {
    try {
      if (!onFileUpload) {
        throw new Error('File upload handler not provided');
      }

      const fileMap = new Map(files.map((file) => [file.name, file]));

      const urls = await onFileUpload(files);
      const processedUrls = urls.map((url) => {
        const urlParts = url.split('/');
        const uniqueFileName = urlParts[urlParts.length - 1];
        const originalFile = fileMap.get(uniqueFileName.substring(uniqueFileName.lastIndexOf('-') + 1));
        return {
          url,
          originalName: originalFile?.name || uniqueFileName
        };
      });

      setUploadedUrls((prev) => [...prev, ...processedUrls.map((item) => item.url)]);

      if (onAttachmentsChange) {
        onAttachmentsChange([...uploadedUrls, ...processedUrls.map((item) => item.url)]);
      }

      return urls;
    } catch (error) {
      console.error('Error uploading files:', error);
      throw error;
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setError('');

    const invalidFiles = files.filter((file) => !defaultAcceptedTypes.includes(file.type));
    const largeFiles = files.filter((file) => file.size > maxFileSize * 1024 * 1024);

    if (invalidFiles.length > 0) {
      setError(`Invalid file type(s): ${invalidFiles.map((f) => f.name).join(', ')}`);
      return;
    }

    if (largeFiles.length > 0) {
      setError(`File(s) exceed ${maxFileSize}MB limit: ${largeFiles.map((f) => f.name).join(', ')}`);
      return;
    }

    const newAttachments = files.map((file) => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      progress: 0
    }));

    setAttachments((prev) => [...prev, ...newAttachments]);

    try {
      newAttachments.forEach((attachment) => {
        setAttachments((prev) => prev.map((a) => (a.id === attachment.id ? { ...a, progress: 50 } : a)));
      });

      await handleFileUpload(files);

      newAttachments.forEach((attachment) => {
        setAttachments((prev) => prev.map((a) => (a.id === attachment.id ? { ...a, progress: 100 } : a)));
      });
    } catch (error) {
      setError('Failed to upload files');

      newAttachments.forEach((attachment) => {
        setAttachments((prev) => prev.filter((a) => a.id !== attachment.id));
      });
    }
    event.target.value = '';
  };

  const removeAttachment = (id: string) => {
    const attachment = attachments.find((a) => a.id === id);
    if (attachment && attachment.progress === 100) {
      const index = attachments.findIndex((a) => a.id === id);
      if (index !== -1) {
        const newUrls = [...uploadedUrls];
        newUrls.splice(index, 1);
        setUploadedUrls(newUrls);
        if (onAttachmentsChange) {
          onAttachmentsChange(newUrls);
        }
      }
    }
    setAttachments((prev) => prev.filter((a) => a.id !== attachment?.id));
  };

  return (
    <div className="w-full">
      <Stack spacing={2}>
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 2
          }}
        >
          <Box sx={{ width: '100%' }}>
            <ReactQuill
              theme="snow"
              modules={modules}
              formats={formats}
              value={value || ''}
              onChange={handleQuillChange}
              placeholder={placeholder}
            />
          </Box>
          {showAttachment && (
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                justifyContent: 'flex-end'
              }}
            >
              <IconButton
                component="label"
                sx={{
                  bgcolor: theme.palette.primary.main,
                  color: 'white',
                  '&:hover': {
                    bgcolor: theme.palette.primary.dark
                  },
                  px: 2,
                  py: 1,
                  borderRadius: 1,
                  gap: 1,
                  width: 'auto',
                  height: 'auto'
                }}
              >
                <AttachFile sx={{ fontSize: 20 }} />
                <Typography variant="body2" sx={{ fontSize: 14 }}>
                  Add attachment
                </Typography>
                <input type="file" hidden multiple onChange={handleFileChange} accept={defaultAcceptedTypes.join(',')} />
              </IconButton>
            </Box>
          )}
        </Box>

        {error && (
          <Stack direction="row" spacing={1} alignItems="center">
            <ErrorIcon color="error" sx={{ fontSize: 16 }} />
            <Typography variant="caption" color="error">
              {error}
            </Typography>
          </Stack>
        )}

        {attachments.length > 0 && (
          <Stack spacing={1}>
            <Typography variant="caption" color="text.secondary">
              Attachments
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
              {attachments.map((attachment) => (
                <Chip
                  key={attachment.id}
                  icon={getFileIcon(attachment.file.type)}
                  disabled={attachment.progress < 100 || isSubmitting}
                  label={
                    <Stack spacing={0.5}>
                      <Typography variant="caption" noWrap>
                        {attachment.file.name}
                      </Typography>
                      {attachment.progress < 100 && (
                        <LinearProgress variant="determinate" value={attachment.progress} sx={{ width: 50, height: 2 }} />
                      )}
                    </Stack>
                  }
                  onDelete={() => removeAttachment(attachment.id)}
                  deleteIcon={<Close sx={{ fontSize: 16 }} />}
                  sx={{
                    maxWidth: 200,
                    height: 'auto',
                    '& .MuiChip-label': {
                      display: 'block',
                      whiteSpace: 'normal',
                      py: 0.5
                    }
                  }}
                />
              ))}
            </Stack>
          </Stack>
        )}
      </Stack>

      <style>
        {`

  .quill {

    height: 180px;

    display: flex;

    flex-direction: column-reverse;

    border-radius: 8px;

    border: 1px solid #CFD1D4;

    background-color: ${isDark ? theme.palette.background.default : '#FFFFFF'};

  }

  .ql-toolbar {

    border-bottom-left-radius: 8px;

    border-bottom-right-radius: 8px;

    border-color: rgba(40, 141, 153, 0.9);

    background-color: ${isDark ? theme.palette.background.paper : '#FFFFFF'};

    flex-shrink: 0;

    display: flex;

    justify-content: center;

    flex-wrap: wrap;

    padding: 8px;

  }

  .ql-formats {

    margin-right: 8px !important;

  }

  .ql-container {

    flex: 1;

    overflow: auto;

    border-top-left-radius: 8px;

    border-top-right-radius: 8px;

    border-color: rgba(40, 141, 153, 0.9);

    background-color: ${isDark ? theme.palette.background.default : '#FFFFFF'};

    color: ${isDark ? '#FFFFFF' : '#000000'};

    min-height: 0;

    height: calc(180px - 42px);

  }

  .ql-editor.ql-blank::before {

    color: #9FA2AA !important;

    font-style: normal !important;

  }

  .ql-editor {

    height: 100%;

    overflow-y: auto;

    word-break: break-word;

    padding: 12px 15px;

  }

  .ql-toolbar .ql-stroke {

    stroke: ${isDark ? '#FFFFFF' : '#000000'};

  }

  .ql-toolbar .ql-fill {

    fill: ${isDark ? '#FFFFFF' : '#000000'};

  }

  .ql-toolbar .ql-picker {

    color: ${isDark ? '#FFFFFF' : '#000000'};

  }

  .ql-toolbar .ql-picker-options {

    background-color: ${isDark ? theme.palette.background.paper : '#FFFFFF'};

    color: ${isDark ? '#FFFFFF' : '#000000'};

  }

  .ql-snow.ql-toolbar button:hover,

  .ql-snow .ql-toolbar button:hover,

  .ql-snow.ql-toolbar button:focus,

  .ql-snow .ql-toolbar button:focus,

  .ql-snow.ql-toolbar button.ql-active,

  .ql-snow .ql-toolbar button.ql-active,

  .ql-snow.ql-toolbar .ql-picker-label:hover,

  .ql-snow .ql-toolbar .ql-picker-label:hover,

  .ql-snow.ql-toolbar .ql-picker-label.ql-active,

  .ql-snow .ql-toolbar .ql-picker-label.ql-active,

  .ql-snow.ql-toolbar .ql-picker-item:hover,

  .ql-snow .ql-toolbar .ql-picker-item:hover,

  .ql-snow.ql-toolbar .ql-picker-item.ql-selected,

  .ql-snow .ql-toolbar .ql-picker-item.ql-selected {

    color: rgba(40, 141, 153, 0.9);

  }

  .ql-snow.ql-toolbar button:hover .ql-stroke,

  .ql-snow .ql-toolbar button:hover .ql-stroke,

  .ql-snow.ql-toolbar button:focus .ql-stroke,

  .ql-snow .ql-toolbar button:focus .ql-stroke,

  .ql-snow.ql-toolbar button.ql-active .ql-stroke,

  .ql-snow .ql-toolbar button.ql-active .ql-stroke {

    stroke: rgba(40, 141, 153, 0.9);

  }

  .ql-snow.ql-toolbar button:hover .ql-fill,

  .ql-snow .ql-toolbar button:hover .ql-fill,

  .ql-snow.ql-toolbar button:focus .ql-fill,

  .ql-snow .ql-toolbar button:focus .ql-fill,

  .ql-snow.ql-toolbar button.ql-active .ql-fill,

  .ql-snow .ql-toolbar button.ql-active .ql-fill {

    fill: rgba(40, 141, 153, 0.9);

  }

`}
      </style>
    </div>
  );
};

export default memo(Editor);
