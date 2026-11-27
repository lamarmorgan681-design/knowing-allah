/* =========================================
   01. SELECT ELEMENTS
========================================= */

const body = document.body;

const readingProgress = document.getElementById("readingProgress");

const themeToggle = document.getElementById("themeToggle");

const menuToggle = document.getElementById("menuToggle");

const navigation = document.querySelector(".main-navigation");

const increaseFont = document.getElementById("increaseFont");

const decreaseFont = document.getElementById("decreaseFont");

const backToTop = document.getElementById("backToTop");

const shareArticle = document.getElementById("shareArticle");

const toastMessage = document.getElementById("toastMessage");

const tocLinks = document.querySelectorAll(".toc-link");

const articleSections = document.querySelectorAll(
    ".article-section, .article-conclusion"
);


/* =========================================
   02. GENERAL SETTINGS
========================================= */

const defaultFontSize = 21;

const minFontSize = 16;

const maxFontSize = 29;

let currentFontSize = defaultFontSize;

let toastTimeout;


/* =========================================
   03. TOAST NOTIFICATION
========================================= */

function showToast(message) {

    if (!toastMessage) return;

    toastMessage.textContent = message;

    toastMessage.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {

        toastMessage.classList.remove("show");

    }, 2500);

}


/* =========================================
   04. DARK MODE
========================================= */

function applyTheme(theme) {

    const isDark = theme === "dark";

    body.classList.toggle("dark-mode", isDark);

    if (themeToggle) {

        const icon = themeToggle.querySelector("svg");

        if (isDark) {

            themeToggle.setAttribute(
                "aria-label",
                "تفعيل الوضع النهاري"
            );

            themeToggle.setAttribute(
                "title",
                "الوضع النهاري"
            );

            if (icon) {

                icon.innerHTML = `
                    <circle cx="12" cy="12" r="4"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.6"/>

                    <path d="
                        M12 2v2
                        M12 20v2
                        M4.93 4.93l1.42 1.42
                        M17.65 17.65l1.42 1.42
                        M2 12h2
                        M20 12h2
                        M4.93 19.07l1.42-1.42
                        M17.65 6.35l1.42-1.42
                    "
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-linecap="round"/>
                `;

            }

        } else {

            themeToggle.setAttribute(
                "aria-label",
                "تفعيل الوضع الليلي"
            );

            themeToggle.setAttribute(
                "title",
                "الوضع الليلي"
            );

            if (icon) {

                icon.innerHTML = `
                    <path d="
                        M20.5 15.5
                        A8.5 8.5 0 0 1 8.5 3.5
                        A8.7 8.7 0 1 0 20.5 15.5Z
                    "
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-linecap="round"/>
                `;

            }

        }

    }

    document.documentElement.style.colorScheme =
        isDark ? "dark" : "light";

}


function initializeTheme() {

    let savedTheme;

    try {

        savedTheme = localStorage.getItem("article-theme");

    } catch (error) {

        savedTheme = null;

    }

    if (savedTheme === "dark" || savedTheme === "light") {

        applyTheme(savedTheme);

    } else {

        applyTheme("light");

    }

}


if (themeToggle) {

    themeToggle.addEventListener("click", () => {

        const isDark = body.classList.contains("dark-mode");

        const newTheme = isDark ? "light" : "dark";

        applyTheme(newTheme);

        try {

            localStorage.setItem("article-theme", newTheme);

        } catch (error) {

            console.warn("تعذر حفظ إعدادات المظهر.");

        }

    });

}


initializeTheme();


/* =========================================
   05. READING PROGRESS
========================================= */

function updateReadingProgress() {

    if (!readingProgress) return;

    const scrollTop =
        window.scrollY || document.documentElement.scrollTop;

    const scrollHeight =
        document.documentElement.scrollHeight - window.innerHeight;

    let progress = 0;

    if (scrollHeight > 0) {

        progress = (scrollTop / scrollHeight) * 100;

    }

    progress = Math.min(100, Math.max(0, progress));

    readingProgress.style.width = `${progress}%`;

}


let scrollScheduled = false;

window.addEventListener("scroll", () => {

    if (scrollScheduled) return;

    scrollScheduled = true;

    requestAnimationFrame(() => {

        updateReadingProgress();

        scrollScheduled = false;

    });

}, { passive: true });


window.addEventListener("resize", updateReadingProgress);

window.addEventListener("load", updateReadingProgress);


/* =========================================
   06. TABLE OF CONTENTS
========================================= */

function activateTOC(id) {

    tocLinks.forEach(link => {

        const target = link.getAttribute("href");

        const isActive = target === `#${id}`;

        link.classList.toggle("active", isActive);

        if (isActive) {

            link.setAttribute("aria-current", "location");

        } else {

            link.removeAttribute("aria-current");

        }

    });

}


if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(

        (entries) => {

            const visibleSections = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => {

                    return a.boundingClientRect.top -
                        b.boundingClientRect.top;

                });

            if (visibleSections.length > 0) {

                activateTOC(visibleSections[0].target.id);

            }

        },

        {

            root: null,

            rootMargin: "-20% 0px -65% 0px",

            threshold: 0

        }

    );


    articleSections.forEach(section => {

        sectionObserver.observe(section);

    });

}


