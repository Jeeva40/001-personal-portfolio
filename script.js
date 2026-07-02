/* =========================================================
   Portfolio Website — Main JavaScript
   Organized as small, single-purpose functions, each handling
   one feature. All functions are wired up in init() at the
   bottom, once the DOM is ready.
   ========================================================= */

/* ---------------------------------------------------------
   1. Smooth Scrolling Navigation
   Intercepts clicks on any in-page anchor link (nav links +
   the hero "View Projects" button) and scrolls to the target
   section manually, offsetting for the sticky header height
   so section titles aren't hidden behind the navbar.
   --------------------------------------------------------- */
function initSmoothScroll() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    const header = document.querySelector('header');

    anchorLinks.forEach((link) => {
        link.addEventListener('click', (event) => {
            const targetId = link.getAttribute('href').slice(1);
            const targetEl = document.getElementById(targetId);
            if (!targetEl) return;

            event.preventDefault();
            const headerOffset = header.offsetHeight;
            const targetPosition =
                targetEl.getBoundingClientRect().top + window.pageYOffset - headerOffset;

            window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        });
    });
}

/* ---------------------------------------------------------
   2. Highlight Active Navigation Link While Scrolling
   Uses IntersectionObserver to detect which section currently
   crosses the vertical center of the viewport, then toggles
   an "active" class on the matching nav link.
   --------------------------------------------------------- */
function initActiveNavHighlight() {
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const activeId = entry.target.getAttribute('id');

                navLinks.forEach((link) => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
                });
            });
        },
        { rootMargin: '-50% 0px -50% 0px', threshold: 0 } // a thin line at viewport's vertical center
    );

    sections.forEach((section) => observer.observe(section));
}

/* ---------------------------------------------------------
   3. Navbar Appearance Change on Scroll
   Adds a "scrolled" class to the header once the user scrolls
   past a small threshold, so CSS can shrink it / add a shadow.
   --------------------------------------------------------- */
function initNavbarScrollEffect() {
    const header = document.querySelector('header');
    const SCROLL_THRESHOLD = 40;

    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > SCROLL_THRESHOLD);
    });
}

/* ---------------------------------------------------------
   4. Back-to-Top Button
   The button doesn't exist in the HTML, so it's created here
   and appended to the page. It fades in after the user scrolls
   down, and scrolls smoothly back to the top when clicked.
   --------------------------------------------------------- */
function initBackToTopButton() {
    const button = document.createElement('button');
    button.id = 'back-to-top';
    button.type = 'button';
    button.setAttribute('aria-label', 'Back to top');
    button.textContent = '↑';
    document.body.appendChild(button);

    const SHOW_AFTER = 400;
    window.addEventListener('scroll', () => {
        button.classList.toggle('show', window.scrollY > SHOW_AFTER);
    });

    button.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* ---------------------------------------------------------
   5. Typing Animation for the Hero Subtitle
   Grabs the subtitle text, clears it, then "types" it back in
   one character at a time using setTimeout. A blinking cursor
   (styled in CSS) is shown only while typing is in progress.
   --------------------------------------------------------- */
function initTypingAnimation() {
    const subtitle = document.querySelector('#home p');
    if (!subtitle) return;

    const fullText = subtitle.textContent.trim();
    const TYPING_SPEED_MS = 45;
    let charIndex = 0;

    subtitle.textContent = '';
    subtitle.classList.add('typing-cursor');

    function typeNextChar() {
        if (charIndex < fullText.length) {
            subtitle.textContent += fullText.charAt(charIndex);
            charIndex++;
            setTimeout(typeNextChar, TYPING_SPEED_MS);
        } else {
            subtitle.classList.remove('typing-cursor');
        }
    }

    typeNextChar();
}

/* ---------------------------------------------------------
   6. Fade-In Animation When Sections Enter the Viewport
   Tags every top-level section with a "fade-in" class (styled
   as invisible + shifted down in CSS), then uses
   IntersectionObserver to add "visible" once each section
   scrolls into view. Each section only animates once.
   --------------------------------------------------------- */
function initScrollFadeIn() {
    const sections = document.querySelectorAll('main section');
    sections.forEach((section) => section.classList.add('fade-in'));

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    obs.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15 }
    );

    sections.forEach((section) => observer.observe(section));
}

/* ---------------------------------------------------------
   7. Contact Form Validation
   Validates name, email, and message fields on blur/input and
   on submit. Error messages and a status message are created
   dynamically (not present in the HTML) and inserted next to
   their fields. Prevents submission until all fields are valid.
   --------------------------------------------------------- */
function initContactFormValidation() {
    const form = document.querySelector('#contact form');
    if (!form) return;

    const nameInput = form.querySelector('#name');
    const emailInput = form.querySelector('#email');
    const messageInput = form.querySelector('#message');
    const fields = [nameInput, emailInput, messageInput];

    // Turn off the browser's built-in "required" popups so our own
    // error messages are what the user sees.
    form.noValidate = true;

    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Create one error <span> after each field.
    fields.forEach((field) => {
        const error = document.createElement('span');
        error.className = 'form-error';
        field.insertAdjacentElement('afterend', error);
    });

    // Create a status message shown after submission attempts.
    const statusMessage = document.createElement('p');
    statusMessage.className = 'form-status';
    form.appendChild(statusMessage);

    function showError(field, message) {
        field.nextElementSibling.textContent = message;
        field.classList.add('invalid');
    }

    function clearError(field) {
        field.nextElementSibling.textContent = '';
        field.classList.remove('invalid');
    }

    function validateField(field) {
        const value = field.value.trim();

        if (field === nameInput && value.length < 2) {
            showError(field, 'Please enter your name (at least 2 characters).');
            return false;
        }
        if (field === emailInput && !EMAIL_PATTERN.test(value)) {
            showError(field, 'Please enter a valid email address.');
            return false;
        }
        if (field === messageInput && value.length < 10) {
            showError(field, 'Message should be at least 10 characters.');
            return false;
        }

        clearError(field);
        return true;
    }

    fields.forEach((field) => {
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => {
            if (field.classList.contains('invalid')) validateField(field);
        });
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const allValid = fields.map(validateField).every(Boolean);

        if (allValid) {
            statusMessage.textContent = 'Thanks! Your message has been sent.';
            statusMessage.classList.add('success');
            form.reset();
        } else {
            statusMessage.textContent = 'Please fix the errors above and try again.';
            statusMessage.classList.remove('success');
        }
    });
}

/* ---------------------------------------------------------
   Init — run every feature once the DOM is ready
   --------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
    initSmoothScroll();
    initActiveNavHighlight();
    initNavbarScrollEffect();
    initBackToTopButton();
    initTypingAnimation();
    initScrollFadeIn();
    initContactFormValidation();
});
