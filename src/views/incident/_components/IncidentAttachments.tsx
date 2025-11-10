import { Box, Typography, Grid, Paper, IconButton, Stack } from '@mui/material';
import { Download, PictureAsPdf, Description, Image, TableChart, InsertDriveFile, Delete } from '@mui/icons-material';
import { Attachment } from 'types/incident';

interface IncidentAttachmentsProps {
  attachments: Attachment[];
  onDownload: (attachment: Attachment) => void;
  downloadingFile?: string | null;
  onDelete?: (attachment: Attachment) => void;
  showDelete?: boolean;
}

export const ACCEPTED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/x-excel',
  'application/x-msexcel',
  'text/csv',
  'image/jpg',
  'image/jpeg',
  'image/png',
  'image/gif'
];

const EXCEL_MIME_TYPES = [
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/x-excel',
  'application/x-msexcel',
  'text/csv'
];

const EXCEL_EXTENSIONS = ['xls', 'xlsx', 'csv', 'xlsm', 'xlsb', 'xlt', 'xltx', 'xltm'];

const getFileExtension = (filename: string): string => {
  const parts = filename.split('.');
  return parts.length > 1 ? parts.pop()?.toLowerCase() || '' : '';
};

export const IncidentAttachments = ({ attachments, onDownload, downloadingFile, onDelete, showDelete }: IncidentAttachmentsProps) => {
  const getFileIcon = (attachment: Attachment) => {
    const fileType = attachment.resourceType || '';
    const extension = getFileExtension(attachment.resourceName);

    // Check both MIME type and file extension
    if (fileType.includes('pdf') || extension === 'pdf') {
      return <PictureAsPdf color="error" aria-label="PDF file" />;
    }
    if (fileType.includes('image') || ['jpg', 'jpeg', 'png', 'gif'].includes(extension)) {
      return <Image color="primary" aria-label="Image file" />;
    }
    if (fileType.includes('word') || fileType.includes('document') || ['doc', 'docx'].includes(extension)) {
      return <Description color="info" aria-label="Word document" />;
    }
    // Enhanced Excel detection
    if (
      EXCEL_MIME_TYPES.some((type) => fileType.includes(type)) ||
      EXCEL_EXTENSIONS.includes(extension) ||
      fileType.includes('spreadsheet')
    ) {
      return <TableChart color="success" aria-label="Excel spreadsheet" />;
    }
    return <InsertDriveFile color="action" aria-label="Unknown file type" />;
  };

  const getFileTypeLabel = (attachment: Attachment): string => {
    const extension = getFileExtension(attachment.resourceName).toUpperCase();
    if (!extension) {
      // If no extension, try to provide a meaningful label based on MIME type
      if (EXCEL_MIME_TYPES.some((type) => attachment.resourceType?.includes(type))) {
        return 'EXCEL';
      }
      return 'Unknown';
    }
    return extension;
  };

  return (
    <Box>
      <Typography variant="subtitle1" color="textSecondary" gutterBottom>
        Attachments ({attachments.length})
      </Typography>
      <Grid container spacing={2}>
        {attachments.map((attachment) => (
          <Grid item xs={12} sm={4} key={attachment.id}>
            <Paper
              elevation={0}
              sx={{
                p: 2,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                transition: 'all 0.3s ease',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'action.hover'
                }
              }}
            >
              <Stack direction="row" alignItems="center" spacing={2} sx={{ width: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>{getFileIcon(attachment)}</Box>

                <Stack direction="column" sx={{ flexGrow: 2, minWidth: 0 }}>
                  <Typography
                    variant="subtitle2"
                    noWrap
                    title={attachment.resourceName}
                    sx={{
                      cursor: 'pointer',
                      '&:hover': { color: 'primary.main' }
                    }}
                  >
                    {attachment.resourceName}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {getFileTypeLabel(attachment)}
                  </Typography>
                </Stack>

                <IconButton
                  size="small"
                  onClick={() => onDownload(attachment)}
                  disabled={downloadingFile === attachment.id}
                  sx={{
                    color: 'primary.main',
                    '&:hover': {
                      color: 'primary.dark',
                      bgcolor: 'primary.lighter'
                    }
                  }}
                  aria-label="Download file"
                >
                  <Download fontSize="small" />
                </IconButton>
                {showDelete && (
                  <IconButton
                    size="small"
                    onClick={() => onDelete && onDelete(attachment)}
                    edge="end"
                    disabled={false}
                    sx={{
                      color: 'error.main',
                      '&:hover': {
                        bgcolor: 'error.lighter'
                      }
                    }}
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                )}
              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
