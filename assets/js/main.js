// Shared Core JavaScript for hamzabellouch.github.io

// 1. Theme (Dark / Light) Management
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
}

function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Execute theme check immediately to prevent flash
initTheme();

// 2. Language & Internationalization (i18n)
let currentLang = localStorage.getItem('lang') || 'en';

function setLanguage(lang) {
    if (typeof translations === 'undefined' || !translations[lang]) {
        console.warn('Translations not loaded or language not found:', lang);
        document.documentElement.classList.remove('i18n-loading');
        return;
    }
    
    currentLang = lang;
    localStorage.setItem('lang', lang);
    
    const htmlTag = document.documentElement;
    const dropdownMenu = document.getElementById('langDropdownMenu');
    const currentLangText = document.getElementById('currentLangText');
    
    // Set Direction and Lang Attribute
    if (lang === 'ar') {
        htmlTag.dir = 'rtl';
        htmlTag.lang = 'ar';
        if (dropdownMenu) dropdownMenu.classList.replace('right-0', 'left-0');
    } else {
        htmlTag.dir = 'ltr';
        htmlTag.lang = lang;
        if (dropdownMenu) dropdownMenu.classList.replace('left-0', 'right-0');
    }
    
    // Update all elements with data-i18n
    const i18nElements = document.querySelectorAll('[data-i18n]');
    i18nElements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        let translation = translations[lang] && translations[lang][key];
        if (translation) {
            if (key === 'learnMore') {
                translation = translation.replace(/\s*(&rarr;|&larr;|→|←)\s*$/g, '');
            }
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = translation;
            } else {
                el.innerHTML = translation;
            }
        }
    });
    
    // Update dropdown label text
    if (currentLangText && translations[lang] && translations[lang].langBtn) {
        currentLangText.innerText = translations[lang].langBtn;
    }
    
    // Update interactive protection status if on home page
    updateStatusText();
    renderReviewsCapsule();
    localizeDates(lang);
    localizeFooter(lang);
    localizeBrandName(lang);
    document.documentElement.classList.remove('i18n-loading');
}

// 3. Mobile Navigation Menu
function toggleMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    const icon = document.getElementById('mobileMenuIcon');
    if (!menu) return;
    
    const isHidden = menu.classList.contains('hidden');
    if (isHidden) {
        menu.classList.remove('hidden');
        if (icon) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-xmark');
        }
    } else {
        closeMobileMenu();
    }
}

function closeMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    const icon = document.getElementById('mobileMenuIcon');
    if (menu && !menu.classList.contains('hidden')) {
        menu.classList.add('hidden');
        if (icon) {
            icon.classList.remove('fa-xmark');
            icon.classList.add('fa-bars');
        }
    }
}

// Close mobile menu on desktop resize
window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
        closeMobileMenu();
    }
});

// Close mobile menu on outside click
document.addEventListener('click', (e) => {
    const menu = document.getElementById('mobileMenu');
    const btn = document.getElementById('mobileMenuBtn');
    if (menu && !menu.classList.contains('hidden')) {
        if (!menu.contains(e.target) && !btn.contains(e.target)) {
            closeMobileMenu();
        }
    }
});

// 4. Interactive Protection Card Toggle (Home Page)
let isProtectionActive = true;

function toggleProtection() {
    const track = document.getElementById('protectionTrack');
    const circle = document.getElementById('protectionCircle');
    const statusIcon = document.getElementById('statusIcon');
    const statusContainer = document.getElementById('statusContainer');
    const statusText = document.getElementById('statusText');
    
    if (!track || !circle) return;
    isProtectionActive = !isProtectionActive;

    if (isProtectionActive) {
        track.className = 'w-12 h-6 bg-adguard rounded-full relative cursor-pointer transition-colors duration-300 ease-in-out focus:outline-none';
        circle.className = 'w-4 h-4 bg-white rounded-full absolute left-1 top-1 shadow-sm transition-transform duration-300 ease-in-out translate-x-6';
        if (statusIcon) statusIcon.className = 'fa-solid fa-circle-check text-adguard text-2xl transition-colors duration-300';
        if (statusContainer) statusContainer.className = 'mt-8 bg-gray-50 dark:bg-gray-900 p-4 rounded-xl flex items-center justify-center gap-3 transition-colors duration-300';
        if (statusText) statusText.className = 'font-semibold text-gray-700 dark:text-gray-300 transition-colors duration-300';
    } else {
        track.className = 'w-12 h-6 bg-gray-300 dark:bg-gray-600 rounded-full relative cursor-pointer transition-colors duration-300 ease-in-out focus:outline-none';
        circle.className = 'w-4 h-4 bg-white rounded-full absolute left-1 top-1 shadow-sm transition-transform duration-300 ease-in-out translate-x-0';
        if (statusIcon) statusIcon.className = 'fa-solid fa-circle-pause text-gray-400 text-2xl transition-colors duration-300';
        if (statusContainer) statusContainer.className = 'mt-8 bg-gray-100 dark:bg-gray-900/50 p-4 rounded-xl flex items-center justify-center gap-3 transition-colors duration-300';
        if (statusText) statusText.className = 'font-semibold text-gray-500 dark:text-gray-400 transition-colors duration-300';
    }
    
    updateStatusText();
}

function updateStatusText() {
    const statusText = document.getElementById('statusText');
    if (statusText && typeof translations !== 'undefined' && translations[currentLang]) {
        statusText.innerText = isProtectionActive 
            ? (translations[currentLang].statusActive || 'Active Developer & Contributor')
            : (translations[currentLang].statusDisabled || 'Status: Offline / Away');
    }
}

// ==========================================
// 5. Public Views & Shares Counter Engine (CountAPI)
// ==========================================
const COUNTER_API_BASE = 'https://countapi.mileshilliard.com/api/v1';

