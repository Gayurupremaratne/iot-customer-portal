import React, { useCallback, useState, useEffect, Dispatch, SetStateAction } from 'react';
import { styled } from '@mui/material/styles';
import { useDropzone } from 'react-dropzone';
import {
  Box,
  Button,
  Typography,
  IconButton,
  List,
  ListItem,
  useTheme,
  useMediaQuery,
  alpha,
  Stack,
  CircularProgress
} from '@mui/material';
import { CloudUpload, Delete, PictureAsPdf, Description, Image, InsertDriveFile } from '@mui/icons-material';
import TableView from '@mui/icons-material/TableView';
import { UploadedFile } from 'types/service-request';

interface CustomFile extends File {
  preview: string;
}

export interface FileMetadata {
  name: string;
  size: number;
  type: string;
  file: File;
}

interface StyledUploadButtonProps {
  onFileChange?: (files: CustomFile[]) => void;
  onFileMetadataChange?: (metadata: FileMetadata[]) => void;
  uploadingFiles?: Record<string, boolean>;
  setUploadedFiles?: Dispatch<SetStateAction<UploadedFile[]>>;
}

const DropzoneWrapper = styled('div')(({ theme }) => ({
  outline: 'none',
  padding: theme.spacing(3),
  borderRadius: '8px',
  backgroundColor: theme.palette.mode === 'dark' ? '#2E374B' : '#F8FAFC',
  border: `1px dashed ${theme.palette.mode === 'dark' ? '#60A5FA' : '#CFD1D4'}`,
  '&:hover': {
    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(30, 64, 175, 0.3)' : 'rgba(40, 141, 153, 0.08)',
    cursor: 'pointer'
  }
}));

