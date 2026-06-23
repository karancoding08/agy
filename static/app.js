/**
 * BigQuery Release Notes Explorer Frontend
 * Interactive features, searching, filtering, and Twitter intent generation.
 */

document.addEventListener('DOMContentLoaded', () => {
    // State management
    let releaseNotesData = [];
    let activeFilter = 'all';
    let searchQuery = '';
    let selectedUpdateId = null; // format: 'dateIndex-updateIndex'

    // DOM Elements
    const timelineContainer = document.getElementById('notes-timeline');
    const loadingState = document.getElementById('loading-state');
    const errorState = document.getElementById('error-state');
    const errorMessage = document.getElementById('error-message');
    const emptyState = document.getElementById('empty-state');
    const btnRefresh = document.getElementById('btn-refresh');
    const btnRetry = document.getElementById('btn-retry');
    const spinnerIcon = document.getElementById('spinner-icon');
    const searchInput = document.getElementById('search-input');
    const feedMetaInfo = document.getElementById('feed-meta-info');
    const cacheStatusText = document.getElementById('cache-status-text');
    
    // Filter Chip Elements
    const btnAllNotes = document.getElementById('btn-all-notes');
    const filterChips = document.querySelectorAll('.filter-chip');

    // Tweet Composer Elements
    const tweetTextarea = document.getElementById('tweet-textarea');
    const charCounter = document.getElementById('char-counter');
    const charProgressRing = document.getElementById('char-progress-ring');
    const btnShareTweet = document.getElementById('btn-share-tweet');
    const tweetPreviewLinkCard = document.getElementById('tweet-preview-link-card');
    const previewCardTitle = document.getElementById('preview-card-title');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    // Circular Progress Ring Settings
    const ringRadius = 9;
    const ringCircumference = 2 * Math.PI * ringRadius;
    if (charProgressRing) {
        charProgressRing.style.strokeDasharray = `${ringCircumference} ${ringCircumference}`;
        charProgressRing.style.strokeDashoffset = ringCircumference;
    }

    // Initialize application
    fetchReleaseNotes(false);

    // Event Listeners
    btnRefresh.addEventListener('click', () => fetchReleaseNotes(true));
    btnRetry.addEventListener('click', () => fetchReleaseNotes(true));
    
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        renderTimeline();
    });

    // Navigation and Filters
    btnAllNotes.addEventListener('click', () => {
        btnAllNotes.classList.add('active');
        filterChips.forEach(chip => chip.classList.remove('active'));
        activeFilter = 'all';
        renderTimeline();
    });

    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            btnAllNotes.classList.remove('active');
            filterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            activeFilter = chip.getAttribute('data-type');
            renderTimeline();
        });
    });

    // Tweet Character Counter and Progress
    tweetTextarea.addEventListener('input', updateCharCounter);

    // Share Tweet click handler
    btnShareTweet.addEventListener('click', () => {
        const text = encodeURIComponent(tweetTextarea.value);
        const url = `https://twitter.com/intent/tweet?text=${text}`;
        window.open(url, '_blank');
        showToast('Redirected to Twitter/X sharing intent!');
    });

    /**
     * Fetches release notes from Flask API
     */
    async function fetchReleaseNotes(forceRefresh = false) {
        showLoading(true);
        if (forceRefresh) {
            spinnerIcon.classList.add('spinning');
            btnRefresh.disabled = true;
        }

        try {
            const response = await fetch(`/api/release-notes?refresh=${forceRefresh}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            
            if (data.success) {
                releaseNotesData = data.entries;
                updateCacheStatus(data.source);
                renderTimeline();
            } else {
                throw new Error(data.error || 'Unknown parsing error occurred.');
            }
        } catch (error) {
            console.error('Error fetching release notes:', error);
            showError(error.message);
        } finally {
            showLoading(false);
            if (forceRefresh) {
                spinnerIcon.classList.remove('spinning');
                btnRefresh.disabled = false;
            }
        }
    }

    /**
     * Updates the connection/cache status in the sidebar
     */
    function updateCacheStatus(source) {
        const indicator = document.querySelector('.status-indicator');
        indicator.className = 'status-indicator'; // Reset class
        
        if (source === 'fresh') {
            indicator.classList.add('online');
            cacheStatusText.textContent = 'Live Feed (Synced)';
            showToast('Feed successfully updated from Google Cloud!');
        } else if (source === 'cache') {
            indicator.classList.add('online');
            cacheStatusText.textContent = 'Cached (Up to date)';
        } else {
            indicator.classList.add('syncing');
            cacheStatusText.textContent = 'Fallback Cache (Offline)';
            showToast('Network error. Loaded fallback cache.', true);
        }
    }

    /**
     * Shows/hides loading state
     */
    function showLoading(isLoading) {
        if (isLoading) {
            loadingState.classList.remove('hidden');
            errorState.classList.add('hidden');
            timelineContainer.classList.add('hidden');
            emptyState.classList.add('hidden');
        } else {
            loadingState.classList.add('hidden');
        }
    }

    /**
     * Shows error state
     */
    function showError(messageText) {
        errorMessage.textContent = messageText;
        errorState.classList.remove('hidden');
        timelineContainer.classList.add('hidden');
        emptyState.classList.add('hidden');
        feedMetaInfo.textContent = 'Error occurred';
    }

    /**
     * Renders release notes list to the DOM based on filters and search queries
     */
    function renderTimeline() {
        timelineContainer.innerHTML = '';
        timelineContainer.classList.remove('hidden');
        errorState.classList.add('hidden');
        emptyState.classList.add('hidden');

        let totalUpdatesCount = 0;
        let visibleUpdatesCount = 0;

        releaseNotesData.forEach((dayEntry, dateIndex) => {
            const date = dayEntry.date;
            const link = dayEntry.link;
            
            // Filter updates for this specific day
            const filteredUpdates = dayEntry.updates.filter(update => {
                totalUpdatesCount++;
                
                // 1. Category Filter
                const matchesCategory = activeFilter === 'all' || 
                                       update.type.toLowerCase() === activeFilter;
                                       
                // 2. Search query filter
                const matchesSearch = searchQuery === '' || 
                                      update.text.toLowerCase().includes(searchQuery) ||
                                      update.type.toLowerCase().includes(searchQuery) ||
                                      date.toLowerCase().includes(searchQuery);
                                      
                return matchesCategory && matchesSearch;
            });

            if (filteredUpdates.length === 0) return;

            visibleUpdatesCount += filteredUpdates.length;

            // Create Day Container
            const dayBlock = document.createElement('div');
            dayBlock.className = 'day-block';

            // Create Day Header
            const dayHeader = document.createElement('div');
            dayHeader.className = 'day-date';
            dayHeader.innerHTML = `
                <span>${date}</span>
                ${link ? `<a href="${link}" target="_blank" class="date-link" title="Open source documentation release notes"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}
            `;
            dayBlock.appendChild(dayHeader);

            // Create Updates Container for the day
            const updatesContainer = document.createElement('div');
            updatesContainer.className = 'day-updates-container';

            filteredUpdates.forEach((update, updateIndex) => {
                const updateId = `${dateIndex}-${updateIndex}`;
                const updateCard = document.createElement('article');
                updateCard.className = `update-card type-${update.type.toLowerCase()}`;
                if (selectedUpdateId === updateId) {
                    updateCard.classList.add('selected');
                }

                updateCard.innerHTML = `
                    <div class="update-card-header">
                        <span class="badge ${update.type.toLowerCase()}">${update.type}</span>
                        <div class="update-actions">
                            <button class="action-icon-btn tweet-btn" title="Compose Tweet for this update">
                                <i class="fa-brands fa-x-twitter"></i>
                            </button>
                            <button class="action-icon-btn copy-btn" title="Copy update content to clipboard">
                                <i class="fa-regular fa-copy"></i>
                            </button>
                        </div>
                    </div>
                    <div class="update-card-body">
                        ${update.html}
                    </div>
                `;

                // Add Card click handler to select
                updateCard.addEventListener('click', (e) => {
                    // Prevent select logic if clicking on internal action buttons
                    if (e.target.closest('.action-icon-btn')) return;
                    selectUpdate(updateId, date, update.type, update.text, link);
                });

                // Add direct action listeners
                const tweetBtn = updateCard.querySelector('.tweet-btn');
                tweetBtn.addEventListener('click', () => {
                    selectUpdate(updateId, date, update.type, update.text, link);
                    tweetTextarea.focus();
                });

                const copyBtn = updateCard.querySelector('.copy-btn');
                copyBtn.addEventListener('click', () => {
                    navigator.clipboard.writeText(`BigQuery ${update.type} (${date}): ${update.text}`);
                    showToast('Copied content to clipboard!');
                });

                updatesContainer.appendChild(updateCard);
            });

            dayBlock.appendChild(updatesContainer);
            timelineContainer.appendChild(dayBlock);
        });

        // Update statistics metadata
        if (visibleUpdatesCount === 0) {
            timelineContainer.classList.add('hidden');
            emptyState.classList.remove('hidden');
            feedMetaInfo.textContent = `Showing 0 of ${totalUpdatesCount} updates`;
        } else {
            feedMetaInfo.textContent = `Showing ${visibleUpdatesCount} of ${totalUpdatesCount} updates`;
        }
    }

    /**
     * Selection handler for an update card. 
     * Auto-populates and structures a high-converting Tweet text.
     */
    function selectUpdate(updateId, date, type, text, link) {
        selectedUpdateId = updateId;
        
        // Remove select class from all cards and add to selected
        document.querySelectorAll('.update-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        // Re-render selection (or directly find element)
        renderTimeline();

        // 140 character limit is old, X has 280 character limit
        const header = `BigQuery ${type} (${date}):\n`;
        const footer = `\n\nRead details: ${link}\n#BigQuery #GoogleCloud`;
        
        const maxTweetLen = 280;
        const metadataLen = header.length + footer.length;
        const availableTextLen = maxTweetLen - metadataLen;

        let cleanTextBody = text;
        if (cleanTextBody.length > availableTextLen) {
            cleanTextBody = cleanTextBody.substring(0, availableTextLen - 3) + '...';
        }

        // Populate textarea
        tweetTextarea.value = `${header}${cleanTextBody}${footer}`;
        updateCharCounter();

        // Update preview link card
        tweetPreviewLinkCard.classList.remove('hidden');
        previewCardTitle.textContent = `BigQuery Updates — ${date}`;
    }

    /**
     * Character counter logic for X
     */
    function updateCharCounter() {
        const text = tweetTextarea.value;
        const length = text.length;
        const limit = 280;
        const remaining = limit - length;

        charCounter.textContent = remaining;

        // Visual alerts based on lengths
        if (remaining <= 0) {
            charCounter.className = 'danger';
            btnShareTweet.disabled = true;
        } else if (remaining <= 30) {
            charCounter.className = 'warning';
            btnShareTweet.disabled = false;
        } else {
            charCounter.className = '';
            btnShareTweet.disabled = length === 0;
        }

        // Update progress ring stroke dash offset
        if (charProgressRing) {
            const percentage = Math.min(length / limit, 1);
            const offset = ringCircumference - (percentage * ringCircumference);
            charProgressRing.style.strokeDashoffset = offset;

            // Change circle color
            if (remaining <= 0) {
                charProgressRing.style.stroke = 'var(--color-breaking)';
            } else if (remaining <= 30) {
                charProgressRing.style.stroke = 'var(--color-announcement)';
            } else {
                charProgressRing.style.stroke = 'var(--primary)';
            }
        }
    }

    /**
     * Shows a beautiful temporary Toast Notification
     */
    function showToast(messageText, isError = false) {
        toastMessage.textContent = messageText;
        const icon = toast.querySelector('.toast-icon');
        
        if (isError) {
            toast.style.borderColor = 'var(--color-breaking)';
            icon.className = 'fa-solid fa-triangle-exclamation toast-icon';
            icon.style.color = 'var(--color-breaking)';
        } else {
            toast.style.borderColor = 'var(--primary)';
            icon.className = 'fa-solid fa-check-circle toast-icon';
            icon.style.color = 'var(--color-feature)';
        }

        toast.classList.remove('hidden');
        
        // Auto hide after 3 seconds
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }
});