// Helper: Format large numbers (e.g. 1,240 or 12.5k)
function formatCounterNumber(num) {
    if (typeof num !== 'number' || isNaN(num) || num < 0) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (num >= 10000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return new Intl.NumberFormat().format(num);
}

// Helper: Sanitize keys to be safe for URL and API
function sanitizeCounterKey(str) {
    return String(str || '')
        .toLowerCase()
        .trim()
        .replace(/^\/+|\/+$/g, '')
        .replace(/[^a-z0-9_-]/g, '-')
        .replace(/-+/g, '-')
        .substring(0, 60);
}

// Fetch counter without incrementing
async function fetchCounterValue(key) {
    const safeKey = sanitizeCounterKey(key);
    if (!safeKey) return 0;
    try {
        const res = await fetch(`${COUNTER_API_BASE}/get/${safeKey}`);
        if (!res.ok) return 0;
        const data = await res.json();
        const val = typeof data.value === 'number' ? data.value : 0;
        try { localStorage.setItem('hb_cache_' + safeKey, String(val)); } catch (e) {}
        return val;
    } catch (err) {
        try {
            const cached = localStorage.getItem('hb_cache_' + safeKey);
            if (cached !== null) return parseInt(cached, 10) || 0;
        } catch (e) {}
        return 0;
    }
}

// Increment counter (+1) and return new value
async function incrementCounterValue(key) {
    const safeKey = sanitizeCounterKey(key);
    if (!safeKey) return 1;
    try {
        const res = await fetch(`${COUNTER_API_BASE}/hit/${safeKey}`);
        if (!res.ok) return 1;
        const data = await res.json();
        const val = typeof data.value === 'number' ? data.value : 1;
        try { localStorage.setItem('hb_cache_' + safeKey, String(val)); } catch (e) {}
        return val;
    } catch (err) {
        try {
            const cached = localStorage.getItem('hb_cache_' + safeKey);
            const nextVal = (parseInt(cached, 10) || 0) + 1;
            localStorage.setItem('hb_cache_' + safeKey, String(nextVal));
            return nextVal;
        } catch (e) {}
        return 1;
    }
}

// Track view once per browser session
async function trackCounterView(key, sessionKey) {
    const safeKey = sanitizeCounterKey(key);
    const sKey = 'hb_sess_view_' + (sessionKey || safeKey);
    let hasViewed = false;
    try {
        hasViewed = sessionStorage.getItem(sKey) === '1';
    } catch (e) {}

    if (!hasViewed) {
        const newVal = await incrementCounterValue(safeKey);
        try { sessionStorage.setItem(sKey, '1'); } catch (e) {}
        return newVal;
    } else {
        return await fetchCounterValue(safeKey);
    }
}

// ==========================================
// 6. Blog & Article Share + Realtime Stats
// ==========================================
function initBlogShareAndStats() {
    const backSpan = document.querySelector('span[data-i18n="backToBlog"]');
    if (!backSpan) return;
    const backLink = backSpan.closest('a');
    if (!backLink || backLink.closest('[data-share-row]')) return;

    // Determine article slug from URL
    const path = window.location.pathname.replace(/\/index\.html$/, '').replace(/\/$/, '');
    const segments = path.split('/').filter(Boolean);
    const newsIdx = segments.indexOf('news');
    if (newsIdx === -1 || !segments[newsIdx + 1]) return;
    const articleSlug = segments[newsIdx + 1];
    const viewsKey = `hb-news-${articleSlug}-views`;
    const sharesKey = `hb-news-${articleSlug}-shares`;

    // Wrap "Back to News" and place action cluster on the opposite side
    const row = document.createElement('div');
    row.setAttribute('data-share-row', '');
    row.className = 'mb-8 flex items-center justify-between flex-wrap gap-4 w-full';

    backLink.classList.remove('mb-8');
    backLink.parentNode.insertBefore(row, backLink);
    row.appendChild(backLink);

    // Right-side actions cluster (Views Badge + Share Button with Count)
    const actionCluster = document.createElement('div');
    actionCluster.className = 'flex items-center gap-2.5 flex-wrap shrink-0';

    // Views / Reads Capsule
    const viewsBadge = document.createElement('div');
    viewsBadge.className = 'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gray-100/90 dark:bg-gray-800/90 border border-gray-200/80 dark:border-gray-700/80 text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 shadow-sm';
    viewsBadge.setAttribute('title', 'Article Views / Reads');
    viewsBadge.style.display = 'none'; // Hidden until re-enabled
    viewsBadge.innerHTML = `
        <i class="fa-solid fa-eye text-adguard text-sm"></i>
        <span id="blog-views-count" class="font-bold text-gray-900 dark:text-white">...</span>
        <span class="text-xs text-gray-500 dark:text-gray-400 font-normal" data-i18n="readsLabel">reads</span>
    `;
    actionCluster.appendChild(viewsBadge);

    // Share Capsule (Button + Counter)
    const shareCapsule = document.createElement('div');
    shareCapsule.className = 'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-gray-800/90 text-xs sm:text-sm text-adguard font-semibold transition-all';
    
    const shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'inline-flex items-center gap-1.5 font-bold hover:text-adguardDark transition-colors focus:outline-none';
    shareBtn.setAttribute('aria-label', 'Share');
    shareBtn.innerHTML = '<i class="fa-solid fa-share-nodes"></i><span data-i18n="share">Share</span>';
    
    const divider = document.createElement('span');
    divider.className = 'text-gray-300 dark:text-gray-600 font-normal select-none';
    divider.style.display = 'none'; // Hidden until re-enabled
    divider.textContent = '|';

    const sharesCountSpan = document.createElement('span');
    sharesCountSpan.id = 'blog-shares-count';
    sharesCountSpan.className = 'font-bold text-gray-700 dark:text-gray-300';
    sharesCountSpan.setAttribute('title', 'Total Shares');
    sharesCountSpan.style.display = 'none'; // Hidden until re-enabled
    sharesCountSpan.textContent = '...';

    shareCapsule.appendChild(shareBtn);
    shareCapsule.appendChild(divider);
    shareCapsule.appendChild(sharesCountSpan);
    actionCluster.appendChild(shareCapsule);

    row.appendChild(actionCluster);

    // Track views once per session
    trackCounterView(viewsKey, `news_${articleSlug}`).then(val => {
        const el = document.getElementById('blog-views-count');
        if (el) el.textContent = formatCounterNumber(val);
    });

    // Fetch existing share count
    fetchCounterValue(sharesKey).then(val => {
        if (sharesCountSpan) sharesCountSpan.textContent = formatCounterNumber(val);
    });

    // Handle Share click
    shareBtn.addEventListener('click', () => {
        const label = shareBtn.querySelector('span');
        const icon = shareBtn.querySelector('i');
        const url = window.location.origin + window.location.pathname;

        copyToClipboard(url).then(() => {
            const copiedText = (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang].shareCopied) || 'Copied!';
            const shareText = (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang].share) || 'Share';
            if (label) label.textContent = copiedText;
            if (icon) icon.className = 'fa-solid fa-check';
            shareBtn.classList.add('text-green-600');

            // Increment share count
            incrementCounterValue(sharesKey).then(newCount => {
                if (sharesCountSpan) sharesCountSpan.textContent = formatCounterNumber(newCount);
            });

            clearTimeout(shareBtn._resetTimer);
            shareBtn._resetTimer = setTimeout(() => {
                if (label) label.textContent = shareText;
                if (icon) icon.className = 'fa-solid fa-share-nodes';
                shareBtn.classList.remove('text-green-600');
            }, 2000);
        });
    });
}

function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        try {
            document.execCommand('copy') ? resolve() : reject(new Error('copy failed'));
        } catch (err) {
            reject(err);
        } finally {
            document.body.removeChild(ta);
        }
    });
}

// ==========================================
// 7. Project Views Badge (Project Detail Pages)
// ==========================================
function initProjectViewsBadge() {
    const main = document.querySelector('main');
    if (!main) return;

    // Check if on a project detail page
    const path = window.location.pathname.replace(/\/index\.html$/, '').replace(/\/$/, '');
    const segments = path.split('/').filter(Boolean);
    const projIdx = segments.indexOf('projects');
    if (projIdx === -1 || !segments[projIdx + 1]) return;
    const projectSlug = segments[projIdx + 1];
    const apiKey = `hb-proj-${projectSlug}-views`;

    // Find the Back link inside main
    const backLink = main.querySelector('a[href="/projects/"], a[href="/projects"]');
    if (!backLink || backLink.closest('[data-project-topbar]')) return;

    // Wrap backLink in a flex container row
    const topBar = document.createElement('div');
    topBar.setAttribute('data-project-topbar', '');
    topBar.className = 'flex items-center justify-between flex-wrap gap-4 mb-8 w-full';

    backLink.classList.remove('mb-8');
    backLink.parentNode.insertBefore(topBar, backLink);
    topBar.appendChild(backLink);

    // Create Right-aligned Views Badge
    const badge = document.createElement('div');
    badge.className = 'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gray-100/90 dark:bg-gray-800/90 border border-gray-200/80 dark:border-gray-700/80 text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 shadow-sm transition-all hover:border-adguard/50';
    badge.setAttribute('title', 'Project Views');
    badge.innerHTML = `
        <i class="fa-solid fa-eye text-adguard text-sm"></i>
        <span id="project-views-count" class="font-bold text-gray-900 dark:text-white">...</span>
        <span class="text-xs text-gray-500 dark:text-gray-400 font-normal" data-i18n="viewsLabel">views</span>
    `;
    topBar.appendChild(badge);

    // Track or fetch view count
    trackCounterView(apiKey, `proj_${projectSlug}`).then(val => {
        const el = document.getElementById('project-views-count');
        if (el) el.textContent = formatCounterNumber(val);
    });
}

