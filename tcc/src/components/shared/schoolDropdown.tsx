'use client';
import React from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';

interface SchoolOption {
  school_id: number;
  school_name: string;
}

interface SchoolSelectProps {
  schools: SchoolOption[];
  selectedSchool: string;
  onChange: (school: string) => void;
}

const SchoolSelect: React.FC<SchoolSelectProps> = ({ schools, selectedSchool, onChange }) => {
  const value = schools.find((s) => String(s.school_id) === selectedSchool) ?? null;

  return (
    <Autocomplete
      options={schools}
      getOptionLabel={(option) => option.school_name}
      value={value}
      onChange={(_, newValue) => onChange(newValue ? String(newValue.school_id) : '')}
      isOptionEqualToValue={(option, val) => option.school_id === val.school_id}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Select School"
          variant="filled"
          InputProps={{ ...params.InputProps, disableUnderline: true }}
          sx={{
            '& .MuiFilledInput-root': {
              borderRadius: 2,
              bgcolor: 'rgba(0,0,0,0.04)',
            },
          }}
        />
      )}
      ListboxProps={{ style: { maxHeight: 280 } }}
      noOptionsText="No schools found"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            transformOrigin: 'top center',
            animation: 'schoolDropdownOpen 0.18s ease',
            '@keyframes schoolDropdownOpen': {
              from: { opacity: 0, transform: 'scaleY(0.88)' },
              to: { opacity: 1, transform: 'scaleY(1)' },
            },
          },
        },
      }}
    />
  );
};

export default SchoolSelect;
