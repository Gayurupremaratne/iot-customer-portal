import { Typography, useTheme } from '@mui/material';

const StatusTag = ({ status }: { status: string }) => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const getStatusBackgroundColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return mode === 'dark' ? '#064e3b' : '#a7f3d0';
      case 'WARNING':
        return mode === 'dark' ? '#78350f' : '#fde68a';
      case 'INACTIVE':
        return mode === 'dark' ? '#dc2626' : '#f87171';
      default:
        return 'grey';
    }
  };

  const getStatusTextColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return mode === 'dark' ? '#a7f3d0' : '#064e3b';
      case 'WARNING':
        return mode === 'dark' ? '#fde68a' : '#78350f';
      case 'INACTIVE':
        return mode === 'dark' ? '#ffc5c5' : '9c0606';
      default:
        return 'grey';
    }
  };

  return (
    <div
      style={{
        borderRadius: '15px',
        backgroundColor: getStatusBackgroundColor(status),
        color: getStatusTextColor(status),
        padding: 8
      }}
    >
      <Typography variant="body1" color={getStatusTextColor(status)}>
        {status}
      </Typography>
    </div>
  );
};

export default StatusTag;
