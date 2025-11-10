import React, { useEffect, useState } from 'react';
import { Grid, InputLabel, Autocomplete, TextField, CircularProgress, FormHelperText } from '@mui/material';
import { useGetMasterOrganizationUsers } from 'hooks/user/user';
import { useAuthStore } from 'store/auth';

interface AssigneeOption {
  value: string;
  label: string;
  searchKey: string;
}

interface AssignedToProps {
  value: string | null;
  onChange: (newValue: AssigneeOption | null) => void;
  error?: boolean;
  helperText?: string;
  gridProps?: any;
}

const AssignedTo: React.FC<AssignedToProps> = ({ value, onChange, error, helperText = 'Assigned To is required', gridProps }) => {
  const { user } = useAuthStore.getState();
  const [users, setUsers] = useState<AssigneeOption[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedOption, setSelectedOption] = useState<AssigneeOption | null>(null);
  const { isLoading: loadingMasterUsers, data: masterUsersList } = useGetMasterOrganizationUsers(
    user?.organization?.masterOrganization ?? false
  );

  useEffect(() => {
    if (masterUsersList) {
      const formattedUsers = masterUsersList
        .filter((user) => Boolean(user.id) && user.firstName && user.lastName)
        .map((user) => ({
          value: user.id!,
          label: `${user.firstName.trim()} ${user.lastName.trim()}`,
          searchKey: `${user.firstName.trim()} ${user.lastName.trim()}`.toLowerCase()
        }))
        .sort((a, b) => a.label.localeCompare(b.label));

      setUsers(formattedUsers);
    }
  }, [masterUsersList]);

  useEffect(() => {
    if (masterUsersList && value) {
      const assignedUser = masterUsersList.find((user) => user.id === value);
      if (assignedUser?.id && assignedUser.firstName && assignedUser.lastName) {
        setSelectedOption({
          value: assignedUser.id,
          label: `${assignedUser.firstName.trim()} ${assignedUser.lastName.trim()}`,
          searchKey: `${assignedUser.firstName.trim()} ${assignedUser.lastName.trim()}`.toLowerCase()
        });
      }
    } else if (!value) {
      setSelectedOption(null);
    }
  }, [value, masterUsersList]);

  return (
    <Grid item {...gridProps}>
      <InputLabel htmlFor="assignedTo">Assigned To</InputLabel>
      <Autocomplete
        fullWidth
        id="assignedTo"
        options={users}
        value={selectedOption}
        onChange={(_, newValue) => {
          setSelectedOption(newValue);
          onChange(newValue);
          setInputValue('');
        }}
        onInputChange={(_, newInputValue) => setInputValue(newInputValue)}
        loading={loadingMasterUsers}
        renderInput={(params) => (
          <TextField
            {...params}
            error={error}
            placeholder="Search by name..."
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <>
                  {loadingMasterUsers ? <CircularProgress color="inherit" size={20} /> : null}
                  {params.InputProps.endAdornment}
                </>
              )
            }}
          />
        )}
        noOptionsText={inputValue ? 'No users found' : 'Type to search users'}
      />
      {error && <FormHelperText error>{helperText}</FormHelperText>}
    </Grid>
  );
};

export default AssignedTo;
