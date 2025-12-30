// Admin Dashboard JavaScript

document.addEventListener('DOMContentLoaded', function() {
  // User search functionality
  const userSearch = document.getElementById('user-search');
  const userRows = document.querySelectorAll('[data-user-row]');
  const userCount = document.getElementById('user-count');
  
  if (userSearch) {
    userSearch.addEventListener('input', function(e) {
      const searchTerm = e.target.value.toLowerCase().trim();
      let visibleCount = 0;
      
      userRows.forEach(row => {
        const searchText = row.getAttribute('data-user-search') || '';
        if (searchText.includes(searchTerm)) {
          row.style.display = '';
          visibleCount++;
        } else {
          row.style.display = 'none';
        }
      });
      
      if (userCount) {
        userCount.textContent = `${visibleCount} user${visibleCount !== 1 ? 's' : ''}`;
      }
    });
  }
  
  // Detail panel toggle
  const detailButtons = document.querySelectorAll('[data-detail-target]');
  const detailPanels = document.querySelectorAll('[data-user-detail]');
  const closeButtons = document.querySelectorAll('[data-close-detail]');
  
  detailButtons.forEach(button => {
    button.addEventListener('click', function() {
      const targetId = this.getAttribute('data-detail-target');
      const targetPanel = document.getElementById(targetId);
      
      if (targetPanel) {
        // Close all other panels
        detailPanels.forEach(panel => {
          if (panel.id !== targetId) {
            panel.hidden = true;
            panel.setAttribute('aria-expanded', 'false');
          }
        });
        
        // Toggle current panel
        const isHidden = targetPanel.hidden;
        targetPanel.hidden = !isHidden;
        targetPanel.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
        
        // Update button text
        if (isHidden) {
          this.textContent = 'Hide';
        } else {
          this.textContent = 'View';
        }
        
        // Scroll to panel if opening
        if (isHidden) {
          setTimeout(() => {
            targetPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 100);
        }
      }
    });
  });
  
  // Close detail panels
  closeButtons.forEach(button => {
    button.addEventListener('click', function() {
      const panel = this.closest('[data-user-detail]');
      if (panel) {
        panel.hidden = true;
        panel.setAttribute('aria-expanded', 'false');
        
        // Reset button text
        const targetId = panel.id;
        const viewButton = document.querySelector(`[data-detail-target="${targetId}"]`);
        if (viewButton) {
          viewButton.textContent = 'View';
        }
      }
    });
  });
  
  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href !== '#') {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });
  
  // Add loading states to buttons
  document.querySelectorAll('.btn').forEach(button => {
    if (button.type === 'submit' || button.getAttribute('type') === 'submit') {
      button.addEventListener('click', function() {
        if (!this.disabled) {
          this.style.opacity = '0.7';
          this.style.cursor = 'wait';
        }
      });
    }
  });
  
  // Keyboard navigation for detail panels
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      detailPanels.forEach(panel => {
        if (!panel.hidden) {
          panel.hidden = true;
          panel.setAttribute('aria-expanded', 'false');
          
          const targetId = panel.id;
          const viewButton = document.querySelector(`[data-detail-target="${targetId}"]`);
          if (viewButton) {
            viewButton.textContent = 'View';
          }
        }
      });
    }
  });
  
  // Add animation on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOptions);
  
  // Observe summary cards and panels
  document.querySelectorAll('.summary-card, .panel').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
  
  // Initialize visible elements
  document.querySelectorAll('.summary-card, .panel').forEach((el, index) => {
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, index * 100);
  });
});
