import {
    BrowserRouter as Router,
    Switch,
    Route
} from 'react-router-dom';
import QueryProvider from '../contexts/QueryProvider';
import Home from './Home';

// for more information on react router: https://v5.reactrouter.com/web/guides/quick-start

const RouterPage = (props) => {
    return (
        <QueryProvider>
            <Router basename={props.pageInfo.basePath}>
                <Switch>
                    <Route path='/'>
                        <Home {...props} />
                    </Route>
                </Switch>
            </Router>
        </QueryProvider>
    );
};

export default RouterPage;