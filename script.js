// GitHub Profile Fetcher JavaScript
class GitHubProfileFetcher {
    constructor() {
        this.currentUser = null;
        this.initializeElements();
        this.attachEventListeners();
    }

    initializeElements() {
        // Input elements
        this.usernameInput = document.getElementById('username-input');
        this.searchBtn = document.getElementById('search-btn');
        
        // State elements
        this.loading = document.getElementById('loading');
        this.error = document.getElementById('error');
        this.profileContainer = document.getElementById('profile-container');
        
        // Profile elements
        this.avatar = document.getElementById('avatar');
        this.name = document.getElementById('name');
        this.username = document.getElementById('username');
        this.bio = document.getElementById('bio');
        this.followers = document.getElementById('followers');
        this.following = document.getElementById('following');
        this.repos = document.getElementById('repos');
        this.githubLink = document.getElementById('github-link');
        
        // Detail elements
        this.location = document.getElementById('location');
        this.website = document.getElementById('website');
        this.joinDate = document.getElementById('join-date');
        this.company = document.getElementById('company');
        
        // Repository elements
        this.repositories = document.getElementById('repositories');
        this.refreshRepos = document.getElementById('refresh-repos');
        
        // Action elements
        this.retryBtn = document.getElementById('retry-btn');
        
        // Suggestion elements
        this.suggestionBtns = document.querySelectorAll('.suggestion-btn');
        this.userCards = document.querySelectorAll('.user-card');
    }

