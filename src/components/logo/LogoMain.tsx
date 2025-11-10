'use client';

// MATERIAL - UI
import { useTheme } from '@mui/material/styles';
import { ThemeMode } from 'types/config';
import Image from 'next/image';
import ColorLogo from '../../../public/assets/images/color-logo.png';
import WhiteLogo from '../../../public/assets/images/white-logo.png';
/**
 * if you want to use image instead of <svg> uncomment following.
 *
 * import logoDark from 'assets/images/logo-dark.svg';
 *
 *
 */

// ==============================|| LOGO SVG ||============================== //

const LogoMain = ({ logoWidth = 100, logoHeight = 70, ..._others }: { reverse?: boolean; logoWidth?: number; logoHeight?: number }) => {
  const theme = useTheme();
  return (
    <Image src={theme.palette.mode === ThemeMode.DARK ? WhiteLogo : ColorLogo} alt="icon logo" width={logoWidth} height={logoHeight} />
  );
};

export default LogoMain;
