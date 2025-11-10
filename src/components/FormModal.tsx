import { ReactNode, MouseEvent } from 'react';

// MATERIAL - UI
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Modal from '@mui/material/Modal';

// PROJECT IMPORTS
import { MainCard } from '@components/MainCard';
import SimpleBar from 'components/third-party/SimpleBar';
import CircularWithPath from 'components/@extended/progress/CircularWithPath';
import { Site } from 'types/site';
import { Close } from '@mui/icons-material';
import IconButton from 'components/@extended/IconButton';

interface Props {
  open: boolean;
  modalToggler: (state: boolean) => void;
  initialValues?: Site | null;
  loading?: boolean;
  children: ReactNode;
  closeOnBackDropClick: boolean;
  width?: string | number;
}

const FormModal = ({ open, modalToggler, loading, children, closeOnBackDropClick, width }: Props) => {
  const handleModalClick = (e: MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
  };

  const handleClose = (e: any, reason: string) => {
    if (reason === 'backdropClick' && !closeOnBackDropClick) {
      return;
    }
    modalToggler(false);
  };

  return (
    <>
      {open && (
        <Modal
          onClose={handleClose}
          open={open}
          sx={{ '& .MuiPaper-root:focus': { outline: 'none' } }}
          slotProps={{
            backdrop: {
              onClick: handleModalClick
            }
          }}
        >
          <Box onClick={handleModalClick}>
            <MainCard
              content={false}
              modal
              sx={{
                width: width || 'calc(100% - 48px)',
                minWidth: 340,
                maxWidth: width || 880,
                height: 'auto',
                maxHeight: 'calc(100vh - 48px)'
              }}
            >
              <SimpleBar sx={{ maxHeight: 'calc(100vh - 48px)', '& .simplebar-content': { display: 'flex', flexDirection: 'column' } }}>
                {loading ? (
                  <Box sx={{ p: 5 }}>
                    <Stack direction="row" justifyContent="center">
                      <CircularWithPath />
                    </Stack>
                  </Box>
                ) : (
                  <div onClick={handleModalClick}>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <IconButton color="secondary" onClick={(e) => handleClose(e, 'iconClick')}>
                        <Close />
                      </IconButton>
                    </Box>
                    {children}
                  </div>
                )}
              </SimpleBar>
            </MainCard>
          </Box>
        </Modal>
      )}
    </>
  );
};

export default FormModal;
