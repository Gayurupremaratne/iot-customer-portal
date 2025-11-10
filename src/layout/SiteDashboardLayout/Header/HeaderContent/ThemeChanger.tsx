import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import Badge from '@mui/material/Badge';

import useConfig from 'hooks/useConfig';
import { ThemeMode } from 'types/config';

import IconButton from 'components/@extended/IconButton';
import { Moon, Sun1 } from 'iconsax-react';

const ThemeChanger = () => {
  const { mode, onChangeMode } = useConfig();
  const theme = useTheme();

  const iconBackColorOpen = theme.palette.mode === ThemeMode.DARK ? 'secondary.200' : 'secondary.200';
  const iconBackColor = theme.palette.mode === ThemeMode.DARK ? 'background.default' : 'secondary.100';

  return (
    <Box sx={{ flexShrink: 0, ml: 0.5 }}>
      <IconButton
        aria-controls={mode == ThemeMode.DARK ? 'profile-grow' : undefined}
        aria-haspopup="true"
        aria-label="open profile"
        color="secondary"
        onClick={() => {
          if (mode == ThemeMode.DARK) {
            onChangeMode(ThemeMode.LIGHT);
          } else {
            onChangeMode(ThemeMode.DARK);
          }
        }}
        size="large"
        sx={{ color: 'secondary.main', bgcolor: mode == ThemeMode.DARK ? iconBackColorOpen : iconBackColor, p: 1 }}
        variant="light"
      >
        <Badge color="success" sx={{ '& .MuiBadge-badge': { top: 2, right: 4 } }}>
          {mode == ThemeMode.DARK ? (
            <Sun1 color={theme.palette.warning.main} variant="Bold" />
          ) : (
            <Moon color={theme.palette.warning.main} variant="Bold" />
          )}
        </Badge>
      </IconButton>
    </Box>
  );
};

export default ThemeChanger;
