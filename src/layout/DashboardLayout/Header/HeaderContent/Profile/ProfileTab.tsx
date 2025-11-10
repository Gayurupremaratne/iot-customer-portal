import { MouseEvent, useState } from 'react';

// MATERIAL - UI
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';

// ASSETS
import { Card, Edit2, Logout, Profile, Profile2User } from 'iconsax-react';

// ==============================|| HEADER PROFILE - PROFILE TAB ||============================== //

interface Props {
  handleLogout: () => void;
}

const ProfileTab = ({ handleLogout }: Props) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const handleListItemClick = (event: MouseEvent<HTMLDivElement>, index: number) => {
    setSelectedIndex(index);
  };

  return (
    <List component="nav" sx={{ p: 0, '& .MuiListItemIcon-root': { minWidth: 32 } }}>
      <ListItemButton onClick={(event: MouseEvent<HTMLDivElement>) => handleListItemClick(event, 0)} selected={selectedIndex === 0}>
        <ListItemIcon>
          <Edit2 size={18} variant="Bulk" />
        </ListItemIcon>
        <ListItemText primary="Edit Profile" />
      </ListItemButton>
      <ListItemButton onClick={(event: MouseEvent<HTMLDivElement>) => handleListItemClick(event, 1)} selected={selectedIndex === 1}>
        <ListItemIcon>
          <Profile size={18} variant="Bulk" />
        </ListItemIcon>
        <ListItemText primary="View Profile" />
      </ListItemButton>

      <ListItemButton onClick={(event: MouseEvent<HTMLDivElement>) => handleListItemClick(event, 3)} selected={selectedIndex === 3}>
        <ListItemIcon>
          <Profile2User size={18} variant="Bulk" />
        </ListItemIcon>
        <ListItemText primary="Social Profile" />
      </ListItemButton>
      <ListItemButton onClick={(event: MouseEvent<HTMLDivElement>) => handleListItemClick(event, 4)} selected={selectedIndex === 4}>
        <ListItemIcon>
          <Card size={18} variant="Bulk" />
        </ListItemIcon>
        <ListItemText primary="Billing" />
      </ListItemButton>
      <ListItemButton onClick={handleLogout} selected={selectedIndex === 2}>
        <ListItemIcon>
          <Logout size={18} variant="Bulk" />
        </ListItemIcon>
        <ListItemText primary="Logout" />
      </ListItemButton>
    </List>
  );
};

export default ProfileTab;
