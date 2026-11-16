document.addEventListener('DOMContentLoaded', function () {
    var input = document.getElementById('site-search-input');
    var results = Array.prototype.slice.call(document.querySelectorAll('[data-search-result]'));
    var status = document.getElementById('site-search-status');
    var emptyMessage = document.getElementById('site-search-empty');

    if (!input || !status || !emptyMessage) {
        return;
    }

    function updateResults() {
        var query = input.value.trim().toLowerCase();
        var terms = query.split(/\s+/).filter(Boolean);
        var visibleCount = 0;

        results.forEach(function (result) {
            var text = result.getAttribute('data-search-text').toLowerCase();
            var matches = terms.every(function (term) {
                return text.indexOf(term) !== -1;
            });

            result.hidden = !matches;
            if (matches) {
                visibleCount += 1;
            }
        });

        emptyMessage.hidden = visibleCount > 0;
        if (!query) {
            status.textContent = 'Showing all visitor guides.';
        } else {
            status.textContent = visibleCount + (visibleCount === 1 ? ' guide matches ' : ' guides match ') + input.value.trim() + '.';
        }
    }

    input.addEventListener('input', updateResults);

    document.querySelectorAll('[data-search-query]').forEach(function (button) {
        button.addEventListener('click', function () {
            input.value = button.getAttribute('data-search-query');
            updateResults();
            input.focus();
        });
    });
});
