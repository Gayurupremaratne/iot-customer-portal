import { useMutation } from '@tanstack/react-query';
import { getSignedUrl } from 'api/content-upload/content-upload';
import { enqueueSnackbar } from 'notistack';
import { MediaContent } from 'types/media-content.type';

export const useGetSignedUrl = () => {
  return useMutation({
    mutationFn: async (payload: MediaContent) => {
      return getSignedUrl(payload);
    },
    onError: () => {
      enqueueSnackbar('Something went wrong, please try again', { variant: 'error' });
    }
  });
};