tocLinks.forEach(link => {

    link.addEventListener("click", event => {

        const targetId = link.getAttribute("href");

        const target = document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

        activateTOC(target.id);

        if (history.replaceState) {

            history.replaceState(null, "", targetId);

        }

        closeMobileMenu();

    });

});


/* =========================================
   07. MOBILE NAVIGATION
========================================= */

function openMobileMenu() {

    if (!navigation || !menuToggle) return;

    navigation.classList.add("open");

    menuToggle.classList.add("active");

    menuToggle.setAttribute("aria-expanded", "true");

    menuToggle.setAttribute("aria-label", "إغلاق القائمة");

}


function closeMobileMenu() {

    if (!navigation || !menuToggle) return;

    navigation.classList.remove("open");

    menuToggle.classList.remove("active");

    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.setAttribute("aria-label", "فتح القائمة");

}


if (menuToggle && navigation) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navigation.classList.contains("open");

        if (isOpen) {

            closeMobileMenu();

        } else {

            openMobileMenu();

        }

    });


    navigation.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", closeMobileMenu);

    });


    document.addEventListener("click", event => {

        const clickedInsideMenu =
            navigation.contains(event.target) ||
            menuToggle.contains(event.target);

        if (!clickedInsideMenu) {

            closeMobileMenu();

        }

    });


    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            closeMobileMenu();

        }

    });


    window.addEventListener("resize", () => {

        if (window.innerWidth > 768) {

            closeMobileMenu();

        }

    });

}


/* =========================================
   08. FONT SIZE CONTROLS
========================================= */

function applyFontSize(size) {

    currentFontSize = Math.min(

        maxFontSize,

        Math.max(minFontSize, size)

    );

    document.documentElement.style.setProperty(

        "--article-size",

        `${currentFontSize}px`

    );

    try {

        localStorage.setItem(
            "article-font-size",
            currentFontSize
        );

    } catch (error) {

        console.warn("تعذر حفظ حجم الخط.");

    }

}


function initializeFontSize() {

    try {

        const savedSize = Number(
            localStorage.getItem("article-font-size")
        );

        if (
            Number.isFinite(savedSize) &&
            savedSize >= minFontSize &&
            savedSize <= maxFontSize
        ) {

            currentFontSize = savedSize;

        }

    } catch (error) {

        currentFontSize = defaultFontSize;

    }

    applyFontSize(currentFontSize);

}


if (increaseFont) {

    increaseFont.addEventListener("click", () => {

        if (currentFontSize >= maxFontSize) {

            showToast("وصلت إلى أكبر حجم للخط.");

            return;

        }

        applyFontSize(currentFontSize + 1);

        showToast("تم تكبير حجم الخط.");

    });

}


if (decreaseFont) {

    decreaseFont.addEventListener("click", () => {

        if (currentFontSize <= minFontSize) {

            showToast("وصلت إلى أصغر حجم للخط.");

            return;

        }

        applyFontSize(currentFontSize - 1);

        showToast("تم تصغير حجم الخط.");

    });

}


initializeFontSize();


/* =========================================
   09. BACK TO TOP
========================================= */

if (backToTop) {

    backToTop.addEventListener("click", () => {

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    });

}


/* =========================================
   10. SHARE ARTICLE
========================================= */

async function shareCurrentArticle() {

    const articleTitle =
        document.querySelector(".hero-content h1");

    const title = articleTitle
        ? articleTitle.innerText.replace(/\s+/g, " ").trim()
        : document.title;

    const shareData = {

        title: title,

        text:
            "أن تعرف الله، لا أن تعرف عنه فقط. مقال من قعدة مبدعين.",

        url: window.location.href.split("#")[0]

    };


    if (navigator.share && navigator.canShare) {

        try {

            if (navigator.canShare(shareData)) {

                await navigator.share(shareData);

                return;

            }

        } catch (error) {

            if (error.name === "AbortError") {

                return;

            }

            console.warn("تعذرت المشاركة المباشرة:", error);

        }

    }


    try {

        if (navigator.clipboard && window.isSecureContext) {

            await navigator.clipboard.writeText(shareData.url);

            showToast("تم نسخ رابط المقال بنجاح.");

        } else {

            showToast("المشاركة غير متاحة في هذا المتصفح.");

        }

    } catch (error) {

        showToast("تعذر نسخ الرابط.");

    }

}


if (shareArticle) {

    shareArticle.addEventListener("click", shareCurrentArticle);

}


/* =========================================
   11. SMOOTH INTERNAL NAVIGATION
========================================= */

document.querySelectorAll('a[href^="#"]').forEach(link => {

    if (link.classList.contains("toc-link")) return;

    link.addEventListener("click", event => {

        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") return;

        const target = document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    });

});


/* =========================================
   12. INITIAL PAGE SETUP
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    updateReadingProgress();

    closeMobileMenu();

    console.log(
        "قعدة مبدعين | تم تحميل تجربة القراءة بنجاح."
    );

});


/* =========================================
   13. HANDLE BROWSER HISTORY
========================================= */

window.addEventListener("hashchange", () => {

    const id = window.location.hash.substring(1);

    if (!id) return;

    const target = document.getElementById(id);

    if (target && target.classList.contains("article-section")) {

        activateTOC(id);

    }

});