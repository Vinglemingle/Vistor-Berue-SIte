document.addEventListener('DOMContentLoaded', function () {
    var input = document.getElementById('site-search-input');
    var results = Array.prototype.slice.call(document.querySelectorAll('[data-search-result]'));
    var status = document.getElementById('site-search-status');
    var emptyMessage = document.getElementById('site-search-empty');
    var clearButton = document.getElementById('site-search-clear');
    var suggestionButtons = Array.prototype.slice.call(document.querySelectorAll('[data-search-query]'));

    if (!input || !status || !emptyMessage || !clearButton) {
        return;
    }

    function normalize(value) {
        return value.toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^\p{L}\p{N}]+/gu, ' ')
            .trim();
    }

    function editDistanceAtMostOne(left, right) {
        if (Math.abs(left.length - right.length) > 1) {
            return false;
        }

        var leftIndex = 0;
        var rightIndex = 0;
        var edits = 0;

        while (leftIndex < left.length && rightIndex < right.length) {
            if (left[leftIndex] === right[rightIndex]) {
                leftIndex += 1;
                rightIndex += 1;
                continue;
            }

            edits += 1;
            if (edits > 1) {
                return false;
            }
            if (left.length > right.length) {
                leftIndex += 1;
            } else if (right.length > left.length) {
                rightIndex += 1;
            } else {
                leftIndex += 1;
                rightIndex += 1;
            }
        }

        return edits + (leftIndex < left.length || rightIndex < right.length ? 1 : 0) <= 1;
    }

    function termMatches(term, text, words) {
        if (text.indexOf(term) !== -1) {
            return true;
        }

        return term.length >= 5 && words.some(function (word) {
            return editDistanceAtMostOne(term, word);
        });
    }

    function updateURL(query) {
        var url = new URL(window.location.href);

        if (query) {
            url.searchParams.set('q', query);
        } else {
            url.searchParams.delete('q');
        }

        window.history.replaceState(null, '', url);
    }

    function updateResults(syncURL) {
        var rawQuery = input.value.trim();
        var query = normalize(rawQuery);
        var terms = query.split(/\s+/).filter(Boolean);
        var ranked = results.map(function (result, index) {
            var title = normalize(result.getAttribute('data-search-title') || '');
            var description = normalize(result.getAttribute('data-search-description') || '');
            var text = normalize(result.getAttribute('data-search-text') || '');
            var titleWords = title.split(/\s+/);
            var descriptionWords = description.split(/\s+/);
            var words = text.split(/\s+/);
            var matchedTerms = terms.filter(function (term) {
                return termMatches(term, text, words);
            });
            var exactTerms = terms.filter(function (term) {
                return text.indexOf(term) !== -1;
            }).length;
            var score = matchedTerms.length * 2 + exactTerms;

            terms.forEach(function (term) {
                if (termMatches(term, title, titleWords)) {
                    score += title.indexOf(term) !== -1 ? 12 : 8;
                }
                if (termMatches(term, description, descriptionWords)) {
                    score += description.indexOf(term) !== -1 ? 6 : 4;
                }
            });

            if (query && title.indexOf(query) !== -1) {
                score += 8;
            }

            return {
                element: result,
                index: index,
                score: score,
                matchedCount: matchedTerms.length,
                exactCount: exactTerms
            };
        });
        var fullMatches = ranked.filter(function (result) {
            return !terms.length || result.matchedCount === terms.length;
        });
        var exactResults = ranked.filter(function (result) {
            return !terms.length || result.exactCount === terms.length;
        });
        var usingClosestMatches = terms.length > 0 && exactResults.length === 0;
        var visibleResults = (fullMatches.length
            ? fullMatches
            : ranked.filter(function (result) { return result.matchedCount > 0; })).sort(function (left, right) {
                return right.score - left.score || left.index - right.index;
            });
        var visible = new Set(visibleResults.map(function (result) { return result.element; }));

        results.forEach(function (result) {
            result.hidden = !visible.has(result);
        });

        visibleResults.forEach(function (result) {
            result.element.parentNode.appendChild(result.element);
        });
        emptyMessage.hidden = visibleResults.length > 0;
        clearButton.hidden = !rawQuery;
        suggestionButtons.forEach(function (button) {
            button.setAttribute('aria-pressed', String(normalize(button.getAttribute('data-search-query')) === query && Boolean(query)));
        });

        if (syncURL) {
            updateURL(rawQuery);
        }

        if (!rawQuery) {
            status.textContent = 'Showing all visitor guides.';
        } else if (usingClosestMatches && visibleResults.length) {
            status.textContent = 'No exact matches. Showing ' + visibleResults.length + (visibleResults.length === 1 ? ' closest guide' : ' closest guides') + ' for ' + rawQuery + '.';
        } else {
            status.textContent = visibleResults.length + (visibleResults.length === 1 ? ' guide matches ' : ' guides match ') + rawQuery + '.';
        }
    }

    input.addEventListener('input', function () {
        updateResults(true);
    });

    clearButton.addEventListener('click', function () {
        input.value = '';
        updateResults(true);
        input.focus();
    });

    suggestionButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            input.value = button.getAttribute('data-search-query');
            updateResults(true);
            input.focus();
        });
    });

    window.addEventListener('popstate', function () {
        input.value = new URL(window.location.href).searchParams.get('q') || '';
        updateResults(false);
    });

    input.value = new URL(window.location.href).searchParams.get('q') || '';
    updateResults(false);
});
