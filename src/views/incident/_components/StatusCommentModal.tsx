import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogTitle, Button, Box } from '@mui/material';
import { StatusType } from '../constants/status';
import dynamic from 'next/dynamic';

const Editor = dynamic(() => import('@components/third-party/Editor'), {
  ssr: false
});

const STATUS_PREFIXES: Record<StatusType, string> = {
  CREATED: '',
  CUSTOMER_VALIDATION_IN_PROGRESS: '',
  CUSTOMER_VALIDATION_COMPLETE: 'VALIDATION COMPLETE NOTES:\n',
  CUSTOMER_PROTECTION_ACTION_IN_PROGRESS: '',
  CUSTOMER_PROTECTION_ACTION_COMPLETE: 'PROTECTION COMPLETE NOTES:\n',
  RESOLUTION_IN_PROGRESS: '',
  RESOLUTION_COMPLETE: '',
  REJECT: 'REJECTION REASON:\n',
  END: ''
};

interface StatusCommentModalProps {
  open: boolean;
  onClose: () => void;
  status: StatusType;
  onAddComment: (comment: string) => Promise<void>;
  isLoading: boolean;
}

const StatusCommentModal = ({ open, onClose, status, onAddComment, isLoading }: StatusCommentModalProps) => {
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (open) {
      setComment(STATUS_PREFIXES[status] || '');
    }
  }, [open, status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim() === STATUS_PREFIXES[status]) {
      return;
    }

    try {
      await onAddComment(comment);
      onClose();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Add Status Change Note</DialogTitle>
      <DialogContent>
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 4, mt: 2 }}>
          <Editor
            value={comment}
            onChange={setComment}
            placeholder="Add your note..."
            submitted={false}
            isSubmitting={isLoading}
            showAttachment={false}
          />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={isLoading || comment.trim() === STATUS_PREFIXES[status]}>
              Submit
            </Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default StatusCommentModal;
