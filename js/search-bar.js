// Search Bar Functionality
document.addEventListener('DOMContentLoaded', function() {
    const searchBar = document.querySelector('.search-bar input');
    const searchIcon = document.querySelector('.search-bar i');
    
    if (searchBar) {
        // Focus effect
        searchBar.addEventListener('focus', function() {
            if (searchIcon) {
                searchIcon.style.color = '#64748b';
                searchIcon.style.transform = 'translateY(-50%) scale(1.05)';
            }
        });
        
        // Blur effect
        searchBar.addEventListener('blur', function() {
            if (searchIcon) {
                searchIcon.style.color = '#94a3b8';
                searchIcon.style.transform = 'translateY(-50%) scale(1)';
            }
        });
        
        // Search functionality
        searchBar.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            performSearch(searchTerm);
        });
        
        // Enter key search
        searchBar.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const searchTerm = e.target.value.toLowerCase();
                performSearch(searchTerm);
            }
        });
    }
});

// Global search function
function performSearch(searchTerm) {
    // This function can be customized based on the current page
    console.log('Searching for:', searchTerm);
    
    // Example: Search in current page content
    const searchableElements = document.querySelectorAll('[data-searchable]');
    searchableElements.forEach(element => {
        const text = element.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            element.style.display = '';
            element.style.backgroundColor = 'rgba(59, 130, 246, 0.1)';
        } else if (searchTerm.length > 0) {
            element.style.display = 'none';
        } else {
            element.style.display = '';
            element.style.backgroundColor = '';
        }
    });
}

// Clear search
function clearSearch() {
    const searchBar = document.querySelector('.search-bar input');
    if (searchBar) {
        searchBar.value = '';
        performSearch('');
    }
} 