// ==========================================
// 8. Home Page Total Visits Counter
// ==========================================
function initHomeViewsCounter() {
    const totalViewsEl = document.getElementById('site-total-views');
    if (!totalViewsEl) return;

    trackCounterView('hb-site-total-views', 'home_site').then(val => {
        if (totalViewsEl) totalViewsEl.textContent = formatCounterNumber(val);
    });
}

// ==========================================
// 9. News Cards Stats (News Feed / Listing Page)
// ==========================================
function initNewsCardsStats() {
    const articles = document.querySelectorAll('article.group');
    if (!articles.length) return;

    articles.forEach(article => {
        if (article.querySelector('[data-news-card-stats]')) return;

        // Find article link
        const link = article.querySelector('a[href*="/news/"]');
        if (!link) return;

        const href = link.getAttribute('href');
        const cleanHref = href.replace(/\/index\.html$/, '').replace(/\/$/, '');
        const segments = cleanHref.split('/').filter(Boolean);
        const newsIdx = segments.indexOf('news');
        if (newsIdx === -1 || !segments[newsIdx + 1]) return;
        const slug = segments[newsIdx + 1];

        const viewsKey = `hb-news-${slug}-views`;
        const sharesKey = `hb-news-${slug}-shares`;

        // Find author container (or last container)
        const authorBadge = article.querySelector('.mt-auto');
        if (!authorBadge) return;

        const footerRow = document.createElement('div');
        footerRow.setAttribute('data-news-card-stats', '');
        footerRow.className = 'mt-auto pt-4 flex items-center justify-between gap-2 flex-wrap border-t border-gray-100 dark:border-gray-700/60 w-full';
        footerRow.style.borderTop = 'none'; footerRow.style.paddingTop = '0'; // Hidden until re-enabled

        authorBadge.classList.remove('mt-auto');
        authorBadge.parentNode.insertBefore(footerRow, authorBadge);
        footerRow.appendChild(authorBadge);

        const statsPill = document.createElement('div');
        statsPill.className = 'inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-gray-50 dark:bg-gray-900/60 border border-gray-200/70 dark:border-gray-700/70 text-xs font-medium text-gray-600 dark:text-gray-400 shadow-xs';
        statsPill.innerHTML = `
            <span class="inline-flex items-center gap-1.5" title="Views / Reads">
                <i class="fa-solid fa-eye text-adguard text-[11px]"></i>
                <span class="font-bold text-gray-800 dark:text-gray-200 card-views">...</span>
            </span>
            <span class="text-gray-300 dark:text-gray-600 font-light select-none">·</span>
            <span class="inline-flex items-center gap-1.5" title="Shares">
                <i class="fa-solid fa-share-nodes text-emerald-500 text-[11px]"></i>
                <span class="font-bold text-gray-800 dark:text-gray-200 card-shares">...</span>
            </span>
        `;
        statsPill.style.display = 'none'; // Hidden until re-enabled
        footerRow.appendChild(statsPill);

        const viewsEl = statsPill.querySelector('.card-views');
        const sharesEl = statsPill.querySelector('.card-shares');

        // Fetch counts (from cache or API)
        fetchCounterValue(viewsKey).then(v => {
            if (viewsEl) viewsEl.textContent = formatCounterNumber(v);
        });
        fetchCounterValue(sharesKey).then(s => {
            if (sharesEl) sharesEl.textContent = formatCounterNumber(s);
        });
    });
}

// 10. Overview Counter Animation (Home Page)
function initOverviewCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const card = document.getElementById('overviewCard') || counters[0].closest('.rounded-2xl') || counters[0].parentElement;

    function animateCounters() {
        counters.forEach(counter => {
            const target = Number(counter.dataset.target);
            const prefix = counter.dataset.prefix || '';

            if (!Number.isFinite(target)) return;

            if (reduceMotion) {
                counter.textContent = `${prefix}${target}`;
                return;
            }

            if (counter._counterAnimId) {
                cancelAnimationFrame(counter._counterAnimId);
            }

            const duration = Math.min(1800, Math.max(700, 600 + target * 5));
            const startTime = performance.now();

            const animate = currentTime => {
                const progress = Math.min((currentTime - startTime) / duration, 1);
                const easedProgress = 1 - Math.pow(1 - progress, 3);
                counter.textContent = `${prefix}${Math.round(target * easedProgress)}`;

                if (progress < 1) {
                    counter._counterAnimId = requestAnimationFrame(animate);
                } else {
                    counter.textContent = `${prefix}${target}`;
                    counter._counterAnimId = null;
                }
            };

            counter.textContent = `${prefix}0`;
            counter._counterAnimId = requestAnimationFrame(animate);
        });
    }

    animateCounters();

    if (card) {
        card.addEventListener('mouseenter', animateCounters);
    }
}

// 11. Maintenance Banner Management (On-demand Warning Button + 10s Circular Countdown)
let maintenanceTimer = null;

function initMaintenanceBanner() {
    const legacy = document.getElementById('siteMaintenanceBanner');
    if (legacy) legacy.remove();

    const banner = document.getElementById('maintenanceBanner');
    if (banner) {
        banner.classList.add('hidden');
        // Ensure subtitle is included inside the banner message area
        const p = banner.querySelector('p.flex-1');
        if (p && !banner.querySelector('[data-i18n="maintenanceBannerDesc"]')) {
            const lang = currentLang || localStorage.getItem('lang') || 'en';
            const titleText = (typeof translations !== 'undefined' && translations[lang]?.maintenanceBannerTitle)
                || 'The website is currently undergoing scheduled maintenance.';
            const descText = (typeof translations !== 'undefined' && translations[lang]?.maintenanceBannerDesc)
                || 'We are performing periodic updates to enhance performance and features. Please stay tuned and check back soon.';
            const wrapper = document.createElement('div');
            wrapper.className = 'flex-1';
            wrapper.innerHTML = `
                <p class="m-0 font-semibold text-[#202124] dark:text-[#e8f5e9] text-sm sm:text-base leading-snug" data-i18n="maintenanceBannerTitle">${titleText}</p>
                <p class="m-0 mt-0.5 text-xs sm:text-sm text-[#3c4043] dark:text-[#c4eed0] leading-relaxed" data-i18n="maintenanceBannerDesc">${descText}</p>
            `;
            p.replaceWith(wrapper);
        }
    }
}

window.toggleMaintenanceBanner = function() {
    const banner = document.getElementById('maintenanceBanner');
    const countdownEl = document.getElementById('maintenanceCountdown');
    const ringEl = document.getElementById('maintenanceRing');
    if (!banner) return;

    if (maintenanceTimer) {
        clearInterval(maintenanceTimer);
        maintenanceTimer = null;
    }

    // If already visible, hide it
    if (!banner.classList.contains('hidden')) {
        banner.classList.add('hidden');
        return;
    }

    const totalSeconds = 10;
    let remaining = totalSeconds;

    if (countdownEl) countdownEl.textContent = String(remaining);
    if (ringEl) {
        ringEl.style.transition = 'none';
        ringEl.style.strokeDasharray = '100 100';
    }

    banner.classList.remove('hidden');

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            if (ringEl) {
                ringEl.style.transition = 'stroke-dasharray 0.9s linear';
            }
        });
    });

    maintenanceTimer = setInterval(() => {
        remaining -= 1;
        if (countdownEl) countdownEl.textContent = String(Math.max(remaining, 0));
        if (ringEl) {
            const pct = Math.max((remaining / totalSeconds) * 100, 0);
            ringEl.style.strokeDasharray = `${pct} 100`;
        }

        if (remaining <= 0) {
            clearInterval(maintenanceTimer);
            maintenanceTimer = null;
            setTimeout(() => {
                banner.classList.add('hidden');
            }, 350);
        }
    }, 1000);
};

