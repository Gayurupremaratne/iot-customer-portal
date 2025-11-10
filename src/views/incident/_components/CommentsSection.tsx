import React, { useMemo } from 'react';
import Comments from '@components/comments/comments';
import { Box } from '@mui/system';
import { Attachment, Comment, CommentResponseType } from 'types/incident';
import { useCreateIncidentComment, useGetComments } from 'hooks/incident/incident';
import { useQueryClient } from '@tanstack/react-query';
import { QueryKeys } from 'types/query-keys';
import { enqueueSnackbar } from 'notistack';
import { CircularProgress } from '@mui/material';
import { useDeleteComment } from 'hooks/incident/useDeleteComment';

interface CommentsSectionProps {
  inId: string;
}

export const CommentsSection: React.FC<CommentsSectionProps> = ({ inId }) => {
  const queryClient = useQueryClient();
  const createCommentMutation = useCreateIncidentComment(inId);

  const deleteCommentMutation = useDeleteComment(inId, {
    onSuccess: () => {
      enqueueSnackbar('Comment deleted successfully', { variant: 'success' });
    },
    onError: (error) => {
      const errorMessage = error.message || 'Failed to delete comment';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });

  const {
    data: commentsResponse,
    isLoading: isLoadingComments,
    error: commentsError
  } = useGetComments(inId) as {
    data: CommentResponseType | undefined;
    isLoading: boolean;
    error: Error | null;
  };

  const transformedComments = useMemo(() => {
    if (!commentsResponse?.data?.results) {
      return [];
    }

    return commentsResponse.data.results.map((comment) => {
      const resources = comment.data.resources || [];
      const attachments: Attachment[] = resources.map((resource) => ({
        id: resource.id,
        resourceName: resource.resourceName,
        resourceType: resource.resourceType,
        resourceLink: resource.resourceLink
      }));

      return {
        id: comment.data.id,
        createdAt: comment.data.createdAt,
        updatedAt: comment.data.updatedAt,
        createdBy: comment.data.createdBy,
        updatedBy: comment.data.updatedBy,
        comment: comment.data.comment,
        attachments: attachments
      };
    });
  }, [commentsResponse]);

  const handleAddComment = async (content: string, attachments: string[] = []): Promise<Comment> => {
    try {
      if (!content.trim() && attachments.length === 0) {
        throw new Error('Please add either a comment or attachments');
      }

      const formattedAttachments = attachments.map((path) => {
        const fullPath = path.split('/');
        const fileName = fullPath[fullPath.length - 1];
        const originalFileName = fileName.substring(fileName.lastIndexOf('-') + 1);
        const fileExtension = originalFileName.split('.').pop()?.toLowerCase() || '';

        return {
          resourceName: originalFileName,
          resourceType: getResourceType(fileExtension),
          resourceLink: path
        };
      });

      const response = await createCommentMutation.mutateAsync({
        comment: content,
        attachments: formattedAttachments
      });

      if (!response?.data) {
        throw new Error('Invalid response from server');
      }

      const newComment: Comment = {
        id: response.data.id,
        createdAt: response.data.createdAt,
        updatedAt: response.data.updatedAt,
        createdBy: response.data.createdBy,
        updatedBy: response.data.updatedBy,
        comment: content,
        attachments: formattedAttachments
      };

      await queryClient.invalidateQueries({ queryKey: [QueryKeys.COMMENTS, inId] });
      enqueueSnackbar('Comment added successfully', { variant: 'success' });
      return newComment;
    } catch (error) {
      console.error('Error adding comment:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to add comment';
      enqueueSnackbar(errorMessage, { variant: 'error' });
      throw error;
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      const commentToDelete = transformedComments.find((comment) => comment.id === commentId);
      if (!commentToDelete) {
        throw new Error('Comment not found');
      }

      await deleteCommentMutation.mutateAsync(commentToDelete);
    } catch (error) {
      console.error('Error handling comment deletion:', error);
    }
  };

  const getResourceType = (extension: string): string => {
    switch (extension.toLowerCase()) {
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg';
      case 'png':
        return 'image/png';
      case 'gif':
        return 'image/gif';
      case 'pdf':
        return 'application/pdf';
      case 'doc':
      case 'docx':
        return 'application/msword';
      default:
        return 'application/octet-stream';
    }
  };

  if (isLoadingComments) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (commentsError) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px" color="error.main">
        Error loading comments. Please try again.
      </Box>
    );
  }

  return (
    <Box
      sx={{
        borderTop: '1px solid',
        borderColor: 'divider',
        mt: 2
      }}
    >
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          py: { xs: 2, sm: 3 },
          maxHeight: '700px',
          overflow: 'auto',
          '&::-webkit-scrollbar': {
            display: 'none'
          },
          scrollbarWidth: 'none',
          '-ms-overflow-style': 'none'
        }}
      >
        <Comments
          inId={inId}
          comments={transformedComments}
          onAddComment={handleAddComment}
          onDeleteComment={handleDeleteComment}
          isLoading={createCommentMutation.isPending}
        />
      </Box>
    </Box>
  );
};

export default CommentsSection;
