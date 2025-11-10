// MATERIAL - UI
import Button, { ButtonProps } from '@mui/material/Button';

// ==============================|| AUTHENTICATION - CARD ||============================== //

const AuthSocButton = ({ children, ...other }: ButtonProps) => {
  return (
    <Button
      fullWidth
      sx={{
        bgcolor: 'secondary.100',
        borderColor: 'secondary.200',
        color: 'secondary.main',
        gap: '10px',
        '&:hover,&:focus': {
          bgcolor: 'secondary.100',
          borderColor: 'primary.main'
        }
      }}
      variant="outlined"
      {...other}
    >
      {children}
    </Button>
  );
};

export default AuthSocButton;