// ==========================================
// 13. Project Reviews & Interactive Rating Modal
// ==========================================
const REVIEWS_COUNTER_KEY = 'hb-site-reviews-users';
const REVIEWS_SUM_KEY = 'hb-site-reviews-sum';
let currentSelectedRating = 0;
let liveReviewsCount = null;
let liveReviewsSum = null;

async function incrementCounterBy(key, amount) {
    const safeKey = sanitizeCounterKey(key);
    const times = Math.max(0, Math.min(5, parseInt(amount, 10) || 0));
    if (!safeKey || times === 0) return fetchCounterValue(key);
    let lastVal = 0;
    for (let i = 0; i < times; i++) {
        lastVal = await incrementCounterValue(safeKey);
    }
    return lastVal;
}

function getAverageRating() {
    const count = getReviewsCount();
    let sum = liveReviewsSum;
    if (sum === null) {
        try {
            const cached = localStorage.getItem('hb_cache_' + REVIEWS_SUM_KEY);
            if (cached !== null) {
                const parsed = parseInt(cached, 10);
                if (!isNaN(parsed) && parsed >= 0) sum = parsed;
            }
        } catch (e) {}
    }
    if (!count || count <= 0 || !sum || sum <= 0) return 0;
    const avg = Math.round((sum / count) * 4) / 4;
    return Math.min(5, Math.max(0.25, avg));
}

const ratingLabelsMap = {
    en: ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent!'],
    ar: ['', 'ضعيف', 'مقبول', 'جيد', 'جيد جداً', 'ممتاز!'],
    fr: ['', 'Médiocre', 'Passable', 'Bien', 'Très bien', 'Excellent !'],
    es: ['', 'Deficiente', 'Regular', 'Bueno', 'Muy bueno', '¡Excelente!'],
    de: ['', 'Mangelhaft', 'Ausreichend', 'Gut', 'Sehr gut', 'Hervorragend!'],
    tr: ['', 'Zayıf', 'Orta', 'İyi', 'Çok İyi', 'Mükemmel!'],
    ru: ['', 'Плохо', 'Нормально', 'Хорошо', 'Очень хорошо', 'Отлично!'],
    zh: ['', '较差', '一般', '良好', '非常好', '极佳！'],
    ja: ['', '不満', '普通', '良い', 'とても良い', '非常に高評価！'],
    ko: ['', '미흡', '보통', '좋음', '매우 좋음', '우수함!']
};

function getReviewsCount() {
    if (liveReviewsCount !== null) return liveReviewsCount;
    try {
        const cached = localStorage.getItem('hb_cache_' + REVIEWS_COUNTER_KEY);
        if (cached !== null) {
            const parsed = parseInt(cached, 10);
            if (!isNaN(parsed) && parsed >= 0) return parsed;
        }
    } catch (e) {}
    return null;
}

function getUserRating() {
    try {
        const stored = localStorage.getItem('hb_user_rating');
        if (stored) {
            const parsed = parseInt(stored, 10);
            if (!isNaN(parsed) && parsed >= 1 && parsed <= 5) return parsed;
        }
    } catch (e) {}
    return 0;
}

function renderReviewsCapsule() {
    const capsuleStars = document.getElementById('capsule-stars-container');
    const reviewsText = document.getElementById('reviews-text');
    if (!reviewsText && !capsuleStars) return;

    const count = getReviewsCount();
    const avgRating = getAverageRating();

    // Render stars inside the capsule (supports quarter-star precision: 0.25, 0.5, 0.75, 1)
    if (capsuleStars) {
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            const fill = Math.max(0, Math.min(1, avgRating - (i - 1)));
            if (fill >= 1) {
                starsHtml += '<i class="fa-solid fa-star text-yellow-400"></i>';
            } else if (fill <= 0) {
                starsHtml += '<i class="fa-regular fa-star text-yellow-400/50"></i>';
            } else {
                const pct = Math.round(fill * 100);
                starsHtml += `<span class="relative inline-block leading-none"><i class="fa-regular fa-star text-yellow-400/50"></i><span class="absolute top-0 left-0 bottom-0 overflow-hidden" style="width:${pct}%"><i class="fa-solid fa-star text-yellow-400"></i></span></span>`;
            }
        }
        capsuleStars.innerHTML = starsHtml;
    }

    // Render text with updated count
    if (reviewsText) {
        const lang = currentLang || localStorage.getItem('lang') || 'en';
        let baseText = (typeof translations !== 'undefined' && translations[lang] && translations[lang].reviews)
            ? translations[lang].reviews
            : '{count} user reviews';
        const countDisplay = count !== null ? formatCounterNumber(count) : '...';
        reviewsText.textContent = baseText.replace('{count}', countDisplay);
    }
}

function openReviewsModal() {
    const modal = document.getElementById('reviews-modal');
    if (!modal) return;

    const formState = document.getElementById('reviews-modal-form-state');
    const successState = document.getElementById('reviews-modal-success-state');
    if (formState) formState.classList.remove('hidden');
    if (successState) successState.classList.add('hidden');

    // Pre-populate with previous user rating if available
    const existingRating = getUserRating();
    currentSelectedRating = existingRating;
    highlightModalStars(existingRating);
    updateRatingLabel(existingRating);

    const submitBtn = document.getElementById('modal-submit-rating-btn');
    if (submitBtn) {
        submitBtn.disabled = existingRating === 0;
    }

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Animate content scale & opacity
    requestAnimationFrame(() => {
        modal.classList.add('opacity-100');
        const content = document.getElementById('reviews-modal-content');
        if (content) {
            content.classList.remove('scale-95', 'opacity-0');
            content.classList.add('scale-100', 'opacity-100');
        }
    });
}

function closeReviewsModal() {
    const modal = document.getElementById('reviews-modal');
    if (!modal || modal.classList.contains('hidden')) return;

    const content = document.getElementById('reviews-modal-content');
    if (content) {
        content.classList.remove('scale-100', 'opacity-100');
        content.classList.add('scale-95', 'opacity-0');
    }
    modal.classList.remove('opacity-100');

    setTimeout(() => {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }, 200);
}

function highlightModalStars(count) {
    const starBtns = document.querySelectorAll('.modal-star-btn');
    starBtns.forEach(btn => {
        const starIdx = parseInt(btn.getAttribute('data-star'), 10);
        const icon = btn.querySelector('i');
        if (!icon) return;
        if (starIdx <= count) {
            btn.classList.add('text-amber-400');
            btn.classList.remove('text-gray-300', 'dark:text-gray-700');
            icon.classList.remove('fa-regular');
            icon.classList.add('fa-solid');
        } else {
            btn.classList.remove('text-amber-400');
            btn.classList.add('text-gray-300', 'dark:text-gray-700');
            icon.classList.remove('fa-solid');
            icon.classList.add('fa-regular');
        }
    });
}

function updateRatingLabel(rating) {
    const labelEl = document.getElementById('modal-rating-label');
    if (!labelEl) return;

    if (!rating || rating === 0) {
        labelEl.textContent = '';
        return;
    }

    const lang = currentLang || localStorage.getItem('lang') || 'en';
    const labels = ratingLabelsMap[lang] || ratingLabelsMap.en;
    labelEl.textContent = labels[rating] || '';
}

