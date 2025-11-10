// MATERIAL - UI
import { useTheme } from '@mui/material/styles';
import Image from 'next/image';
import { ThemeMode } from 'types/config';
import ColorLogo from '../../../public/assets/images/color-logo-min.png';
import WhiteLogo from '../../../public/assets/images/white-logo-min.png';

// ==============================|| LOGO ICON SVG ||============================== //

const LogoIcon = () => {
  const theme = useTheme();
  return <Image src={theme.palette.mode === ThemeMode.DARK ? WhiteLogo : ColorLogo} alt="icon logo" height={40} width={80} />;
};

export default LogoIcon;
