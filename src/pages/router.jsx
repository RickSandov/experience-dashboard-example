import {
    BrowserRouter as Router,
    Switch,
    Route
} from 'react-router-dom';
import QueryProvider from '../contexts/QueryProvider';
import Home from './Home';
import FileDetailPage from './FileDetailPage';
import RowDetailPage from './RowDetailPage';
import { FILE_ROUTE, ROW_ROUTE } from './routes';

// for more information on react router: https://v5.reactrouter.com/web/guides/quick-start

const RouterPage = (props) => {
    return (
        <QueryProvider>
            <Router basename={props.pageInfo.basePath}>
                <Switch>
                    <Route exact path={ROW_ROUTE}>
                        <RowDetailPage />
                    </Route>
                    <Route exact path={FILE_ROUTE}>
                        <FileDetailPage />
                    </Route>
                    <Route path='/'>
                        <Home {...props} />
                    </Route>
                </Switch>
            </Router>
        </QueryProvider>
    );
};

export default RouterPage;
