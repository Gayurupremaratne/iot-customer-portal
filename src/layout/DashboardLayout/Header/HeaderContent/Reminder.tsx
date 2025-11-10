import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

// MATERIAL - UI
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

// PROJECT IMPORTS
import IconButton from 'components/@extended/IconButton';
import Transitions from 'components/@extended/Transitions';

import { toast } from 'react-toastify';

// ASSETS
import { Calendar1 } from 'iconsax-react';
// TYPES
import { MainCard } from '@components/MainCard';
import { Circle } from '@mui/icons-material';
import { ThemeMode } from 'types/config';
import { useAuthStore } from 'store/auth';
import { NOTIFICATION_TYPES, SRNotification } from 'types/service-request';
import {
  signInAndSubscribeToLastNotification,
  signInAndSubscribeToNotificationCount,
  signInAndSubscribeToNotifications
} from 'utils/firebase/firebase-config';
import { Stack } from '@mui/material';
import { useFirebaseStore } from 'store/firebase';

const ReminderPage = () => {
  const theme = useTheme();
  const router = useRouter();
  const matchesXs = useMediaQuery(theme.breakpoints.down('md'));
  const anchorRef = useRef<any>(null);
  const [notificationCount, setNotificationCount] = useState<number>(0);
  const [open, setOpen] = useState(false);
  const { user } = useAuthStore.getState();
  const [notifications, setNotifications] = useState<SRNotification[]>();
  const [toastNotification, setToastNotification] = useState<SRNotification | null>(null);

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event: MouseEvent | TouchEvent) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }
    setOpen(false);
  };

  const { firebaseToken } = useFirebaseStore.getState();

  useEffect(() => {
    loadNotifications();
    loadNotificationCount();
    loadLastNotification();
  }, [firebaseToken]);

  const loadNotifications = async () => {
    try {
      if (firebaseToken) {
        await signInAndSubscribeToNotifications(firebaseToken, user?.id as string, (updatedMessages: SRNotification[]) => {
          const sortedNotifications = updatedMessages.sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;

            return dateB - dateA;
          });
          setNotifications(sortedNotifications);
        });
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const loadLastNotification = async () => {
    try {
      if (firebaseToken) {
        await signInAndSubscribeToLastNotification(firebaseToken, user?.id as string, (updatedMessage: SRNotification | null) => {
          if (updatedMessage && (!toastNotification || updatedMessage.id !== toastNotification.id)) {
            if (updatedMessage.title && updatedMessage.description) {
              showToast(updatedMessage.title, updatedMessage.description);
              setToastNotification(updatedMessage);
            }
          }
        });
      }
    } catch (error) {
      console.error('Error loading notification:', error);
    }
  };

  const showToast = (title: string, message: string) => {
    toast(
      <div>
        <strong>{title}</strong>
        <p>{message}</p>
      </div>,
      {
        position: 'top-right',
        autoClose: 5000,
        hideProgressBar: true,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        style: {
          backgroundColor: '#1a513b',
          color: '#e9f7f2',
          border: '1px solid #d4efdf',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }
      }
    );
  };

  const loadNotificationCount = async () => {
    try {
      if (firebaseToken) {
        await signInAndSubscribeToNotificationCount(firebaseToken, user?.id as string, (updatedMessage) => {
          setNotificationCount(updatedMessage.totalUnreadCount);
        });
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleNotificationClick = async (notification: SRNotification) => {
    try {
      handleToggle();
      if (notification.type == NOTIFICATION_TYPES.CHAT) {
        router.push(`/${notification.hostName}/service-request/${notification.serviceRequestId}?tab=chat`);
      } else {
        router.push(`/${notification.hostName}/service-request/${notification.serviceRequestId}`);
      }
    } catch (error) {
      console.error('Error update read state:', error);
    }
  };

  const iconBackColorOpen = theme.palette.mode === ThemeMode.DARK ? 'secondary.200' : 'secondary.200';
  const iconBackColor = theme.palette.mode === ThemeMode.DARK ? 'background.default' : 'secondary.100';

  return (
    <Box sx={{ flexShrink: 0, ml: 0.5 }}>
      <IconButton
        color="secondary"
        variant="light"
        aria-label="open profile"
        ref={anchorRef}
        aria-controls={open ? 'profile-grow' : undefined}
        aria-haspopup="true"
        onClick={handleToggle}
        size="large"
        sx={{ color: 'secondary.main', bgcolor: open ? iconBackColorOpen : iconBackColor, p: 1 }}
      >
        <Badge badgeContent={notificationCount} color="success" sx={{ '& .MuiBadge-badge': { top: 2, right: 4 } }}>
          <Calendar1 variant="Outline" />
        </Badge>
      </IconButton>
      <Popper
        placement={matchesXs ? 'bottom' : 'bottom-end'}
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        popperOptions={{
          modifiers: [
            {
              name: 'offset',
              options: {
                offset: [matchesXs ? -5 : 0, 9]
              }
            }
          ]
        }}
      >
        {({ TransitionProps }) => (
          <Transitions type="grow" position={matchesXs ? 'top' : 'top-right'} sx={{ overflow: 'hidden' }} in={open} {...TransitionProps}>
            <Paper
              sx={{
                boxShadow: theme.customShadows.z1,
                borderRadius: 1.5,
                width: '100%',
                minWidth: 350,
                maxWidth: 420,
                color: 'primary.light',
                maxHeight: '70vh',
                overflowY: 'auto',
                [theme.breakpoints.down('md')]: {
                  maxWidth: 285
                }
              }}
            >
              <ClickAwayListener onClickAway={handleClose}>
                <MainCard border={false} elevation={0}>
                  {notifications &&
                    notifications?.map((notification: any, index) => (
                      <Box
                        key={index}
                        sx={{
                          p: 1.5,
                          my: 1.5,
                          border: `1px solid ${theme.palette.divider}`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 1,
                          '&:hover': {
                            borderColor: theme.palette.primary.light
                          },
                          borderRadius: '6px'
                        }}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'baseline',
                            gap: 5
                          }}
                        >
                          {!notification.isRead && (
                            <Circle
                              sx={{
                                color: 'primary.main'
                              }}
                              fontSize="inherit"
                            />
                          )}
                          <Typography variant="h5">{notification.title ?? notification.srTitle}</Typography>
                        </div>
                        <Typography color="text.secondary" variant="body1">
                          {notification?.description}
                        </Typography>
                      </Box>
                    ))}
                  {!notifications ||
                    (Array.isArray(notifications) && notifications.length === 0 && (
                      <Stack alignItems="center" direction="row" justifyContent="center" sx={{ mt: 2 }}>
                        <Typography color="text.secondary" variant="body2">
                          You have no new service-request notifications.
                        </Typography>
                      </Stack>
                    ))}
                </MainCard>
              </ClickAwayListener>
            </Paper>
          </Transitions>
        )}
      </Popper>
    </Box>
  );
};

export default ReminderPage;