function previewStarRating(starIndex) {
    highlightModalStars(starIndex);
    updateRatingLabel(starIndex);
}

function resetStarHover() {
    highlightModalStars(currentSelectedRating);
    updateRatingLabel(currentSelectedRating);
}

function selectProjectRating(starIndex) {
    currentSelectedRating = starIndex;
    highlightModalStars(starIndex);
    updateRatingLabel(starIndex);

    const submitBtn = document.getElementById('modal-submit-rating-btn');
    if (submitBtn) {
        submitBtn.disabled = false;
    }
}

function submitProjectRating() {
    if (!currentSelectedRating || currentSelectedRating < 1) return;

    let isNewReviewer = false;
    try {
        const hasRated = localStorage.getItem('hb_user_has_rated') === 'true';
        if (!hasRated) {
            isNewReviewer = true;
            localStorage.setItem('hb_user_has_rated', 'true');
        }
        localStorage.setItem('hb_user_rating', String(currentSelectedRating));
    } catch (e) {}

    if (isNewReviewer) {
        liveReviewsCount = (liveReviewsCount !== null ? liveReviewsCount : 0) + 1;
        liveReviewsSum = (liveReviewsSum !== null ? liveReviewsSum : 0) + currentSelectedRating;
        renderReviewsCapsule();
        Promise.all([
            incrementCounterValue(REVIEWS_COUNTER_KEY),
            incrementCounterBy(REVIEWS_SUM_KEY, currentSelectedRating)
        ]).then(([newCount, newSum]) => {
            liveReviewsCount = newCount;
            liveReviewsSum = newSum;
            renderReviewsCapsule();
        });
    } else {
        renderReviewsCapsule();
    }

    // Animate capsule badge on home page
    const capsuleBtn = document.getElementById('reviews-capsule-btn');
    if (capsuleBtn) {
        capsuleBtn.classList.add('ring-2', 'ring-amber-400', 'scale-105');
        setTimeout(() => {
            capsuleBtn.classList.remove('ring-2', 'ring-amber-400', 'scale-105');
        }, 800);
    }

    // Show success state
    const formState = document.getElementById('reviews-modal-form-state');
    const successState = document.getElementById('reviews-modal-success-state');
    if (formState) formState.classList.add('hidden');
    if (successState) successState.classList.remove('hidden');

    // Auto close after 1.8 seconds
    setTimeout(() => {
        closeReviewsModal();
    }, 1800);
}

function initReviewsModal() {
    liveReviewsCount = getReviewsCount();
    renderReviewsCapsule();

    if (document.getElementById('reviews-text')) {
        Promise.all([
            fetchCounterValue(REVIEWS_COUNTER_KEY),
            fetchCounterValue(REVIEWS_SUM_KEY)
        ]).then(([countVal, sumVal]) => {
            liveReviewsCount = countVal;
            liveReviewsSum = sumVal;
            renderReviewsCapsule();
        });
    }

    // Attach star button hover & click listeners
    const starBtns = document.querySelectorAll('.modal-star-btn');
    starBtns.forEach(btn => {
        const starIdx = parseInt(btn.getAttribute('data-star'), 10);
        btn.addEventListener('mouseenter', () => previewStarRating(starIdx));
        btn.addEventListener('click', () => selectProjectRating(starIdx));
    });

    // Close modal on click outside backdrop
    const modal = document.getElementById('reviews-modal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeReviewsModal();
            }
        });
    }

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeReviewsModal();
        }
    });
}

// 12. Story Viewer System (Global across all pages)
function initStorySystem() {
    const stories = [
        { type: 'kinetic', text: '2027' }
    ];

    const hasStories = stories.length > 0;
    const wrapper = document.getElementById('storyRingWrapper');
    if (!wrapper) return;

    let modal = document.getElementById('storyViewerModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'storyViewerModal';
        modal.className = 'story-modal';
        modal.innerHTML = `
            <div class="story-modal-content">
                <div class="story-header">
                    <div class="story-header-left">
                        <img src="/assets/Image/hamzabellouch.jpg" alt="Hamza Bellouch" class="story-header-avatar">
                        <span class="story-header-name">Hamza Bellouch</span>
                    </div>
                    <button type="button" class="story-close-btn" aria-label="Close Story">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <div class="story-image-container">
                    <img id="storyImage" src="" alt="Story" class="story-image">
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const content = modal.querySelector('.story-modal-content');
        if (content) content.addEventListener('click', (e) => e.stopPropagation());
        const closeBtn = modal.querySelector('.story-close-btn');
        if (closeBtn) closeBtn.addEventListener('click', () => window.closeStoryViewer());
        modal.addEventListener('click', (e) => window.closeStoryViewer(e));
    }

    const storyImage = document.getElementById('storyImage');

    if (hasStories) {
        wrapper.classList.add('has-story');
        wrapper.classList.remove('no-story');
        wrapper.setAttribute('role', 'button');
        wrapper.setAttribute('tabindex', '0');
        wrapper.setAttribute('title', 'View Story');
    } else {
        wrapper.classList.remove('has-story');
        wrapper.classList.add('no-story');
    }

    function showStory(index) {
        if (index >= stories.length) {
            window.closeStoryViewer();
            return;
        }
        const story = stories[index];
        const content = modal.querySelector('.story-modal-content');
        const container = modal.querySelector('.story-image-container');
        if (story.type === 'kinetic' && container) {
            if (content) content.classList.add('story-kinetic-mode');
            const label = story.text || '2027';
            container.innerHTML = `
                <div class="story-kinetic-stage" role="img" aria-label="${label}">
                    <span class="story-kinetic-layer story-kinetic-l3" aria-hidden="true">${label}</span>
                    <span class="story-kinetic-layer story-kinetic-l2" aria-hidden="true">${label}</span>
                    <span class="story-kinetic-layer story-kinetic-l1" aria-hidden="true">${label}</span>
                    <span class="story-kinetic-layer story-kinetic-l0">${label}</span>
                </div>
            `;
        } else {
            if (content) content.classList.remove('story-kinetic-mode');
            if (container && !document.getElementById('storyImage')) {
                container.innerHTML = '<img id="storyImage" src="" alt="Story" class="story-image">';
            }
            const img = document.getElementById('storyImage');
            if (img) img.src = story.image;
        }
    }

    window.openStoryViewer = function() {
        if (!hasStories || !modal) return;
        showStory(0);
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    window.closeStoryViewer = function(e) {
        if (e && e.target !== modal && !e.target.closest('.story-close-btn')) return;
        if (!modal) return;
        modal.classList.remove('active');
        document.body.style.overflow = '';
    };

    if (!wrapper.dataset.storyBound) {
        wrapper.dataset.storyBound = 'true';
        wrapper.removeAttribute('onclick');
        wrapper.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            window.openStoryViewer();
        });
        wrapper.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                window.openStoryViewer();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

// 13. New Interface Floating Notice Card (Bottom-Right)
function initNewInterfaceNotice() {
    const STORAGE_KEY = 'hb_new_ui_notice_dismissed';
    try {
        if (localStorage.getItem(STORAGE_KEY) === '1') return;
    } catch (e) {}

    if (document.getElementById('newUiNoticeCard')) return;

    const card = document.createElement('aside');
    card.id = 'newUiNoticeCard';
    card.className = 'new-ui-notice';
    card.setAttribute('role', 'region');
    card.setAttribute('aria-label', 'New Interface Notice');
    card.innerHTML = `
        <div class="new-ui-notice-inner">
            <div class="new-ui-notice-icon" aria-hidden="true">
                <i class="fa-solid fa-wand-magic-sparkles"></i>
            </div>
            <div class="new-ui-notice-body">
                <p class="new-ui-notice-text" data-i18n="newUiNoticeText">We've updated to a brand-new interface. We hope you enjoy the new look!</p>
                <div class="new-ui-notice-actions">
                    <button type="button" id="newUiNoticeBtn" class="new-ui-notice-btn" data-i18n="newUiNoticeBtn">Thanks</button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(card);

    const btn = document.getElementById('newUiNoticeBtn');
    if (btn) {
        btn.addEventListener('click', () => {
            try {
                localStorage.setItem(STORAGE_KEY, '1');
            } catch (e) {}
            card.classList.add('is-hidden');
            setTimeout(() => {
                card.remove();
            }, 260);
        });
    }
}

function initActiveNavHighlight() {
    const path = window.location.pathname;
    const isDark = document.documentElement.classList.contains('dark');
    const activeColor = isDark ? '#60a5fa' : '#2563eb';
    const activeBg = isDark ? 'rgba(96, 165, 250, 0.15)' : 'rgba(37, 99, 235, 0.1)';

    const desktopNav = document.querySelector('nav .hidden.md\\:flex.rounded-full');
    if (desktopNav) {
        desktopNav.style.position = 'relative';
        const links = desktopNav.querySelectorAll('a[href]');
        let activeLink = null;

        links.forEach(link => {
            const href = link.getAttribute('href');
            if (href && href !== '/' && path.startsWith(href)) {
                activeLink = link;
            }
            link.addEventListener('click', () => {
                if (activeLink) {
                    sessionStorage.setItem('hb_nav_prev_rect', JSON.stringify({
                        left: activeLink.offsetLeft,
                        width: activeLink.offsetWidth,
                        height: activeLink.offsetHeight,
                        top: activeLink.offsetTop
                    }));
                }
            });
        });

        if (activeLink) {
            activeLink.style.color = activeColor;
            activeLink.style.fontWeight = '700';

            const prevRaw = sessionStorage.getItem('hb_nav_prev_rect');
            sessionStorage.removeItem('hb_nav_prev_rect');

            if (prevRaw) {
                try {
                    const prev = JSON.parse(prevRaw);
                    const pill = document.createElement('span');
                    pill.style.cssText = `position:absolute;left:${prev.left}px;top:${prev.top}px;width:${prev.width}px;height:${prev.height}px;border-radius:9999px;background:${activeBg};pointer-events:none;transition:left 0.35s cubic-bezier(0.4,0,0.2,1),width 0.35s cubic-bezier(0.4,0,0.2,1);z-index:0;`;
                    desktopNav.insertBefore(pill, desktopNav.firstChild);
                    activeLink.style.position = 'relative';
                    activeLink.style.zIndex = '1';
                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            pill.style.left = activeLink.offsetLeft + 'px';
                            pill.style.width = activeLink.offsetWidth + 'px';
                        });
                    });
                } catch (e) {
                    activeLink.style.backgroundColor = activeBg;
                }
            } else {
                activeLink.style.backgroundColor = activeBg;
            }
        }
    }

    if (path && path !== '/') {
        document.querySelectorAll('#mobileMenu a[href]').forEach(link => {
            const href = link.getAttribute('href');
            if (href && href !== '/' && path.startsWith(href)) {
                link.style.color = activeColor;
                link.style.backgroundColor = activeBg;
                link.style.fontWeight = '700';
            }
        });
    }
}

