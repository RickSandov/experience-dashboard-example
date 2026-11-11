import { StatusLabel } from '@ellucian/react-design-system/core';

import { resultStatusView } from '../../../domain/resultStatus';
import { statusLabelType } from './statusLabelType';

/**
 * StatusBadge
 *
 * EDS StatusLabel for a file status or a row result status. Unknown statuses render as a
 * neutral label with the raw value (spec D4).
 *
 * @param {Object} props
 * @param {string} props.status - e.g. pending, processed, notFound, mismatch, error
 */
const StatusBadge = ({ status }) => {
    const { label, tone } = resultStatusView(status);
    return <StatusLabel text={label} type={statusLabelType(tone)} />;
};

export default StatusBadge;
