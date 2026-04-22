function createRouterService(app) {
    const routes = { GET: {}, POST: {}, PUT: {}, DELETE: {} };
    let el = null;

    function parseRouteParams(pattern, uri) {
        const paramNames = [];
        const regexPattern = pattern
            .replace(/:[a-zA-Z0-9_]+/g, match => {
                paramNames.push(match.substring(1));
                return '([^/]+)';
            })
            .replace(/\//g, '\\/');

        const match = uri.match(new RegExp(`^${regexPattern}$`));
        if (!match) return null;

        const params = {};
        match.slice(1).forEach((value, i) => {
            params[paramNames[i]] = value;
        });
        return params;
    }

    function findRoute(uri, method) {
        if (routes[method][uri]) {
            return { callback: routes[method][uri], params: {} };
        }
        for (const pattern in routes[method]) {
            const params = parseRouteParams(pattern, uri);
            if (params) return { callback: routes[method][pattern], params };
        }
        return null;
    }

    function render404() {
        app.make('view').make('404', (err, content) => {
            el.innerHTML = content || 'Page not found';
        });
    }

    function dispatch() {
        el = el || document.getElementById('view');
        if (!el) {
            console.error('No element with id "view" found');
            return;
        }

        let uri = location.hash.slice(1) || '/';
        let method = 'GET';

        if (location.hash === '#post') {
            method = 'POST';
            uri = 'post';
        } else {
            const form = document.querySelector(`form[action="${location.hash}"]`);
            if (form) {
                const formMethod = form.getAttribute('method')?.toUpperCase();
                if (formMethod && ['GET', 'POST', 'PUT', 'DELETE'].includes(formMethod)) {
                    method = formMethod;
                    const action = form.getAttribute('action');
                    if (action && action.startsWith('#')) uri = action.slice(1);
                }
            }
        }

        const route = findRoute(uri, method);
        const requestData = app.make('request').capture();

        if (!route) {
            render404();
            return;
        }

        const { callback, params } = route;

        try {
            const result = callback(params, requestData);

            if (typeof result === 'string') {
                el.innerHTML = result;
            } else if (result instanceof Promise) {
                result
                    .then(content => { el.innerHTML = content; })
                    .catch(err => {
                        console.error('Error rendering view:', err);
                        render404();
                    });
            } else {
                // Legacy node-style callback form.
                callback(function(err, content) {
                    if (err) {
                        console.error('Error rendering view:', err);
                        render404();
                    } else {
                        el.innerHTML = content;
                    }
                }, params, requestData);
            }
        } catch (err) {
            console.error('Error executing route callback:', err);
            render404();
        }
    }

    return {
        get(uri, callback) { routes.GET[uri] = callback; },
        post(uri, callback) { routes.POST[uri] = callback; },
        put(uri, callback) { routes.PUT[uri] = callback; },
        delete(uri, callback) { routes.DELETE[uri] = callback; },
        dispatch
    };
}
