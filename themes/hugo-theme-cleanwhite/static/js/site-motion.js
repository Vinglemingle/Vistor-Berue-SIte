(function () {
    if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
        return;
    }

    var revealSelector = '.site-main .post-container > h2, .site-main .post-container > h3, .site-main .post-container > p, .site-main .post-container > ul > li, .site-main .post-container > ol > li, .feature-card, .visitor-note, .map-search-form, .destination-map, .destination-gallery figure, .site-search__result';

    document.documentElement.classList.add('has-motion');

    function observeContent() {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    var element = entry.target;
                    element.classList.add('is-visible');
                    observer.unobserve(entry.target);

                    element.addEventListener('transitionend', function removeRevealStyles(event) {
                        if (event.target === element && event.propertyName === 'opacity') {
                            element.removeAttribute('data-reveal');
                        }
                    });
                    window.setTimeout(function () {
                        element.removeAttribute('data-reveal');
                    }, 1000);
                }
            });
        }, {
            rootMargin: '0px 0px -32px 0px',
            threshold: 0.08
        });

        document.querySelectorAll(revealSelector).forEach(function (element) {
            element.setAttribute('data-reveal', '');
            observer.observe(element);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', observeContent);
    } else {
        observeContent();
    }
})();
