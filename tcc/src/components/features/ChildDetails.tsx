'use client';

import React from 'react';
import { TextField, Box, Grid, Typography, Avatar, IconButton } from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import SchoolSelect from '../shared/schoolDropdown';
import type { ChildDetailForm, School } from '@/src/lib/api/types';
import { BRAND } from '@/src/styles/brand';

interface ChildDetailProps {
  index: number;
  childDetail: ChildDetailForm;
  onUpdate: (index: number, detail: ChildDetailForm) => void;
  onDelete: (index: number) => void;
  schools: School[];
}

type YearOption = { label: string; group: string };

const YEAR_OPTIONS: YearOption[] = [
  { label: 'Primary 1', group: 'Primary School' },
  { label: 'Primary 2', group: 'Primary School' },
  { label: 'Primary 3', group: 'Primary School' },
  { label: 'Primary 4', group: 'Primary School' },
  { label: 'Primary 5', group: 'Primary School' },
  { label: 'Primary 6', group: 'Primary School' },
  { label: 'Secondary 1', group: 'Secondary School' },
  { label: 'Secondary 2', group: 'Secondary School' },
  { label: 'Secondary 3', group: 'Secondary School' },
  { label: 'Secondary 4', group: 'Secondary School' },
  { label: 'Secondary 5', group: 'Secondary School' },
  { label: 'Year 1', group: 'Post-secondary Education' },
  { label: 'Year 2', group: 'Post-secondary Education' },
  { label: 'Year 3', group: 'Post-secondary Education' },
];

const filledFieldSx = {
  '& .MuiFilledInput-root': {
    borderRadius: 2,
    bgcolor: 'rgba(0,0,0,0.04)',
  },
};

const ChildDetail: React.FC<ChildDetailProps> = ({
  index,
  childDetail,
  onUpdate,
  onDelete,
  schools,
}) => {
  const handleSchoolChange = (school: string) => {
    onUpdate(index, { ...childDetail, school });
  };

  const currentYear = String(childDetail.year ?? '');

  return (
    <Box sx={{ py: 0.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Avatar
            sx={{
              width: 28,
              height: 28,
              bgcolor: BRAND.greenSoft,
              color: BRAND.green,
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            {index + 1}
          </Avatar>
          <Typography fontWeight={600} sx={{ fontSize: 14, color: BRAND.text }}>
            Child {index + 1}
          </Typography>
        </Box>

        {index > 0 && (
          <IconButton
            size="small"
            onClick={() => onDelete(index)}
            aria-label="Remove child"
            sx={{ color: '#DC2626', '&:hover': { bgcolor: 'rgba(220,38,38,0.06)' } }}
          >
            <DeleteOutlineRoundedIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      <Grid container spacing={2}>
        <Grid size={12}>
          {schools.length > 0 ? (
            <SchoolSelect
              schools={schools}
              selectedSchool={childDetail.school}
              onChange={handleSchoolChange}
            />
          ) : (
            <TextField
              fullWidth
              label="School"
              value="No schools available"
              disabled
              variant="filled"
              InputProps={{ disableUnderline: true }}
              sx={filledFieldSx}
            />
          )}
        </Grid>

        <Grid size={12}>
          <Autocomplete<YearOption, false, false, true>
            freeSolo
            options={YEAR_OPTIONS}
            groupBy={(option) => option.group}
            getOptionLabel={(option) => (typeof option === 'string' ? option : option.label)}
            value={currentYear}
            onChange={(_, newValue) => {
              const year =
                newValue === null ? '' : typeof newValue === 'string' ? newValue : newValue.label;
              onUpdate(index, { ...childDetail, year });
            }}
            slotProps={{
              paper: {
                sx: {
                  transformOrigin: 'top center',
                  animation: 'yearDropdownOpen 0.18s ease',
                  '@keyframes yearDropdownOpen': {
                    from: { opacity: 0, transform: 'scaleY(0.88)' },
                    to: { opacity: 1, transform: 'scaleY(1)' },
                  },
                },
              },
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Year"
                placeholder="Search or type your year"
                variant="filled"
                InputProps={{ ...params.InputProps, disableUnderline: true }}
                sx={filledFieldSx}
                onChange={(e) => onUpdate(index, { ...childDetail, year: e.target.value })}
              />
            )}
            ListboxProps={{ style: { maxHeight: 280 } }}
            noOptionsText="No match — your input will be saved"
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default ChildDetail;
