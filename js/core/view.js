function createViewService() {
    return {
        make(view, app) {
            return this.html(view)
                .then(content => {
                    if (typeof app === 'function') return app(null, content);
                    return content;
                })
                .catch(err => {
                    if (typeof app === 'function') return app(err);
                    throw err;
                });
        },

        html(view) {
            return new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.open('GET', `views/${view}.html`, true);

                xhr.onreadystatechange = function() {
                    if (xhr.readyState !== 4) return;
                    if (xhr.status >= 200 && xhr.status < 400) {
                        resolve(xhr.response);
                    } else {
                        reject(new Error(`Failed to load view: ${view}`));
                    }
                };

                xhr.onerror = function() {
                    reject(new Error(`Network error loading view: ${view}`));
                };

                xhr.send();
            });
        }
    };
}
