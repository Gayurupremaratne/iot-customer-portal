import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QueryKeys } from 'types/query-keys';
import { Comment } from 'types/incident';
import axiosServices from 'utils/axios';
import API from 'api/incident/constants';

interface UseDeleteCommentOptions {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

const deleteResource = async (incidentId: string, resourceId: string) => {
  return await axiosServices(API.RESOURCES.DELETE.path(incidentId, resourceId), {
    method: API.RESOURCES.DELETE.method
  });
};

const deleteComment = async (incidentId: string, commentId: string) => {
  return await axiosServices(API.COMMENTS.DELETE.path(incidentId, commentId), {
    method: API.COMMENTS.DELETE.method
  });
};

export const useDeleteComment = (incidentId: string, options?: UseDeleteCommentOptions) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (comment: Comment) => {
      try {
        if (comment.attachments && comment.attachments.length > 0) {
          const resourceDeletionPromises = comment.attachments.map((attachment) => {
            if (attachment.id) {
              return deleteResource(incidentId, attachment.id).catch((error) => {
                console.error(`Failed to delete resource ${attachment.id}:`, error);
                return null;
              });
            }
            return Promise.resolve(null);
          });

          await Promise.all(resourceDeletionPromises);
        }
        await deleteComment(incidentId, comment.id);
      } catch (error) {
        console.error('Error deleting comment:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.COMMENTS, incidentId] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT, incidentId] });

      options?.onSuccess?.();
    },
    onError: (error: Error) => {
      console.error('Error in delete comment mutation:', error);
      options?.onError?.(error);
    }
  });
};
