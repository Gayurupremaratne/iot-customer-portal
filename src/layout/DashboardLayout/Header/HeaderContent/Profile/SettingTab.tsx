import { MouseEvent, useState } from 'react';

// MATERIAL - UI
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';

// ASSETS
import { Clipboard, I24Support, Lock1, Messages1, Profile } from 'iconsax-react';

// ==============================|| HEADER PROFILE - SETTING TAB ||============================== //

const SettingTab = () => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const handleListItemClick = (event: MouseEvent<HTMLDivElement>, index: number) => {
    setSelectedIndex(index);
  };

  return (
    <List component="nav" sx={{ p: 0, '& .MuiListItemIcon-root': { minWidth: 32 } }}>
      <ListItemButton onClick={(event: MouseEvent<HTMLDivElement>) => handleListItemClick(event, 0)} selected={selectedIndex === 0}>
        <ListItemIcon>
          <I24Support size={18} variant="Bulk" />
        </ListItemIcon>
        <ListItemText primary="Support" />
      </ListItemButton>
      <ListItemButton onClick={(event: MouseEvent<HTMLDivElement>) => handleListItemClick(event, 1)} selected={selectedIndex === 1}>
        <ListItemIcon>
          <Profile size={18} variant="Bulk" />
        </ListItemIcon>
        <ListItemText primary="Account Settings" />
      </ListItemButton>
      <ListItemButton onClick={(event: MouseEvent<HTMLDivElement>) => handleListItemClick(event, 2)} selected={selectedIndex === 2}>
        <ListItemIcon>
          <Lock1 size={18} variant="Bulk" />
        </ListItemIcon>
        <ListItemText primary="Privacy Center" />
      </ListItemButton>
      <ListItemButton onClick={(event: MouseEvent<HTMLDivElement>) => handleListItemClick(event, 3)} selected={selectedIndex === 3}>
        <ListItemIcon>
          <Messages1 size={18} variant="Bulk" />
        </ListItemIcon>
        <ListItemText primary="Feedback" />
      </ListItemButton>
      <ListItemButton onClick={(event: MouseEvent<HTMLDivElement>) => handleListItemClick(event, 4)} selected={selectedIndex === 4}>
        <ListItemIcon>
          <Clipboard size={18} variant="Bulk" />
        </ListItemIcon>
        <ListItemText primary="History" />
      </ListItemButton>
    </List>
  );
};

export default SettingTab;
