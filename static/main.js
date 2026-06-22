document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const refreshBtn = document.getElementById('refresh-btn');
  const feedContainer = document.getElementById('feed-container');
  const loadingState = document.getElementById('loading-state');
  const errorState = document.getElementById('error-state');
  const errorMessage = document.getElementById('error-message');
  const retryBtn = document.getElementById('retry-btn');
  const emptyState = document.getElementById('empty-state');
  const filterPills = document.querySelectorAll('.pill');
  const searchInput = document.getElementById('search-input');
  
  // Tweet Modal DOM Elements
  const tweetModal = document.getElementById('tweet-modal');
  const tweetTextarea = document.getElementById('tweet-textarea');
  const tweetUrlDisplay = document.getElementById('tweet-url-display');
  const charCount = document.getElementById('char-count');
  const charCountWrapper = document.querySelector('.char-count-wrapper');
  const shareTweetBtn = document.getElementById('share-tweet-btn');
  const cancelTweetBtn = document.getElementById('cancel-tweet-btn');
  const closeModalBtn = document.getElementById('close-modal-btn');

  // Application State
  let releaseNotes = [];
  let activeFilter = 'all';
  let activeSearch = '';
  let selectedUpdate = null;

  // Initialize App
  fetchReleaseNotes();

  // Refresh feed event
  refreshBtn.addEventListener('click', fetchReleaseNotes);
  retryBtn.addEventListener('click', fetchReleaseNotes);

  // Filter selection events
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeFilter = pill.dataset.filter;
      applyFiltersAndSearch();
    });
  });

  // Search input events
  searchInput.addEventListener('input', (e) => {
    activeSearch = e.target.value.toLowerCase().trim();
    applyFiltersAndSearch();
  });

  // Fetch release notes from backend
  async function fetchReleaseNotes() {
    // Show loading state
    refreshBtn.classList.add('loading');
    loadingState.classList.remove('hidden');
    feedContainer.classList.add('hidden');
    errorState.classList.add('hidden');
    emptyState.classList.add('hidden');

    try {
      const response = await fetch('/api/release-notes');
      const data = await response.json();
      
      if (data.success) {
        releaseNotes = data.entries;
        renderFeed();
      } else {
        showError(data.error || 'Server encountered an error parsing the feed.');
      }
    } catch (err) {
      showError('Failed to establish connection to local backend.');
    } finally {
      refreshBtn.classList.remove('loading');
      loadingState.classList.add('hidden');
    }
  }

  function showError(msg) {
    errorMessage.textContent = msg;
    errorState.classList.remove('hidden');
    feedContainer.classList.add('hidden');
    emptyState.classList.add('hidden');
  }

  // Render feed to the DOM
  function renderFeed() {
    feedContainer.innerHTML = '';
    
    if (releaseNotes.length === 0) {
      showError('The BigQuery releases feed is currently empty.');
      return;
    }

    errorState.classList.add('hidden');
    feedContainer.classList.remove('hidden');

    releaseNotes.forEach((entry, entryIdx) => {
      const card = document.createElement('article');
      card.className = 'feed-card';
      card.style.animationDelay = `${entryIdx * 0.08}s`;
      
      // Card Inner structure
      const inner = document.createElement('div');
      inner.className = 'card-inner glass';
      
      // Header for date
      const dateBadge = document.createElement('div');
      dateBadge.className = 'card-date-badge';
      dateBadge.innerHTML = `
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/>
        </svg>
        <span>${entry.date}</span>
      `;
      inner.appendChild(dateBadge);

      // Sub updates list
      const updatesList = document.createElement('div');
      updatesList.className = 'card-updates-list';

      entry.sub_updates.forEach(sub => {
        const item = document.createElement('div');
        item.className = 'sub-update-item';
        item.dataset.type = sub.type.toLowerCase();
        
        // Dynamic border color based on type
        const colorVar = `var(--color-${sub.type.toLowerCase()})`;
        item.style.setProperty('--border-color', colorVar);

        // Sub update header
        const header = document.createElement('div');
        header.className = 'sub-update-header';
        
        const badge = document.createElement('span');
        badge.className = `badge badge-${sub.type.toLowerCase()}`;
        badge.textContent = sub.type;
        header.appendChild(badge);

        // Body
        const body = document.createElement('div');
        body.className = 'sub-update-body';
        body.innerHTML = sub.html;

        // Action Buttons (Tweet button)
        const actions = document.createElement('div');
        actions.className = 'sub-update-actions';

        const tweetBtn = document.createElement('button');
        tweetBtn.className = 'btn-share-icon';
        tweetBtn.innerHTML = `
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
          <span>Tweet this</span>
        `;
        
        tweetBtn.addEventListener('click', () => {
          openTweetModal(sub, entry.date);
        });

        actions.appendChild(tweetBtn);

        // Assemble sub-update item
        item.appendChild(header);
        item.appendChild(body);
        item.appendChild(actions);

        updatesList.appendChild(item);
      });

      inner.appendChild(updatesList);
      card.appendChild(inner);
      feedContainer.appendChild(card);
    });

    applyFiltersAndSearch();
  }

  // Filter and search logic
  function applyFiltersAndSearch() {
    const cards = feedContainer.querySelectorAll('.feed-card');
    let visibleCardsCount = 0;

    cards.forEach(card => {
      const subItems = card.querySelectorAll('.sub-update-item');
      let visibleSubsCount = 0;

      subItems.forEach(item => {
        const type = item.dataset.type;
        const textContent = item.querySelector('.sub-update-body').textContent.toLowerCase();
        
        const matchesFilter = (activeFilter === 'all' || type === activeFilter);
        const matchesSearch = (activeSearch === '' || textContent.includes(activeSearch));

        if (matchesFilter && matchesSearch) {
          item.classList.remove('hidden');
          visibleSubsCount++;
        } else {
          item.classList.add('hidden');
        }
      });

      if (visibleSubsCount > 0) {
        card.classList.remove('hidden');
        visibleCardsCount++;
      } else {
        card.classList.add('hidden');
      }
    });

    if (visibleCardsCount === 0 && releaseNotes.length > 0) {
      emptyState.classList.remove('hidden');
      feedContainer.classList.add('hidden');
    } else if (releaseNotes.length > 0) {
      emptyState.classList.add('hidden');
      feedContainer.classList.remove('hidden');
    }
  }

  // Modal Composer controls
  function openTweetModal(subUpdate, date) {
    selectedUpdate = subUpdate;

    const typeLabel = subUpdate.type.charAt(0).toUpperCase() + subUpdate.type.slice(1);
    
    let textPreview = subUpdate.text;
    if (textPreview.length > 160) {
      textPreview = textPreview.substring(0, 157) + '...';
    }

    const defaultTweet = `New BigQuery ${typeLabel} (${date}): ${textPreview}`;
    
    tweetTextarea.value = defaultTweet;
    tweetUrlDisplay.textContent = subUpdate.link;

    updateCharCount();
    tweetModal.classList.remove('hidden');
    
    setTimeout(() => tweetTextarea.focus(), 100);
  }

  function closeTweetModal() {
    tweetModal.classList.add('hidden');
    selectedUpdate = null;
  }

  function updateCharCount() {
    const textLen = tweetTextarea.value.length;
    const totalCount = textLen;
    
    charCount.textContent = totalCount;

    if (totalCount > 280) {
      charCountWrapper.className = 'char-count-wrapper danger';
      shareTweetBtn.disabled = true;
      shareTweetBtn.style.opacity = '0.5';
      shareTweetBtn.style.pointerEvents = 'none';
    } else if (totalCount > 240) {
      charCountWrapper.className = 'char-count-wrapper warning';
      shareTweetBtn.disabled = false;
      shareTweetBtn.style.opacity = '1';
      shareTweetBtn.style.pointerEvents = 'all';
    } else {
      charCountWrapper.className = 'char-count-wrapper';
      shareTweetBtn.disabled = false;
      shareTweetBtn.style.opacity = '1';
      shareTweetBtn.style.pointerEvents = 'all';
    }
  }

  tweetTextarea.addEventListener('input', updateCharCount);

  shareTweetBtn.addEventListener('click', () => {
    if (!selectedUpdate) return;

    const tweetText = tweetTextarea.value;
    const tweetUrl = selectedUpdate.link;

    const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(tweetUrl)}`;
    
    window.open(shareUrl, '_blank');
    closeTweetModal();
  });

  cancelTweetBtn.addEventListener('click', closeTweetModal);
  closeModalBtn.addEventListener('click', closeTweetModal);

  tweetModal.addEventListener('click', (e) => {
    if (e.target === tweetModal) {
      closeTweetModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !tweetModal.classList.contains('hidden')) {
      closeTweetModal();
    }
  });
});