// 13b. Mobile Floating Bottom Navigation Capsule (text-only)
function initMobileBottomNav() {
    if (document.getElementById('mobileBottomNav')) return;

    const items = [
        { href: '/projects/', i18n: 'navProducts', label: 'Projects' },
        { href: '/labs/', i18n: 'navLabs', label: 'Labs' },
        { href: '/news/', i18n: 'navBlog', label: 'News' },
        { href: '/research/', i18n: 'navResearch', label: 'Research' },
        { href: '/articles/', i18n: 'navArticles', label: 'Articles' }
    ];

    const nav = document.createElement('nav');
    nav.id = 'mobileBottomNav';
    nav.className = 'mobile-bottom-nav';
    nav.setAttribute('aria-label', 'Mobile navigation');

    const path = window.location.pathname;
    items.forEach(item => {
        const a = document.createElement('a');
        a.href = item.href;
        a.className = 'mobile-bottom-nav-link';
        a.setAttribute('data-i18n', item.i18n);
        a.textContent = item.label;
        if (path && path !== '/' && path.startsWith(item.href)) {
            a.classList.add('is-active');
            a.setAttribute('aria-current', 'page');
        }
        nav.appendChild(a);
    });

    document.body.appendChild(nav);
}

// 14. Initialize on DOM Load
document.addEventListener('DOMContentLoaded', () => {
    initMobileBottomNav();
    initActiveNavHighlight();
    initMaintenanceBanner();
    initBlogShareAndStats();
    initProjectViewsBadge();
    initHomeViewsCounter();
    initNewsCardsStats();
    initNewInterfaceNotice();
    setLanguage(currentLang);
    initOverviewCounters();
    initReviewsModal();
    initStorySystem();
    localizeBrandName(currentLang);
});


