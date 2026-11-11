import { useHistory } from 'react-router-dom';
import { Breadcrumbs, TextLink } from '@ellucian/react-design-system/core';

import useDashboardStore from '../../../store/useDashboardStore';
import { breadcrumbItems } from './breadcrumbItems';

/**
 * DashboardBreadcrumbs
 *
 * Dashboard › {Type} › {fileName} [› Row {n}] (spec § Routes). Links navigate in-app;
 * the type crumb also selects that tab. The current page is a disabled link, as in
 * src/components/examples/Breadcrumbs.jsx.
 *
 * @param {Object} props
 * @param {string} props.type
 * @param {string} [props.typeTitle] - omitted for an unknown type
 * @param {string} props.fileName
 * @param {number|string} [props.rowNumber]
 */
const DashboardBreadcrumbs = ({ type, typeTitle, fileName, rowNumber }) => {
    const history = useHistory();
    const setActiveTab = useDashboardStore((state) => state.setActiveTab);
    const items = breadcrumbItems({ type, typeTitle, fileName, rowNumber });

    const handleClick = (item) => (event) => {
        event.preventDefault();
        if (item.tab) setActiveTab(item.tab);
        history.push(item.to);
    };

    return (
        <Breadcrumbs>
            {items.map((item) => (
                <TextLink
                    key={item.to + item.label}
                    href={history.createHref({ pathname: item.to })}
                    onClick={handleClick(item)}
                    disabled={item.current}
                    aria-current={item.current ? 'page' : undefined}
                >
                    {item.label}
                </TextLink>
            ))}
        </Breadcrumbs>
    );
};

export default DashboardBreadcrumbs;
