import { ReactNode } from 'react';

// MATERIAL - UI
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Modal from '@mui/material/Modal';

// PROJECT IMPORTS
import { MainCard } from '@components/MainCard';
import SimpleBar from 'components/third-party/SimpleBar';
import CircularWithPath from 'components/@extended/progress/CircularWithPath';
import { Site } from 'types/site';

// TYPES

interface Props {
  open: boolean;
  modalToggler: (state: boolean) => void;
  initialValues?: Site | null;
  loading?: boolean;
  children: ReactNode;
}

const DialogModal = ({ open, modalToggler, loading, children }: Props) => {
  const closeModal = () => modalToggler(false);

  return (
    <>
      {open && (
        <Modal onClose={closeModal} open={open} sx={{ '& .MuiPaper-root:focus': { outline: 'none' } }}>
          <MainCard
            content={false}
            modal
            sx={{ width: 'calc(50% - 48px)', minWidth: 150, maxWidth: 400, height: 'auto', maxHeight: 'calc(70vh - 48px)' }}
          >
            <SimpleBar sx={{ maxHeight: 'calc(50vh - 48px)', '& .simplebar-content': { display: 'flex', flexDirection: 'column' } }}>
              {loading ? (
                <Box sx={{ p: 5 }}>
                  <Stack direction="row" justifyContent="center">
                    <CircularWithPath />
                  </Stack>
                </Box>
              ) : (
                children
              )}
            </SimpleBar>
          </MainCard>
        </Modal>
      )}
    </>
  );
};

export default DialogModal;