// Dynamic <time datetime="YYYY-MM-DD"> & Footer Localization (all 10 languages)
const FOOTER_I18N = {
    ar: {
        'Hamza Bellouch': 'حمزة بلوش',
        'Follow us': 'تابعنا',
        'Explore our other initiatives': 'استكشف مبادراتنا الأخرى',
        'Programs': 'البرامج',
        'Open-source apps, privacy browsers, CLI tools, and cross-platform software built for speed and privacy.': 'تطبيقات مفتوحة المصدر ومتصفحات خصوصية وأدوات سطر أوامر وبرامج متعددة المنصات مصممة للسرعة والخصوصية.',
        'Overview': 'نظرة عامة',
        'Build': 'البناء',
        'Solutions': 'الحلول',
        'Resources': 'الموارد',
        'Research': 'الأبحاث',
        'Security research, vulnerability disclosures, and technical deep-dives to help make software safer.': 'أبحاث أمنية وإفصاح عن الثغرات وتحليلات تقنية معمقة لجعل البرمجيات أكثر أماناً.',
        'Models': 'النماذج',
        'Science': 'العلوم',
        'Labs': 'المختبر',
        'Experimental prototypes, early-stage AI tools, and upcoming projects in active development.': 'نماذج تجريبية وأدوات ذكاء اصطناعي في مراحل مبكرة ومشاريع قادمة قيد التطوير النشط.',
        'Experiments': 'التجارب',
        'Stay connected': 'ابقَ على تواصل',
        'Community & Support': 'المجتمع والدعم',
        'Help resources, partner collaborations, and direct support for our apps and developer tools.': 'موارد المساعدة والتعاون مع الشركاء والدعم المباشر لتطبيقاتنا وأدوات المطورين.',
        'Help Center': 'مركز المساعدة',
        'FAQ': 'الأسئلة الشائعة',
        'Guides': 'الأدلة',
        'About': 'حول',
        'Privacy Policy': 'سياسة الخصوصية',
        'Terms': 'الشروط',
        'All Rights Reserved © 2027': 'جميع الحقوق محفوظة © 2027',
        'Beta Program': 'برنامج بيتا',
        'Math': 'الرياضيات',
        'Physics': 'الفيزياء',
    },
    fr: {
        'Follow us': 'Suivez-nous',
        'Explore our other initiatives': 'Découvrez nos autres initiatives',
        'Programs': 'Programmes',
        'Open-source apps, privacy browsers, CLI tools, and cross-platform software built for speed and privacy.': 'Applications open source, navigateurs respectueux de la vie privée, outils CLI et logiciels multiplateformes rapides.',
        'Overview': 'Aperçu',
        'Build': 'Développer',
        'Solutions': 'Solutions',
        'Resources': 'Ressources',
        'Research': 'Recherche',
        'Security research, vulnerability disclosures, and technical deep-dives to help make software safer.': 'Recherche en sécurité, divulgation de vulnérabilités et analyses techniques approfondies.',
        'Models': 'Modèles',
        'Science': 'Science',
        'Labs': 'Labs',
        'Experimental prototypes, early-stage AI tools, and upcoming projects in active development.': 'Prototypes expérimentaux, outils IA émergents et projets en cours de développement.',
        'Experiments': 'Expériences',
        'Stay connected': 'Rester connecté',
        'Community & Support': 'Communauté & Support',
        'Help resources, partner collaborations, and direct support for our apps and developer tools.': 'Ressources d’aide, collaborations et support direct pour nos applications et outils.',
        'Help Center': 'Centre d’aide',
        'FAQ': 'FAQ',
        'Guides': 'Guides',
        'About': 'À propos',
        'Privacy Policy': 'Politique de confidentialité',
        'Terms': 'Conditions',
        'All Rights Reserved © 2027': 'Tous droits réservés © 2027',
        'Beta Program': 'Programme bêta',
        'Math': 'Mathématiques',
        'Physics': 'Physique',
    },
    es: {
        'Follow us': 'Síguenos',
        'Explore our other initiatives': 'Explora nuestras otras iniciativas',
        'Programs': 'Programas',
        'Open-source apps, privacy browsers, CLI tools, and cross-platform software built for speed and privacy.': 'Aplicaciones de código abierto, navegadores de privacidad, herramientas CLI y software multiplataforma.',
        'Overview': 'Resumen',
        'Build': 'Crear',
        'Solutions': 'Soluciones',
        'Resources': 'Recursos',
        'Research': 'Investigación',
        'Security research, vulnerability disclosures, and technical deep-dives to help make software safer.': 'Investigación de seguridad, divulgación de vulnerabilidades y análisis técnicos profundos.',
        'Models': 'Modelos',
        'Science': 'Ciencia',
        'Labs': 'Labs',
        'Experimental prototypes, early-stage AI tools, and upcoming projects in active development.': 'Prototipos experimentales, herramientas de IA tempranas y próximos proyectos en desarrollo.',
        'Experiments': 'Experimentos',
        'Stay connected': 'Mantente conectado',
        'Community & Support': 'Comunidad y soporte',
        'Help resources, partner collaborations, and direct support for our apps and developer tools.': 'Recursos de ayuda, colaboraciones y soporte directo para nuestras aplicaciones y herramientas.',
        'Help Center': 'Centro de ayuda',
        'FAQ': 'Preguntas frecuentes',
        'Guides': 'Guías',
        'About': 'Acerca de',
        'Privacy Policy': 'Política de privacidad',
        'Terms': 'Términos',
        'All Rights Reserved © 2027': 'Todos los derechos reservados © 2027',
        'Beta Program': 'Programa beta',
        'Math': 'Matemáticas',
        'Physics': 'Física',
    },
    de: {
        'Follow us': 'Folge uns',
        'Explore our other initiatives': 'Weitere Initiativen entdecken',
        'Programs': 'Programme',
        'Open-source apps, privacy browsers, CLI tools, and cross-platform software built for speed and privacy.': 'Open-Source-Apps, Datenschutz-Browser, CLI-Tools und plattformübergreifende Software.',
        'Overview': 'Überblick',
        'Build': 'Entwickeln',
        'Solutions': 'Lösungen',
        'Resources': 'Ressourcen',
        'Research': 'Forschung',
        'Security research, vulnerability disclosures, and technical deep-dives to help make software safer.': 'Sicherheitsforschung, Offenlegung von Schwachstellen und technische Analysen.',
        'Models': 'Modelle',
        'Science': 'Wissenschaft',
        'Labs': 'Labs',
        'Experimental prototypes, early-stage AI tools, and upcoming projects in active development.': 'Experimentelle Prototypen, frühe KI-Tools und kommende Projekte in Entwicklung.',
        'Experiments': 'Experimente',
        'Stay connected': 'Verbunden bleiben',
        'Community & Support': 'Community & Support',
        'Help resources, partner collaborations, and direct support for our apps and developer tools.': 'Hilferessourcen, Partnerschaften und direkter Support für unsere Apps und Tools.',
        'Help Center': 'Hilfezentrum',
        'FAQ': 'FAQ',
        'Guides': 'Anleitungen',
        'About': 'Über',
        'Privacy Policy': 'Datenschutz',
        'Terms': 'Bedingungen',
        'All Rights Reserved © 2027': 'Alle Rechte vorbehalten © 2027',
        'Beta Program': 'Beta-Programm',
        'Math': 'Mathematik',
        'Physics': 'Physik',
    },
    tr: {
        'Follow us': 'Bizi takip edin',
        'Explore our other initiatives': 'Diğer girişimlerimizi keşfedin',
        'Programs': 'Programlar',
        'Open-source apps, privacy browsers, CLI tools, and cross-platform software built for speed and privacy.': 'Hız ve gizlilik için geliştirilmiş açık kaynak uygulamalar, gizlilik tarayıcıları ve CLI araçları.',
        'Overview': 'Genel bakış',
        'Build': 'Geliştir',
        'Solutions': 'Çözümler',
        'Resources': 'Kaynaklar',
        'Research': 'Araştırma',
        'Security research, vulnerability disclosures, and technical deep-dives to help make software safer.': 'Yazılımları daha güvenli hale getirmek için güvenlik araştırmaları ve teknik incelemeler.',
        'Models': 'Modeller',
        'Science': 'Bilim',
        'Labs': 'Labs',
        'Experimental prototypes, early-stage AI tools, and upcoming projects in active development.': 'Deneysel prototipler, erken aşama yapay zeka araçları ve geliştirilmekte olan projeler.',
        'Experiments': 'Deneyler',
        'Stay connected': 'Bağlantıda kal',
        'Community & Support': 'Topluluk ve Destek',
        'Help resources, partner collaborations, and direct support for our apps and developer tools.': 'Uygulamalarımız ve geliştirici araçlarımız için yardım kaynakları ve doğrudan destek.',
        'Help Center': 'Yardım Merkezi',
        'FAQ': 'SSS',
        'Guides': 'Rehberler',
        'About': 'Hakkında',
        'Privacy Policy': 'Gizlilik Politikası',
        'Terms': 'Koşullar',
        'All Rights Reserved © 2027': 'Tüm Hakları Saklıdır © 2027',
        'Beta Program': 'Beta Programı',
        'Math': 'Matematik',
        'Physics': 'Fizik',
    },
    ru: {
        'Follow us': 'Подписывайтесь',
        'Explore our other initiatives': 'Другие наши инициативы',
        'Programs': 'Программы',
        'Open-source apps, privacy browsers, CLI tools, and cross-platform software built for speed and privacy.': 'Открытые приложения, приватные браузеры, CLI-инструменты и кроссплатформенное ПО.',
        'Overview': 'Обзор',
        'Build': 'Разработка',
        'Solutions': 'Решения',
        'Resources': 'Ресурсы',
        'Research': 'Исследования',
        'Security research, vulnerability disclosures, and technical deep-dives to help make software safer.': 'Исследования безопасности, раскрытие уязвимостей и глубокие технические разборы.',
        'Models': 'Модели',
        'Science': 'Наука',
        'Labs': 'Лаборатория',
        'Experimental prototypes, early-stage AI tools, and upcoming projects in active development.': 'Экспериментальные прототипы, ранние ИИ-инструменты и будущие проекты в разработке.',
        'Experiments': 'Эксперименты',
        'Stay connected': 'Будьте на связи',
        'Community & Support': 'Сообщество и поддержка',
        'Help resources, partner collaborations, and direct support for our apps and developer tools.': 'Справочные ресурсы, партнёрства и прямая поддержка наших приложений и инструментов.',
        'Help Center': 'Справочный центр',
        'FAQ': 'Частые вопросы',
        'Guides': 'Руководства',
        'About': 'О сайте',
        'Privacy Policy': 'Политика конфиденциальности',
        'Terms': 'Условия',
        'All Rights Reserved © 2027': 'Все права защищены © 2027',
        'Beta Program': 'Бета-программа',
        'Math': 'Математика',
        'Physics': 'Физика',
    },
    zh: {
        'Follow us': '关注我们',
        'Explore our other initiatives': '探索我们的其他项目',
        'Programs': '项目',
        'Open-source apps, privacy browsers, CLI tools, and cross-platform software built for speed and privacy.': '为速度与隐私打造的开源应用、隐私浏览器、命令行工具及跨平台软件。',
        'Overview': '概览',
        'Build': '构建',
        'Solutions': '解决方案',
        'Resources': '资源',
        'Research': '研究',
        'Security research, vulnerability disclosures, and technical deep-dives to help make software safer.': '安全研究、漏洞披露及深度技术分析，让软件更加安全。',
        'Models': '模型',
        'Science': '科学',
        'Labs': '实验室',
        'Experimental prototypes, early-stage AI tools, and upcoming projects in active development.': '实验性原型、早期 AI 工具及正在积极开发的未来项目。',
        'Experiments': '实验',
        'Stay connected': '保持联系',
        'Community & Support': '社区与支持',
        'Help resources, partner collaborations, and direct support for our apps and developer tools.': '为我们的应用与开发工具提供帮助资源、合作与直接支持。',
        'Help Center': '帮助中心',
        'FAQ': '常见问题',
        'Guides': '指南',
        'About': '关于',
        'Privacy Policy': '隐私政策',
        'Terms': '条款',
        'All Rights Reserved © 2027': '保留所有权利 © 2027',
        'Beta Program': '测试版计划',
        'Math': '数学',
        'Physics': '物理',
    },
    ja: {
        'Follow us': 'フォローする',
        'Explore our other initiatives': 'その他の取り組みを見る',
        'Programs': 'プログラム',
        'Open-source apps, privacy browsers, CLI tools, and cross-platform software built for speed and privacy.': '速度とプライバシーを重視したオープンソースアプリ、ブラウザ、CLIツール、クロスプラットフォームソフト。',
        'Overview': '概要',
        'Build': '開発',
        'Solutions': 'ソリューション',
        'Resources': 'リソース',
        'Research': 'リサーチ',
        'Security research, vulnerability disclosures, and technical deep-dives to help make software safer.': 'ソフトウェアの安全性向上のためのセキュリティ研究・脆弱性公開・技術解説。',
        'Models': 'モデル',
        'Science': 'サイエンス',
        'Labs': 'ラボ',
        'Experimental prototypes, early-stage AI tools, and upcoming projects in active development.': '実験的プロトタイプ、初期段階のAIツール、開発中の新プロジェクト。',
        'Experiments': '実験',
        'Stay connected': 'つながる',
        'Community & Support': 'コミュニティとサポート',
        'Help resources, partner collaborations, and direct support for our apps and developer tools.': 'アプリや開発者ツールのヘルプリソース、連携、直接サポート。',
        'Help Center': 'ヘルプセンター',
        'FAQ': 'よくある質問',
        'Guides': 'ガイド',
        'About': '概要',
        'Privacy Policy': 'プライバシーポリシー',
        'Terms': '利用規約',
        'All Rights Reserved © 2027': 'All Rights Reserved © 2027',
        'Beta Program': 'ベータプログラム',
        'Math': '数学',
        'Physics': '物理',
    },
    ko: {
        'Follow us': '팔로우하기',
        'Explore our other initiatives': '다른 이니셔티브 살펴보기',
        'Programs': '프로그램',
        'Open-source apps, privacy browsers, CLI tools, and cross-platform software built for speed and privacy.': '속도와 프라이버시를 위해 만든 오픈소스 앱, 브라우저, CLI 도구 및 크로스 플랫폼 소프트웨어.',
        'Overview': '개요',
        'Build': '개발',
        'Solutions': '솔루션',
        'Resources': '리소스',
        'Research': '연구',
        'Security research, vulnerability disclosures, and technical deep-dives to help make software safer.': '소프트웨어를 더 안전하게 만들기 위한 보안 연구, 취약점 공개 및 기술 심층 분석.',
        'Models': '모델',
        'Science': '과학',
        'Labs': '랩스',
        'Experimental prototypes, early-stage AI tools, and upcoming projects in active development.': '실험적 프로토타입, 초기 AI 도구 및 개발 중인 차세대 프로젝트.',
        'Experiments': '실험',
        'Stay connected': '소통하기',
        'Community & Support': '커뮤니티 및 지원',
        'Help resources, partner collaborations, and direct support for our apps and developer tools.': '앱 및 개발자 도구를 위한 도움말 리소스, 파트너 협업 및 직접 지원.',
        'Help Center': '고객센터',
        'FAQ': '자주 묻는 질문',
        'Guides': '가이드',
        'About': '소개',
        'Privacy Policy': '개인정보 처리방침',
        'Terms': '약관',
        'All Rights Reserved © 2027': 'All Rights Reserved © 2027',
        'Beta Program': '베타 프로그램',
        'Math': '수학',
        'Physics': '물리학',
    },
};

