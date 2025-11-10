import { useState, MouseEvent, useEffect } from 'react';
import Popper from '@mui/material/Popper';
import Paper from '@mui/material/Paper';
import { styled, useTheme } from '@mui/material/styles';
import { LinkTarget, NavItemType } from 'types/menu';
import { Avatar, Chip, ClickAwayListener, ListItemButton, ListItemIcon, ListItemText, Typography, useMediaQuery } from '@mui/material';
import Link from 'next/link';
import { useMenuStore } from 'store/menu';
import { ThemeMode } from 'types/config';
import { usePathname } from 'next/navigation';
import Dot from '@components/@extended/Dot';
import Transitions from '@components/@extended/Transitions';
import SimpleBar from 'components/third-party/SimpleBar';

interface Props {
  item: NavItemType;
  level: number;
  isParents?: boolean;
}

const PopperStyled = styled(Popper)(({ theme }) => ({
  overflow: 'visible',
  zIndex: 1202,
  minWidth: 180,
  '&:before': {
    content: '""',
    display: 'block',
    position: 'absolute',
    top: 38,
    left: -5,
    width: 10,
    height: 10,
    backgroundColor: theme.palette.background.paper,
    transform: 'translateY(-50%) rotate(45deg)',
    zIndex: 120,
    borderLeft: `1px solid ${theme.palette.divider}`,
    borderBottom: `1px solid ${theme.palette.divider}`
  }
}));

const NavItem = ({ item, level }: Props) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const theme = useTheme();
  const downLG = useMediaQuery(theme.breakpoints.down('lg'));
  const { isDashboardDrawerOpened, openedItem, setIsDashboardDrawerOpened, setOpenedItem } = useMenuStore((state) => state);
  const drawerOpen = isDashboardDrawerOpened;
  const openItem = openedItem;

  let itemTarget: LinkTarget = '_self';
  if (item.target) {
    itemTarget = '_blank';
  }

  const isSelected = openItem === item.id;

  const Icon = item.icon!;
  const itemIcon = item.icon ? <Icon size={drawerOpen ? 20 : 22} variant="Bulk" /> : false;

  const pathname = usePathname();

  // active menu item on page load
  useEffect(() => {
    if (pathname === item.url) {
      setOpenedItem(item.id!);
    }
    // eslint-disable-next-line
  }, [pathname]);

  const textColor = theme.palette.mode === ThemeMode.DARK ? 'secondary.400' : 'secondary.main';
  const iconSelectedColor = 'primary.main';

  const handleMouseEnter = (event: MouseEvent<HTMLElement>) => {
    if (!drawerOpen) {
      setAnchorEl(event.currentTarget);
    }
  };

  const handleMouseLeave = () => {
    setAnchorEl(null);
  };

  const miniMenuOpened = Boolean(anchorEl);
  const popperId = miniMenuOpened ? `collapse-pop-${item.id}` : undefined;

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <>
      <ListItemButton
        component={Link}
        disabled={item.disabled}
        href={item.url!}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        sx={{
          pl: drawerOpen ? `${level === 1 ? 20 : level * 20 - 10}px` : 1.5,
          py: !drawerOpen && level === 1 ? 1.25 : 1,
          ...(drawerOpen && {
            mx: 1.25,
            my: 0.5,
            borderRadius: 1,
            '&:hover': {
              bgcolor: theme.palette.mode === ThemeMode.DARK ? 'divider' : 'secondary.200'
            },
            '&.Mui-selected': {
              color: iconSelectedColor
            }
          }),
          ...(!drawerOpen && {
            px: 2.75,
            '&:hover': {
              bgcolor: 'transparent'
            },
            '&.Mui-selected': {
              '&:hover': {
                bgcolor: 'transparent'
              },
              bgcolor: 'transparent'
            }
          })
        }}
        target={itemTarget}
        {...(downLG && {
          onClick: () => setIsDashboardDrawerOpened(false)
        })}
      >
        {itemIcon && (
          <ListItemIcon
            sx={{
              minWidth: 38,
              color: isSelected ? iconSelectedColor : textColor,
              ...(!drawerOpen &&
                level === 1 && {
                  borderRadius: 1,
                  width: 46,
                  height: 46,
                  alignItems: 'center',
                  justifyContent: 'center',
                  '&:hover': {
                    bgcolor: theme.palette.mode === ThemeMode.DARK ? 'secondary.light' : 'secondary.200'
                  }
                }),
              ...(!drawerOpen &&
                isSelected && {
                  bgcolor: theme.palette.mode === ThemeMode.DARK ? 'secondary.100' : 'primary.lighter',
                  '&:hover': {
                    bgcolor: theme.palette.mode === ThemeMode.DARK ? 'secondary.200' : 'primary.lighter'
                  }
                })
            }}
          >
            {itemIcon}
          </ListItemIcon>
        )}

        {!itemIcon && drawerOpen && (
          <ListItemIcon sx={{ minWidth: 30 }}>
            <Dot color={isSelected ? 'primary' : 'secondary'} size={isSelected ? 6 : 5} />
          </ListItemIcon>
        )}

        {(drawerOpen || (!drawerOpen && level !== 1)) && (
          <ListItemText
            primary={
              <Typography sx={{ color: isSelected ? iconSelectedColor : textColor, fontWeight: isSelected ? 500 : 400 }} variant="h6">
                {item.title}
              </Typography>
            }
          />
        )}
        {(drawerOpen || (!drawerOpen && level !== 1)) && item.chip && (
          <Chip
            avatar={item.chip.avatar && <Avatar>{item.chip.avatar}</Avatar>}
            color={item.chip.color}
            label={item.chip.label}
            size={item.chip.size}
            variant={item.chip.variant}
          />
        )}
      </ListItemButton>

      {!drawerOpen && !item?.child && (
        <PopperStyled
          anchorEl={anchorEl}
          id={popperId}
          modifiers={[
            {
              name: 'offset',
              options: {
                offset: [-10, 0]
              }
            }
          ]}
          open={miniMenuOpened}
          placement="right-start"
          sx={{ zIndex: 2001 }}
        >
          {({ TransitionProps }) => (
            <Transitions in={miniMenuOpened} {...TransitionProps}>
              <Paper
                sx={{
                  overflow: 'hidden',
                  mt: 1.5,
                  py: 0.5,
                  boxShadow: theme.customShadows.z1,
                  border: `1px solid ${theme.palette.divider}`,
                  backgroundImage: 'none'
                }}
              >
                <ClickAwayListener onClickAway={handleClose}>
                  <SimpleBar sx={{ overflowX: 'hidden', overflowY: 'auto', maxHeight: 'calc(100vh - 170px)' }}>
                    {
                      <Typography
                        paddingLeft={2}
                        sx={{ mt: 2, mb: 2, color: isSelected ? iconSelectedColor : textColor, fontWeight: isSelected ? 500 : 400 }}
                        variant="h6"
                      >
                        {item.title}
                      </Typography>
                    }
                  </SimpleBar>
                </ClickAwayListener>
              </Paper>
            </Transitions>
          )}
        </PopperStyled>
      )}
    </>
  );
};

export default NavItem;