    attachEventListeners() {
        // Search functionality
        this.searchBtn.addEventListener('click', () => this.searchProfile());
        this.usernameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchProfile();
            }
        });

        // Suggestion buttons
        this.suggestionBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const username = btn.dataset.username;
                this.usernameInput.value = username;
                this.searchProfile();
            });
        });

        // Popular user cards
        this.userCards.forEach(card => {
            card.addEventListener('click', () => {
                const username = card.dataset.username;
                this.usernameInput.value = username;
                this.searchProfile();
            });
        });

        // Action buttons
        this.retryBtn.addEventListener('click', () => this.searchProfile());
        this.refreshRepos.addEventListener('click', () => this.loadRepositories());
    }

    async searchProfile() {
        const username = this.usernameInput.value.trim();
        
        if (!username) {
            this.showError('Please enter a username');
            return;
        }

        this.showLoading();
        
        try {
            const profile = await this.fetchUserProfile(username);
            const repositories = await this.fetchUserRepositories(username);
            
            this.currentUser = { ...profile, repositories };
            this.displayProfile(profile);
            this.displayRepositories(repositories);
            this.showProfile();
            
        } catch (error) {
            console.error('Error fetching profile:', error);
            this.showError('User not found or API error');
        }
    }

    async fetchUserProfile(username) {
        const response = await fetch(`https://api.github.com/users/${username}`);
        
        if (!response.ok) {
            throw new Error('User not found');
        }
        
        return await response.json();
    }

    async fetchUserRepositories(username) {
        const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`);
        
        if (!response.ok) {
            throw new Error('Repositories not found');
        }
        
        return await response.json();
    }

    displayProfile(profile) {
        // Basic info
        this.avatar.src = profile.avatar_url;
        this.avatar.alt = `${profile.login}'s avatar`;
        this.name.textContent = profile.name || profile.login;
        this.username.textContent = `@${profile.login}`;
        this.bio.textContent = profile.bio || 'No bio available';
        
        // Stats
        this.followers.textContent = this.formatNumber(profile.followers);
        this.following.textContent = this.formatNumber(profile.following);
        this.repos.textContent = this.formatNumber(profile.public_repos);
        
        // GitHub link
        this.githubLink.href = profile.html_url;
        
        // Details
        this.location.textContent = profile.location || 'Not specified';
        this.website.href = profile.blog || '#';
        this.website.textContent = profile.blog || 'Not specified';
        this.joinDate.textContent = this.formatDate(profile.created_at);
        this.company.textContent = profile.company || 'Not specified';
    }

    displayRepositories(repositories) {
        this.repositories.innerHTML = '';
        
        if (repositories.length === 0) {
            this.repositories.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">No repositories found</p>';
            return;
        }

        repositories.forEach(repo => {
            const repoCard = this.createRepositoryCard(repo);
            this.repositories.appendChild(repoCard);
        });
    }

    createRepositoryCard(repo) {
        const card = document.createElement('div');
        card.className = 'repository-card';
        
        const language = repo.language || 'Unknown';
        const languageColor = this.getLanguageColor(language);
        
        card.innerHTML = `
            <div class="repository-header">
                <a href="${repo.html_url}" target="_blank" class="repository-name">${repo.name}</a>
                <div class="repository-stats">
                    <span><i class="fas fa-star"></i> ${this.formatNumber(repo.stargazers_count)}</span>
                    <span><i class="fas fa-code-branch"></i> ${this.formatNumber(repo.forks_count)}</span>
                </div>
            </div>
            <p class="repository-description">${repo.description || 'No description available'}</p>
            <div class="repository-footer">
                <div class="repository-language">
                    <span class="language-dot" style="background-color: ${languageColor}"></span>
                    <span>${language}</span>
                </div>
                <span>Updated ${this.getRelativeTime(repo.updated_at)}</span>
            </div>
        `;
        
        return card;
    }

    async loadRepositories() {
        if (!this.currentUser) return;
        
        try {
            const repositories = await this.fetchUserRepositories(this.currentUser.login);
            this.displayRepositories(repositories);
            this.currentUser.repositories = repositories;
        } catch (error) {
            console.error('Error refreshing repositories:', error);
        }
    }

    showLoading() {
        this.hideAllStates();
        this.loading.classList.remove('hidden');
    }

    showError(message) {
        this.hideAllStates();
        this.error.classList.remove('hidden');
        this.error.querySelector('p').textContent = message;
    }

    showProfile() {
        this.hideAllStates();
        this.profileContainer.classList.remove('hidden');
    }

    hideAllStates() {
        this.loading.classList.add('hidden');
        this.error.classList.add('hidden');
        this.profileContainer.classList.add('hidden');
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    getRelativeTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);
        
        if (diffInSeconds < 60) {
            return 'just now';
        } else if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else if (diffInSeconds < 2592000) {
            const days = Math.floor(diffInSeconds / 86400);
            return `${days} day${days > 1 ? 's' : ''} ago`;
        } else {
            return this.formatDate(dateString);
        }
    }

    getLanguageColor(language) {
        const colors = {
            'JavaScript': '#f1e05a',
            'TypeScript': '#2b7489',
            'Python': '#3572A5',
            'Java': '#b07219',
            'C++': '#f34b7d',
            'C': '#555555',
            'C#': '#239120',
            'Go': '#00ADD8',
            'Rust': '#dea584',
            'PHP': '#4F5D95',
            'Ruby': '#701516',
            'Swift': '#ffac45',
            'Kotlin': '#F18E33',
            'HTML': '#e34c26',
            'CSS': '#563d7c',
            'SCSS': '#cf649a',
            'Vue': '#2c3e50',
            'React': '#61dafb',
            'Angular': '#dd0031',
            'Node.js': '#339933',
            'Unknown': '#6c757d'
        };
        
        return colors[language] || colors['Unknown'];
    }
}

// Initialize the GitHub Profile Fetcher when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const fetcher = new GitHubProfileFetcher();
    
    // Add some helpful keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Focus search input with '/' key
        if (e.key === '/' && e.target.tagName !== 'INPUT') {
            e.preventDefault();
            document.getElementById('username-input').focus();
        }
        
        // Clear search with Escape key
        if (e.key === 'Escape') {
            document.getElementById('username-input').value = '';
            document.getElementById('username-input').focus();
        }
    });
    
    // Add input validation
    const usernameInput = document.getElementById('username-input');
    usernameInput.addEventListener('input', (e) => {
        // Remove invalid characters for GitHub usernames
        e.target.value = e.target.value.replace(/[^a-zA-Z0-9\-_]/g, '');
    });
    
    // Add loading animation for better UX
    const searchBtn = document.getElementById('search-btn');
    searchBtn.addEventListener('click', () => {
        searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Searching...';
        searchBtn.disabled = true;
        
        setTimeout(() => {
            searchBtn.innerHTML = '<i class="fas fa-search"></i> Search';
            searchBtn.disabled = false;
        }, 2000);
    });
});
