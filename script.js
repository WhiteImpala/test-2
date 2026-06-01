// Mobile Navigation Toggle
document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      
      // Animate burger menu
      const spans = menuToggle.querySelectorAll('span');
      if (navLinks.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(6px, -6px)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        const spans = menuToggle.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      });
    });
  }

  // Scroll Progress & Scroll-Spy Navigation
  window.addEventListener('scroll', () => {
    // Update scroll progress bar if it exists
    const progressBar = document.querySelector('.lumina-scroll-progress-bar');
    if (progressBar) {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
      progressBar.style.width = scrolled + '%';
    }

    // Scroll-Spy Link Highlighting
    const sections = document.querySelectorAll('section, header, footer, [id]');
    const navItems = document.querySelectorAll('.nav-links a, .nav-menu a, nav a');
    let currentId = '';
    const scrollPos = window.pageYOffset || document.documentElement.scrollTop;

    sections.forEach(section => {
      const sectionTop = section.offsetTop - 150;
      const sectionHeight = section.clientHeight;
      const id = section.getAttribute('id');
      if (id && scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        currentId = id;
      }
    });

    if (currentId) {
      navItems.forEach(item => {
        item.classList.remove('active');
        const href = item.getAttribute('href');
        if (href && (href === `#${currentId}` || href.endsWith(`#${currentId}`))) {
          item.classList.add('active');
        }
      });
    }
  });

  // Viewport Scroll Animations Trigger
  const scrollAnimObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('lumina-animated');
        scrollAnimObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  
  document.querySelectorAll('.lumina-scroll-animate').forEach(el => {
    scrollAnimObserver.observe(el);
  });
});

// Slider Carousel Interactivity
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.slider-btn');
  if (!btn) return;
  
  const slider = btn.closest('.lumina-slider');
  if (!slider) return;
  
  const container = slider.querySelector('.lumina-slides-container');
  if (!container) return;
  
  const slides = slider.querySelectorAll('.lumina-slide');
  const count = slides.length;
  if (count === 0) return;
  
  let activeIndex = parseInt(slider.getAttribute('data-active-slide') || '0');
  
  if (btn.classList.contains('prev-btn')) {
    activeIndex = (activeIndex - 1 + count) % count;
  } else {
    activeIndex = (activeIndex + 1) % count;
  }
  
  slider.setAttribute('data-active-slide', activeIndex);
  container.style.transform = `translateX(-${(activeIndex * 100) / count}%)`;
});

// Form Submissions Interceptor
document.addEventListener('submit', async (e) => {
  const form = e.target.closest('form');
  if (!form) return;
  
  if (form.action.includes('/submit-form') || form.classList.contains('lumina-form')) {
    e.preventDefault();
    
    const submitBtn = form.querySelector('[type="submit"]') || form.querySelector('button');
    const originalBtnText = submitBtn ? submitBtn.innerText : 'Submit';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerText = 'Sending...';
    }

    const formData = new FormData(form);
    const data = {};
    formData.forEach((val, key) => {
      data[key] = val;
    });
    const webhookUrl = form.getAttribute('data-webhook-url');
    if (webhookUrl) {
      data._webhookUrl = webhookUrl;
    }

    let actionUrl = form.getAttribute('action') || '';
    if (!actionUrl || actionUrl === '#' || actionUrl.startsWith('/api/projects/untitled') || actionUrl.includes('PROJECT_ID')) {
      const pathParts = window.location.pathname.split('/');
      const projIdx = pathParts.indexOf('projects');
      if (projIdx !== -1 && pathParts[projIdx + 1]) {
        const projId = pathParts[projIdx + 1];
        actionUrl = `/api/projects/${projId}/submit-form`;
      } else {
        actionUrl = '/api/projects/preview/submit-form';
      }
    }

    try {
      const response = await fetch(actionUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      const result = await response.json();
      if (result.success) {
        alert('Success! Your response has been recorded.');
        form.reset();
      } else {
        alert('Error: ' + result.error);
      }
    } catch (error) {
      console.error('Submission failed:', error);
      alert('Form submission failed. Please try again.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = originalBtnText;
      }
    }
  }
});

// Theme Toggle Interactivity
document.addEventListener('click', (e) => {
  const toggle = e.target.closest('.theme-toggle');
  if (!toggle) return;
  
  const isDark = document.body.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  
  // Update toggle labels/icons if they exist
  const icon = toggle.querySelector('.toggle-icon');
  const label = toggle.querySelector('.toggle-label');
  
  if (icon) icon.innerText = isDark ? '☀️' : '🌙';
  if (label) {
    if (label.innerText === 'Dark Mode' || label.innerText === 'Light Mode') {
      label.innerText = isDark ? 'Light Mode' : 'Dark Mode';
    } else if (label.innerText === 'الوضع الداكن' || label.innerText === 'الوضع الفاتح') {
      label.innerText = isDark ? 'الوضع الفاتح' : 'الوضع الداكن';
    }
  }
});

// Load saved theme on startup
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
  document.body.classList.add('dark');
  document.querySelectorAll('.theme-toggle').forEach(toggle => {
    const icon = toggle.querySelector('.toggle-icon');
    const label = toggle.querySelector('.toggle-label');
    if (icon) icon.innerText = '☀️';
    if (label) {
      if (label.innerText === 'Dark Mode') label.innerText = 'Light Mode';
      else if (label.innerText === 'الوضع الداكن') label.innerText = 'الوضع الفاتح';
    }
  });
}

// Accordion Interactivity
document.addEventListener('click', (e) => {
  const header = e.target.closest('.lumina-accordion-header');
  if (!header) return;
  
  const item = header.closest('.lumina-accordion-item');
  if (!item) return;
  
  const content = item.querySelector('.lumina-accordion-content');
  if (!content) return;
  
  const icon = header.querySelector('.accordion-icon');
  const isOpen = content.style.maxHeight && content.style.maxHeight !== '0px';
  
  // Close other items in the same accordion container
  const accordion = header.closest('.lumina-accordion');
  if (accordion) {
    accordion.querySelectorAll('.lumina-accordion-content').forEach(c => {
      c.style.maxHeight = '0px';
    });
    accordion.querySelectorAll('.accordion-icon').forEach(i => {
      i.style.transform = 'rotate(0deg)';
    });
  }
  
  if (!isOpen) {
    content.style.maxHeight = content.scrollHeight + 'px';
    if (icon) icon.style.transform = 'rotate(180deg)';
  } else {
    content.style.maxHeight = '0px';
    if (icon) icon.style.transform = 'rotate(0deg)';
  }
});

