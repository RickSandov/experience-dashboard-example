import { useCallback } from 'react';
import {
    Dropdown,
    DropdownItem,
    DatePicker,
    TextField,
    FormControl,
    Grid,
} from '@ellucian/react-design-system/core';

// EDS DatePicker's `value` prop expects a Date instance; filter values are plain strings.
const parseDateValue = (value) => {
    if (!value) {
        return null;
    }
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
};

const formatDateValue = (date) => {
    if (!date) {
        return '';
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

/**
 * DashboardFilterBar
 *
 * Renders filter controls (dropdown, date, text) driven by a declarative config array.
 * Each control's value comes from the `values` object and calls `onChange(key, newValue)` on change.
 * Responsive: one control per line on phones, two on small screens, three on medium, and one
 * row with equal widths from large screens up; every control fills its cell.
 *
 * @param {Object} props
 * @param {Array<{ key: string, label: string, type: 'dropdown' | 'date' | 'text', options?: Array<{ label: string, value: string }> }>} props.filters - Filter configuration
 * @param {{ [key: string]: string }} props.values - Current filter values
 * @param {(key: string, value: string) => void} props.onChange - Callback when filter value changes
 */
const DashboardFilterBar = ({ filters, values, onChange }) => {
    const handleEventChange = useCallback(
        (key) => (event) => {
            onChange(key, event.target.value);
        },
        [onChange]
    );

    // EDS DatePicker invokes `onDateChange(dateValue, event)`, not `onChange(event)`.
    const handleDateChange = useCallback(
        (key) => (dateValue) => {
            onChange(key, formatDateValue(dateValue));
        },
        [onChange]
    );

    return (
        <Grid container spacing={2}>
            {filters.map((filter) => {
                const { key, label, type, options } = filter;
                const value = values[key] ?? '';
                let control = null;

                if (type === 'dropdown') {
                    control = (
                        <FormControl fullWidth>
                            <Dropdown
                                id={`filter-${key}`}
                                label={label}
                                value={value}
                                fullWidth
                                onChange={handleEventChange(key)}
                            >
                                <DropdownItem label="All" value="" />
                                {options?.map((option) => (
                                    <DropdownItem
                                        key={option.value}
                                        label={option.label}
                                        value={option.value}
                                    />
                                ))}
                            </Dropdown>
                        </FormControl>
                    );
                } else if (type === 'date') {
                    control = (
                        <DatePicker
                            id={`filter-${key}`}
                            label={label}
                            value={parseDateValue(value)}
                            onDateChange={handleDateChange(key)}
                            fullWidth
                        />
                    );
                } else if (type === 'text') {
                    control = (
                        <TextField
                            id={`filter-${key}`}
                            label={label}
                            value={value}
                            onChange={handleEventChange(key)}
                            fullWidth
                        />
                    );
                }

                return control ? (
                    <Grid item key={key} xs={12} sm={6} md={4} lg>
                        {control}
                    </Grid>
                ) : null;
            })}
        </Grid>
    );
};

export default DashboardFilterBar;
