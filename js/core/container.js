// Service container. Every later facade resolves through App.make(...).
const App = (() => {
    const bindings = {};
    const instances = {};
    const bootCallbacks = [];
    let booted = false;

    return {
        bind(name, factory) {
            bindings[name] = { factory, shared: false };
        },

        singleton(name, factory) {
            bindings[name] = { factory, shared: true };
        },

        instance(name, value) {
            instances[name] = value;
        },

        make(name) {
            if (name in instances) return instances[name];
            const binding = bindings[name];
            if (!binding) {
                throw new Error(`No binding registered for "${name}"`);
            }
            const resolved = binding.factory(this);
            if (binding.shared) instances[name] = resolved;
            return resolved;
        },

        boot(callback) {
            if (booted) callback();
            else bootCallbacks.push(callback);
        },

        runBoot() {
            if (booted) return;
            booted = true;
            while (bootCallbacks.length) bootCallbacks.shift()();
        }
    };
})();

// Facade helper: every property access resolves through the container.
// const Auth = Facade('auth');  Auth.check();  // -> App.make('auth').check()
function Facade(accessor) {
    return new Proxy(Object.create(null), {
        get(_, prop) {
            const target = App.make(accessor);
            const value = target[prop];
            return typeof value === 'function' ? value.bind(target) : value;
        },
        has(_, prop) {
            return prop in App.make(accessor);
        }
    });
}
