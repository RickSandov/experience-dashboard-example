import { useCallback } from 'react';
import {
    Dropdown,
    DropdownItem,
    DatePicker,
    TextField,
    FormControl,
    makeStyles,
} from '@ellucian/react-design-system/core';
import { spacing400 } from '@ellucian/react-design-system/core/styles/tokens';

const useStyles = makeStyles()(() => ({
    filterBar: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: spacing400,
        alignItems: 'flex-start',
    },
    formControl: {
        flex: '1 1 200px',
        minWidth: '200px',
    },
}));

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
 * Renders a row of filter controls (dropdown, date, text) driven by a declarative config array.
 * Each control's value comes from the `values` object and calls `onChange(key, newValue)` on change.
 *
 * @param {Object} props
 * @param {Array<{ key: string, label: string, type: 'dropdown' | 'date' | 'text', options?: Array<{ label: string, value: string }> }>} props.filters - Filter configuration
 * @param {{ [key: string]: string }} props.values - Current filter values
 * @param {(key: string, value: string) => void} props.onChange - Callback when filter value changes
 */
const DashboardFilterBar = ({ filters, values, onChange }) => {
    const { classes } = useStyles();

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
        <div className={classes.filterBar}>
            {filters.map((filter) => {
                const { key, label, type, options } = filter;
                const value = values[key] ?? '';

                if (type === 'dropdown') {
                    return (
                        <FormControl key={key} className={classes.formControl}>
                            <Dropdown
                                id={`filter-${key}`}
                                label={label}
                                value={value}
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
                }

                if (type === 'date') {
                    return (
                        <div key={key} className={classes.formControl}>
                            <DatePicker
                                id={`filter-${key}`}
                                label={label}
                                value={parseDateValue(value)}
                                onDateChange={handleDateChange(key)}
                            />
                        </div>
                    );
                }

                if (type === 'text') {
                    return (
                        <div key={key} className={classes.formControl}>
                            <TextField
                                id={`filter-${key}`}
                                label={label}
                                value={value}
                                onChange={handleEventChange(key)}
                            />
                        </div>
                    );
                }

                return null;
            })}
        </div>
    );
};

export default DashboardFilterBar;
