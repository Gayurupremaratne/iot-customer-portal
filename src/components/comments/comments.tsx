import React, { useState, useCallback, useEffect } from 'react';
import { Stack, Box, Typography, IconButton, Tooltip, CircularProgress, Dialog, DialogContent, Chip } from '@mui/material';
import dynamic from 'next/dynamic';
import DOMPurify from 'dompurify';
import { Button } from '@mui/material';
import { useAuthStore } from 'store/auth';
import { Attachment, Comment } from 'types/incident';
import { useTheme } from '@mui/material/styles';
import { useGetPresignedUrl } from 'hooks/service-request/service-request';
import { uploadFiletoS3 } from 'api/service-request/service-request';
import { enqueueSnackbar } from 'notistack';

import { ChatBubbleOutline, Delete, Download, PictureAsPdf, Image, Description, InsertDriveFile } from '@mui/icons-material';
import { formatDateTime } from 'utils/formatter';

const Editor = dynamic(() => import('@components/third-party/Editor'), {
  ssr: false
});

interface CommentItemProps {
  comment: Comment;
  onDelete?: (commentId: string) => Promise<void>;
}

const getFileIcon = (attachment: Attachment) => {
  const extension = attachment.resourceType?.split('/')[1] || attachment.resourceName?.split('.').pop()?.toLowerCase();

  switch (extension) {
    case 'pdf':
      return <PictureAsPdf fontSize="small" />;
    case 'jpeg':
    case 'jpg':
    case 'png':
    case 'gif':
      return <Image fontSize="small" />;
    case 'doc':
    case 'docx':
      return <Description fontSize="small" />;
    default:
      return <InsertDriveFile fontSize="small" />;
  }
};

const isContentEmpty = (content: string): boolean => {
  const textContent = content.replace(/<[^>]*>/g, '').trim();
  return !textContent;
};