const StyledUploadButton: React.FC<StyledUploadButtonProps> = ({
  onFileChange,
  onFileMetadataChange,
  uploadingFiles = {},
  setUploadedFiles
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [files, setFiles] = useState<CustomFile[]>([]);

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) {
      return <PictureAsPdf color="error" titleAccess="PDF file" />;
    }
    if (fileType.includes('image')) {
      return <Image color="primary" aria-label="Image file" />;
    }
    if (
      fileType.includes('word') ||
      fileType.includes('document') ||
      fileType.includes('vnd.openxmlformats-officedocument.wordprocessingml.document')
    ) {
      return <Description color="info" />;
    }
    if (
      fileType.includes('excel') ||
      fileType.includes('spreadsheet') ||
      fileType.includes('vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    ) {
      return <TableView color="success" titleAccess="Excel file" />;
    }
    return <InsertDriveFile color="action" />;
  };

  const getFileStatus = (file: CustomFile) => {
    if (uploadingFiles[file.name]) {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <CircularProgress size={20} sx={{ mr: 1 }} />
          <Typography variant="caption" color="primary">
            Uploading...
          </Typography>
        </Box>
      );
    }
    return (
      <Typography variant="caption" color="textSecondary">
        {(file.size / 1024 / 1024).toFixed(2)} MB
      </Typography>
    );
  };

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const newFiles = acceptedFiles.map(
        (file) =>
          Object.assign(file, {
            preview: URL.createObjectURL(file)
          }) as CustomFile
      );

      setFiles((prevFiles) => {
        const updatedFiles = [...prevFiles, ...newFiles];

        const metadata = newFiles.map((file) => ({
          name: file.name,
          size: file.size,
          type: file.type,
          file: file
        }));

        onFileChange?.(updatedFiles);
        onFileMetadataChange?.(metadata);

        return updatedFiles;
      });
    },
    [onFileChange, onFileMetadataChange]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject, fileRejections } = useDropzone({
    onDrop,
    accept: {
      'image/*': [],
      'application/pdf': [],
      'application/msword': [],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [],
      // Excel file types
      'application/vnd.ms-excel': [], // .xls
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [], // .xlsx
      'application/vnd.oasis.opendocument.spreadsheet': [], // .ods
      'text/csv': [], // .csv
      'audio/mpeg': [],
      'video/mp4': [],
      'video/quicktime': [],
      'text/plain': []
    },
    maxSize: 26214400 // 25MB
  });

  const onRemove = useCallback(
    (fileToRemove: CustomFile) => {
      setFiles((prevFiles) => {
        const updatedFiles = prevFiles.filter((file) => file !== fileToRemove);

        const metadata = updatedFiles.map((file) => ({
          name: file.name,
          size: file.size,
          type: file.type,
          file: file
        }));

        onFileChange?.(updatedFiles);
        onFileMetadataChange?.(metadata);

        if (setUploadedFiles) {
          setUploadedFiles((prevFiles) => {
            const updatedFiles = prevFiles.filter((file) => file.resourceName !== fileToRemove.name);
            return updatedFiles;
          });
        }

        return updatedFiles;
      });
    },
    [onFileChange, onFileMetadataChange]
  );

  const onRemoveAll = useCallback(() => {
    setFiles([]);
    onFileChange?.([]);
    onFileMetadataChange?.([]);
    if (setUploadedFiles) {
      setUploadedFiles([]);
    }
  }, [onFileChange, onFileMetadataChange]);

  useEffect(() => {
    return () => {
      files.forEach((file) => {
        if (file.preview) {
          URL.revokeObjectURL(file.preview);
        }
      });
    };
  }, [files]);

  return (
    <Box sx={{ width: '100%' }}>
      <DropzoneWrapper {...getRootProps()} sx={{ mb: 2 }}>
        <input {...getInputProps()} />
        <Stack spacing={2} alignItems="center">
          <CloudUpload
            sx={{
              fontSize: { xs: '24px', sm: '32px' },
              color: theme.palette.mode === 'dark' ? '#60A5FA' : '#CFD1D4'
            }}
          />
          <Typography
            variant="body1"
            sx={{
              color: theme.palette.mode === 'dark' ? '#E2E8F0' : '#334155',
              fontWeight: 500,
              textAlign: 'center'
            }}
          >
            {isDragActive ? 'Drop files here' : isMobile ? 'Upload File' : 'Drop or Select file'}
            {isDragReject && 'Reject'}
          </Typography>
          {!isMobile && (
            <Typography
              variant="body2"
              sx={{
                color: theme.palette.mode === 'dark' ? '#94A3B8' : '#64748B',
                textAlign: 'center'
              }}
            >
              Drop files here or click to browse through your machine
            </Typography>
          )}
        </Stack>
      </DropzoneWrapper>

      {/* Rejection Messages */}
      {fileRejections.length > 0 && (
        <Box
          sx={{
            p: 2,
            mb: 2,
            borderRadius: 1,
            bgcolor: (theme) => alpha(theme.palette.error.main, 0.08),
            border: '1px solid',
            borderColor: 'error.light'
          }}
        >
          {fileRejections.map(({ file, errors }) => (
            <Box key={file.name} sx={{ '& + &': { mt: 1 } }}>
              <Typography variant="subtitle2" noWrap>
                {file.name} - {(file.size / 1024 / 1024).toFixed(2)}MB
              </Typography>
              {errors.map((error) => (
                <Typography key={error.code} variant="caption" color="error">
                  {error.message}
                </Typography>
              ))}
            </Box>
          ))}
        </Box>
      )}

      {/* File Preview */}
      {files.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <List disablePadding>
            {files.map((file) => (
              <ListItem
                key={file.name}
                sx={{
                  py: 1.5,
                  px: 2,
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'divider',
                  '& + &': { mt: 1 },
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: 'action.hover'
                  }
                }}
              >
                <Box sx={{ px: 2 }}>{getFileIcon(file.type)}</Box>
                <Stack direction="column" sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2" noWrap title={file.name}>
                    {file.name}
                  </Typography>
                  {getFileStatus(file)} {/* Pass the entire file object */}
                </Stack>
                <IconButton
                  size="small"
                  onClick={() => onRemove(file)}
                  edge="end"
                  disabled={uploadingFiles[file.name]}
                  sx={{
                    color: 'error.main',
                    '&:hover': {
                      bgcolor: 'error.lighter'
                    }
                  }}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </ListItem>
            ))}
          </List>

          {/* Actions */}
          <Stack direction="row" justifyContent="flex-end" spacing={2} sx={{ mt: 2 }}>
            {files.length > 1 && (
              <Button color="inherit" size="small" onClick={onRemoveAll}>
                Remove all
              </Button>
            )}
          </Stack>
        </Box>
      )}
    </Box>
  );
};

export default StyledUploadButton;
