// MATERIAL - UI
import { styled, Theme, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import MuiTooltip, { tooltipClasses, TooltipProps } from '@mui/material/Tooltip';

// PROJECT IMPORTS
import getColors from 'utils/getColors';

// TYPE
import { ColorProps } from 'types/extended';

// ==============================|| TOOLTIP - VARIANT ||============================== //

interface TooltipStyleProps {
  color?: ColorProps | string;
  labelColor?: ColorProps | string;
  theme: Theme;
}

function getVariantStyle({ color, theme, labelColor }: TooltipStyleProps) {
  const colors = getColors(theme, color as ColorProps);
  const { main, contrastText } = colors;
  const colorValue = color ? color : '';

  if (['primary', 'secondary', 'info', 'success', 'warning', 'error'].includes(colorValue)) {
    return {
      [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: main,
        color: labelColor ? labelColor : contrastText
      },
      [`& .${tooltipClasses.arrow}`]: {
        color: main
      }
    };
  }
  return {
    [`& .${tooltipClasses.tooltip}`]: {
      backgroundColor: colorValue,
      color: labelColor ? labelColor : contrastText,
      boxShadow: theme.shadows[1]
    },
    [`& .${tooltipClasses.arrow}`]: {
      color: colorValue
    }
  };
}

// ==============================|| TOOLTIP - COLOR STYLED ||============================== //

interface StyleProps {
  theme: Theme;
  arrow: TooltipProps['arrow'];
  labelColor?: ColorProps | string;
  color?: ColorProps | string;
}

const TooltipStyle = styled(({ className, ...props }: TooltipProps) => <MuiTooltip {...props} classes={{ popper: className }} />, {
  shouldForwardProp: (prop) => prop !== 'color' && prop !== 'labelColor'
})(({ theme, color, labelColor }: StyleProps) => ({
  ...(color && getVariantStyle({ color, theme, labelColor }))
}));

// ==============================|| TOOLTIP - EXTENDED ||============================== //

interface Props extends TooltipProps {
  color?: ColorProps | string;
  labelColor?: ColorProps | string;
  children: TooltipProps['children'];
}

export default function CustomTooltip({ children, arrow, labelColor = '', ...rest }: Props) {
  const theme = useTheme();
  return (
    <Box display="flex">
      <TooltipStyle arrow={arrow} {...rest} labelColor={labelColor} theme={theme}>
        {children}
      </TooltipStyle>
    </Box>
  );
}