function localizeDates(lang) {
    const locale = lang === 'ar' ? 'ar-u-nu-latn' : lang;
    const fmt = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
    document.querySelectorAll('time[datetime]').forEach(el => {
        const raw = el.getAttribute('datetime');
        const m = raw && raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (!m) return;
        const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
        el.textContent = fmt.format(d);
    });
}

function localizeFooter(lang) {
    const dict = FOOTER_I18N[lang] || null;
    document.querySelectorAll('footer.gweb-footer').forEach(footer => {
        const walker = document.createTreeWalker(footer, NodeFilter.SHOW_TEXT, null);
        let node;
        while ((node = walker.nextNode())) {
            const parent = node.parentElement;
            if (!parent) continue;
            if (parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE') continue;
            const current = node.nodeValue.replace(/\s+/g, ' ').trim();
            if (!current) continue;
            if (!parent.dataset.footerSrc && node.parentNode.childNodes.length === 1) {
                parent.dataset.footerSrc = current;
            }
            const src = parent.dataset.footerSrc;
            if (src && node.parentNode.childNodes.length === 1) {
                const next = lang === 'en' ? src : ((dict && dict[src]) || src);
                if (node.nodeValue !== next) node.nodeValue = next;
            }
        }
    });
}

function localizeBrandName(lang) {
    const label = lang === 'ar' ? 'حمزة بلوش' : 'Hamza Bellouch';
    document.querySelectorAll('nav a[href="/"] > span, .story-header-name').forEach(el => {
        const cur = el.textContent.trim();
        if (cur === 'Hamza Bellouch' || cur === 'حمزة بلوش') {
            el.textContent = label;
        }
    });
}
