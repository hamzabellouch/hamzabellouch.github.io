const feed = document.getElementById('newsFeed');
const endMarker = document.getElementById('newsEnd');
const retryButton = document.getElementById('newsRetry');
const searchField = document.getElementById('searchInput');
const emptyMessage = document.getElementById('searchNoResults');
const sectionTemplate = feed.querySelector('section').cloneNode(true);
const cardTemplate = sectionTemplate.querySelector('article');
sectionTemplate.querySelector('.grid').replaceChildren();
cardTemplate.querySelector('img').removeAttribute('src');

let pageNumber = 0;
let visiblePages = 0;
let moreNews = true;
let loadingNews = false;
let lastDate;
let searchTimer;
const newsQuery = () => searchField.value.trim().toLowerCase();

function setNewsText(element, key, fallback) {
    if (key) element.dataset.i18n = key;
    else element.removeAttribute('data-i18n');
    const localized = key && typeof translations !== 'undefined' && translations[document.documentElement.lang]?.[key];
    if (localized) element.innerHTML = localized;
    else element.textContent = fallback;
}

function appendNews(items, page) {
    for (const item of items) {
        if (item.date !== lastDate) {
            const section = sectionTemplate.cloneNode(true);
            setNewsText(section.querySelector('h2'), item.dateKey, item.date);
            feed.append(section);
            lastDate = item.date;
        }
        const card = cardTemplate.cloneNode(true);
        card.dataset.page = page;
        card.querySelectorAll('a').forEach(link => link.href = item.url);
        const cover = card.querySelector('img');
        cover.alt = item.alt;
        cover.loading = 'lazy';
        cover.decoding = 'async';
        cover.dataset.src = item.image;
        for (const field of ['Meta', 'Title', 'Desc', 'Author']) {
            const target = card.querySelector('[data-i18n$="' + field + '"]');
            setNewsText(target, item.key && item.key + field, item[field.toLowerCase()]);
        }
        feed.lastElementChild.querySelector('.grid').append(card);
    }
}

function displayNews() {
    const query = newsQuery();
    let matches = 0;
    for (const section of feed.children) {
        let visible = false;
        for (const card of section.querySelectorAll('article')) {
            const show = query ? card.textContent.toLowerCase().includes(query)
                : Number(card.dataset.page || 0) <= visiblePages;
            card.style.display = show ? '' : 'none';
            if (!show) continue;
            const cover = card.querySelector('img[data-src]');
            if (cover) {
                cover.src = cover.dataset.src;
                cover.removeAttribute('data-src');
            }
            visible = true;
            matches++;
        }
        section.hidden = !visible;
    }
    emptyMessage.classList.toggle('hidden', !query || matches > 0 || moreNews);
    observer?.disconnect();
    if (!query && !loadingNews && retryButton.hidden && (visiblePages < pageNumber || moreNews)) {
        observer?.observe(endMarker);
    }
}

async function loadNews() {
    if (loadingNews) return;
    const searching = Boolean(newsQuery());
    retryButton.hidden = true;
    loadingNews = true;
    feed.setAttribute('aria-busy', 'true');
    try {
        // Searches scan the archive without advancing the scrolling position.
        if (!searching && visiblePages < pageNumber) {
            visiblePages++;
        } else {
            while (moreNews) {
                const response = await fetch('./feed/' + (pageNumber + 1) + '.json');
                if (!response.ok) throw new Error('News HTTP ' + response.status);
                const batch = await response.json();
                appendNews(batch.items, pageNumber + 1);
                pageNumber++;
                moreNews = batch.more;
                if (!searching) visiblePages++;
                displayNews();
                if (!newsQuery() && observer) break;
            }
        }
    } catch (error) {
        console.error(error);
        retryButton.textContent = document.documentElement.lang === 'ar' ? 'إعادة المحاولة' : 'Retry';
        retryButton.hidden = false;
    } finally {
        loadingNews = false;
        feed.setAttribute('aria-busy', 'false');
        displayNews();
    }
}

const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        if (!newsQuery() && entries.some(entry => entry.isIntersecting)) loadNews();
    }, { rootMargin: '0px 0px 500px 0px' })
    : null;

function filterNews() {
    clearTimeout(searchTimer);
    displayNews();
    if (newsQuery() && moreNews) searchTimer = setTimeout(loadNews, 250);
}

retryButton.addEventListener('click', loadNews);
new MutationObserver(displayNews).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
filterNews();
if (!observer) loadNews();