const CommentItem: React.FC<CommentItemProps> = ({ comment, onDelete }) => {
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const sanitizedContent = DOMPurify.sanitize(comment.comment);
  const { user } = useAuthStore();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const canDelete = user?.id === comment.createdBy.id;

  const handleDeleteClick = () => {
    setOpenDeleteDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDeleteDialog(false);
  };

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      if (onDelete) {
        await onDelete(comment.id);
      }
      handleCloseDialog();
    } catch (error) {
      console.error('Error deleting comment:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownload = (attachment: Attachment) => {
    const fullUrl = `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${attachment.resourceLink}`;
    const link = document.createElement('a');
    link.href = fullUrl;
    link.download = attachment.resourceLink;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <Box
        sx={{
          mb: 2,
          p: 2,
          bgcolor: isDark ? '#131920' : '#FFFFFF',
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Stack direction="row" spacing={2} alignItems="flex-start">
          <Box sx={{ flexGrow: 1 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Stack direction="column" spacing={0.5}>
                <Typography variant="subtitle2">{comment.createdBy.fullName}</Typography>
              </Stack>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="caption" color="text.secondary">
                  {formatDateTime(comment.createdAt, 'datetime')}
                </Typography>
                {canDelete && (
                  <Tooltip title="Delete comment">
                    <IconButton
                      size="small"
                      onClick={handleDeleteClick}
                      disabled={isDeleting}
                      sx={{
                        color: 'text.secondary',
                        '&:hover': { color: 'error.main' }
                      }}
                    >
                      {isDeleting ? <CircularProgress size={16} color="inherit" /> : <Delete fontSize="small" />}
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            </Stack>

            {comment.comment && comment.comment.length > 0 && (
              <div className="comment-content" dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
            )}

            {comment.attachments && comment.attachments.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                  {comment.attachments.map((attachment) => (
                    <Chip
                      key={attachment.id || attachment.resourceLink}
                      icon={getFileIcon(attachment)}
                      label={
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Typography variant="caption" sx={{ maxWidth: 150 }} noWrap>
                            {attachment.resourceName}
                          </Typography>
                          <IconButton size="small" onClick={() => handleDownload(attachment)} sx={{ ml: 1, p: 0.5 }}>
                            <Download fontSize="small" />
                          </IconButton>
                        </Stack>
                      }
                      variant="outlined"
                      sx={{
                        height: 'auto',
                        '& .MuiChip-label': {
                          display: 'flex',
                          whiteSpace: 'normal',
                          py: 0.5
                        }
                      }}
                    />
                  ))}
                </Stack>
              </Box>
            )}
          </Box>
        </Stack>
      </Box>

      <Dialog open={openDeleteDialog} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
        <DialogContent sx={{ mt: 2, my: 1 }}>
          <Stack alignItems="left" spacing={3.5}>
            <Stack spacing={2}>
              <Typography variant="h4">Delete Comment?</Typography>
              <Typography color="text.secondary" variant="subtitle1">
                Are you sure you want to delete your comment?
              </Typography>
            </Stack>
            <Stack direction="row" spacing={2}>
              <Button color="inherit" fullWidth onClick={handleCloseDialog} variant="outlined" disabled={isDeleting}>
                Cancel
              </Button>
              <Button
                color="error"
                fullWidth
                onClick={handleConfirmDelete}
                variant="contained"
                disabled={isDeleting}
                startIcon={isDeleting ? <CircularProgress size={20} /> : null}
              >
                Delete
              </Button>
            </Stack>
          </Stack>
        </DialogContent>
      </Dialog>
    </>
  );
};
interface CommentsProps {
  inId: string;
  comments?: Comment[];
  onAddComment?: (content: string, attachments: string[]) => Promise<Comment>;
  onDeleteComment?: (commentId: string) => Promise<void>;
  isLoading?: boolean;
  currentUserId?: string;
}

const Comments: React.FC<CommentsProps> = ({ comments = [], onAddComment, isLoading, onDeleteComment }) => {
  const [newComment, setNewComment] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentAttachments, setCurrentAttachments] = useState<string[]>([]);
  const [commentAdded, setCommentAdded] = useState(false);
  const getPresignedUrlMutation = useGetPresignedUrl();

  const handleUploadFiles = useCallback(
    async (files: File[]) => {
      const uploadedUrls: string[] = [];
      const uploadErrors: string[] = [];

      for (const file of files) {
        try {
          const payload = {
            fileName: file.name,
            contentType: file.type,
            module: 'incident',
            fileSize: file.size
          };

          const { data } = await getPresignedUrlMutation.mutateAsync(payload);

          if (!data || !data.s3Url) {
            throw new Error('Failed to get presigned URL');
          }

          const uploadResponse = await uploadFiletoS3(file, data.s3Url);

          if (uploadResponse.status === 200) {
            uploadedUrls.push(`${data.filePath}/${data.uniqueFileName}`);
          } else {
            uploadErrors.push(`Failed to upload ${file.name}`);
          }
        } catch (error: any) {
          uploadErrors.push(`Failed to upload ${file.name}: ${error.message}`);
        }
      }

      if (uploadErrors.length > 0) {
        enqueueSnackbar(uploadErrors.join('\n'), { variant: 'error' });
      }

      return uploadedUrls;
    },
    [getPresignedUrlMutation]
  );

  const handleEditorChange = useCallback(
    (content: string) => {
      setNewComment(content);
      if (error) {
        setError('');
      }
    },
    [error]
  );

  const isCommentValid = useCallback(() => {
    const sanitizedContent = DOMPurify.sanitize(newComment);
    const hasValidComment = !isContentEmpty(sanitizedContent);
    const hasAttachments = currentAttachments.length > 0;

    return hasValidComment || hasAttachments;
  }, [newComment, currentAttachments]);

  const handleSubmit = async () => {
    const sanitizedContent = DOMPurify.sanitize(newComment);
    const hasValidComment = !isContentEmpty(sanitizedContent);
    const hasAttachments = currentAttachments.length > 0;

    if (!hasValidComment && !hasAttachments) {
      setError('Please add either a comment or attachments');
      return;
    }

    try {
      setIsSubmitting(true);
      if (onAddComment) {
        await onAddComment(newComment, currentAttachments);
        setCommentAdded(true);
        setNewComment('');
        setCurrentAttachments([]);
        setError('');
      }
    } catch (err) {
      console.error('Error submitting comment:', err);
      setError('Failed to add comment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (commentAdded) {
      setCommentAdded(false);
    }
  }, [commentAdded]);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          flexGrow: 1,
          overflowY: 'auto',
          mb: 2,
          px: 2
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 400, fontSize: { xs: '14px', sm: '16px' } }}>
          Comments
        </Typography>

        {comments.length > 0 ? (
          comments.map((comment) => <CommentItem key={comment.id} comment={comment} onDelete={onDeleteComment} />)
        ) : (
          <Box
            sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.7 }}
          >
            <ChatBubbleOutline sx={{ fontSize: 48 }} />
            <Typography variant="body2" sx={{ mt: 1 }}>
              No comments yet
            </Typography>
          </Box>
        )}

        <Box sx={{ bgcolor: 'background.paper' }}>
          <Stack spacing={2}>
            <Editor
              value={newComment}
              onChange={handleEditorChange}
              placeholder="Add a comment..."
              onFileUpload={handleUploadFiles}
              onAttachmentsChange={setCurrentAttachments}
              submitted={commentAdded}
              isSubmitting={isSubmitting}
            />
            {error && (
              <Typography color="error" variant="caption">
                {error}
              </Typography>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'flex-start', pb: { xs: 2, sm: 1.5 } }}>
              <Button
                onClick={handleSubmit}
                variant="contained"
                color="primary"
                disabled={isLoading || isSubmitting || !isCommentValid()}
                sx={{ textTransform: 'none', px: 2, py: 1 }}
              >
                {isSubmitting ? 'Commenting...' : 'Add Comment'}
              </Button>
            </Box>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
};

export default Comments;
