// Legacy request capture — preserved verbatim from pre-refactor behavior.
// Phase 1 replaces this with a proper submit-listener-based flow.
function createRequestService() {
    return {
        capture() {
            const data = { query: {}, form: {} };

            const queryString = window.location.search.substring(1);
            if (queryString) {
                queryString.split('&').forEach(pair => {
                    const [key, value] = pair.split('=');
                    data.query[decodeURIComponent(key)] = decodeURIComponent(value || '');
                });
            }

            if (location.hash === '#post') {
                const stored = sessionStorage.getItem('formData');
                if (stored) {
                    try {
                        data.form = JSON.parse(stored);
                        sessionStorage.removeItem('formData');
                    } catch (e) {
                        console.error('Error parsing stored form data:', e);
                    }
                }
            }

            document.querySelectorAll('form').forEach(form => {
                if (form.getAttribute('action') === location.hash) {
                    const formData = new FormData(form);
                    const snapshot = {};
                    for (const [key, value] of formData.entries()) {
                        data.form[key] = value;
                        snapshot[key] = value;
                    }
                    sessionStorage.setItem('formData', JSON.stringify(snapshot));
                }
            });

            return data;
        }
    };
}
