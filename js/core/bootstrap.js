// Register core services in the container.
App.singleton('request', () => createRequestService());
App.singleton('view', () => createViewService());
App.singleton('router', (app) => createRouterService(app));

// Public facades.
const Route = Facade('router');
const View = Facade('view');
const Request = Facade('request');

// Hash navigation dispatches through the router service.
window.addEventListener('hashchange', () => App.make('router').dispatch());

// On page load: run any App.boot(...) callbacks (e.g. routes.js registration),
// then dispatch the initial route.
window.addEventListener('load', () => {
    App.runBoot();
    App.make('router').dispatch();
});
