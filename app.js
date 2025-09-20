// Alumni Association Platform - Frontend JavaScript with Backend Integration
class AlumniPlatform {
    constructor() {
        this.currentUser = null;
        this.currentView = 'dashboard';
        this.socket = null;
        this.apiBase = 'http://localhost:5000/api';
        this.socketUrl = 'http://localhost:5000';

        this.init();
    }

    async init() {
        this.hideLoadingSpinner();
        this.setupEventListeners();

        // Check if user is already authenticated
        const token = localStorage.getItem('authToken');
        if (token && await this.verifyToken(token)) {
            this.showApp();
            this.loadDashboard();
            this.initializeSocket();
        } else {
            this.showAuthModal();
        }
    }

    setupEventListeners() {
        // Navigation
        document.addEventListener('click', (e) => {
            const viewElement = e.target.closest('[data-view]');
            if (viewElement) {
                e.preventDefault();
                this.navigateToView(viewElement.getAttribute('data-view'));
            }
        });

        // Auth forms
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin(e);
        });

        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister(e);
        });

        // Role change handler for registration
        document.getElementById('registerRole').addEventListener('change', (e) => {
            const role = e.target.value;
            const graduationGroup = document.getElementById('graduationYearGroup');
            const currentYearGroup = document.getElementById('currentYearGroup');

            if (role === 'alumni') {
                graduationGroup.style.display = 'block';
                currentYearGroup.style.display = 'none';
            } else if (role === 'student') {
                graduationGroup.style.display = 'none';
                currentYearGroup.style.display = 'block';
            } else {
                graduationGroup.style.display = 'none';
                currentYearGroup.style.display = 'none';
            }
        });
    }

    // API Methods
    async apiCall(endpoint, options = {}) {
        const token = localStorage.getItem('authToken');
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            },
            ...options
        };

        try {
            const response = await fetch(`${this.apiBase}${endpoint}`, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'API request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            this.showError(error.message);
            throw error;
        }
    }

    async verifyToken(token) {
        try {
            const response = await this.apiCall('/auth/me');
            this.currentUser = response.data.user;
            return true;
        } catch (error) {
            localStorage.removeItem('authToken');
            return false;
        }
    }

    // Authentication
    async handleLogin(event) {
        this.showLoadingSpinner();

        try {
            const formData = new FormData(event.target);
            const loginData = {
                email: formData.get('email') || document.getElementById('loginEmail').value,
                password: formData.get('password') || document.getElementById('loginPassword').value
            };

            const response = await this.apiCall('/auth/login', {
                method: 'POST',
                body: JSON.stringify(loginData)
            });

            localStorage.setItem('authToken', response.data.token);
            this.currentUser = response.data.user;

            this.hideAuthModal();
            this.showApp();
            this.loadDashboard();
            this.initializeSocket();

        } catch (error) {
            this.showError('Login failed: ' + error.message);
        } finally {
            this.hideLoadingSpinner();
        }
    }

    async handleRegister(event) {
        this.showLoadingSpinner();

        try {
            const registerData = {
                name: document.getElementById('registerName').value,
                email: document.getElementById('registerEmail').value,
                password: document.getElementById('registerPassword').value,
                role: document.getElementById('registerRole').value,
                degree: document.getElementById('registerDegree').value
            };

            if (registerData.role === 'alumni') {
                registerData.graduationYear = document.getElementById('registerGraduationYear').value;
            } else if (registerData.role === 'student') {
                registerData.currentYear = document.getElementById('registerCurrentYear').value;
            }

            const response = await this.apiCall('/auth/register', {
                method: 'POST',
                body: JSON.stringify(registerData)
            });

            localStorage.setItem('authToken', response.data.token);
            this.currentUser = response.data.user;

            this.hideAuthModal();
            this.showApp();
            this.loadDashboard();
            this.showSuccess('Registration successful! Welcome to GEC Alumni Platform.');

        } catch (error) {
            this.showError('Registration failed: ' + error.message);
        } finally {
            this.hideLoadingSpinner();
        }
    }

    logout() {
        localStorage.removeItem('authToken');
        this.currentUser = null;
        if (this.socket) {
            this.socket.disconnect();
        }
        this.hideApp();
        this.showAuthModal();
    }

    // Socket.IO initialization
    initializeSocket() {
        if (!this.currentUser || this.socket) return;

        try {
            this.socket = io(this.socketUrl);

            this.socket.on('connect', () => {
                console.log('Connected to server');
                this.socket.emit('authenticate', localStorage.getItem('authToken'));
            });

            this.socket.on('authenticated', (data) => {
                console.log('Socket authenticated:', data.user.name);
            });

            this.socket.on('new_message', (data) => {
                this.handleNewMessage(data);
            });

            this.socket.on('notification', (data) => {
                this.showNotification(data.title, data.message);
            });

        } catch (error) {
            console.warn('Socket.IO not available - real-time features disabled');
        }
    }

    // Dashboard
    async loadDashboard() {
        try {
            // Load dashboard stats (this would normally come from API)
            this.loadStats();
            this.loadRecentPosts();

            if (this.currentUser) {
                document.getElementById('userName').textContent = this.currentUser.name;
            }

        } catch (error) {
            console.error('Failed to load dashboard:', error);
        }
    }

    async loadStats() {
        // For demo purposes, showing sample stats
        // In production, these would come from API endpoints
        document.getElementById('totalUsers').textContent = '1,234';
        document.getElementById('totalEvents').textContent = '45';
        document.getElementById('totalPosts').textContent = '89';
        document.getElementById('totalAlumni').textContent = '567';
    }

    async loadRecentPosts() {
        try {
            const response = await this.apiCall('/posts?limit=5');
            const posts = response.data.posts || [];

            const postsContainer = document.getElementById('recentPosts');
            postsContainer.innerHTML = posts.length ? 
                posts.map(post => this.createPostHTML(post)).join('') :
                '<p>No recent posts available. <a href="#" onclick="app.navigateToView('posts')">Create your first post!</a></p>';

        } catch (error) {
            console.error('Failed to load posts:', error);
            document.getElementById('recentPosts').innerHTML = 
                '<p>Unable to load posts. Please try again later.</p>';
        }
    }

    createPostHTML(post) {
        return `
            <div class="post-card">
                <div class="post-header">
                    <strong>${post.author?.name || 'Anonymous'}</strong>
                    <span class="post-date">${new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
                <div class="post-content">
                    <p>${post.content}</p>
                </div>
                <div class="post-actions">
                    <button onclick="app.likePost('${post._id}')" class="btn-like">
                        <i class="fas fa-heart"></i> ${post.likeCount || 0}
                    </button>
                    <button onclick="app.commentOnPost('${post._id}')" class="btn-comment">
                        <i class="fas fa-comment"></i> ${post.commentCount || 0}
                    </button>
                </div>
            </div>
        `;
    }

    // Navigation
    navigateToView(viewName) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });

        // Show target view
        const targetView = document.getElementById(`${viewName}View`);
        if (targetView) {
            targetView.classList.add('active');
        }

        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        const activeNavItem = document.querySelector(`[data-view="${viewName}"]`);
        if (activeNavItem) {
            activeNavItem.classList.add('active');
        }

        this.currentView = viewName;

        // Load view-specific content
        switch (viewName) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'profile':
                this.loadProfile();
                break;
            case 'events':
                this.loadEvents();
                break;
            case 'messages':
                this.loadMessages();
                break;
            case 'network':
                this.loadNetwork();
                break;
        }
    }

    async loadProfile() {
        document.getElementById('profileContent').innerHTML = `
            <div class="profile-info">
                <h2>${this.currentUser?.name || 'Your Name'}</h2>
                <p><strong>Role:</strong> ${this.currentUser?.role || 'N/A'}</p>
                <p><strong>Email:</strong> ${this.currentUser?.email || 'N/A'}</p>
                <p><strong>Degree:</strong> ${this.currentUser?.degree || 'N/A'}</p>
                ${this.currentUser?.graduationYear ? `<p><strong>Graduation Year:</strong> ${this.currentUser.graduationYear}</p>` : ''}
                ${this.currentUser?.currentYear ? `<p><strong>Current Year:</strong> ${this.currentUser.currentYear}</p>` : ''}
            </div>
            <div class="profile-actions">
                <button class="btn btn-primary" onclick="app.editProfile()">Edit Profile</button>
            </div>
        `;
    }

    async loadEvents() {
        document.getElementById('eventsContent').innerHTML = `
            <div class="events-info">
                <p>Events feature coming soon! This will display:</p>
                <ul>
                    <li>Upcoming webinars and workshops</li>
                    <li>Alumni meetups and reunions</li>
                    <li>Career guidance sessions</li>
                    <li>Technical conferences</li>
                </ul>
            </div>
        `;
    }

    async loadMessages() {
        document.getElementById('messagesContent').innerHTML = `
            <div class="messages-info">
                <p>Real-time messaging system coming soon!</p>
                <p>Features will include:</p>
                <ul>
                    <li>Direct messaging with alumni and students</li>
                    <li>Group chats for batch discussions</li>
                    <li>File sharing capabilities</li>
                    <li>Real-time notifications</li>
                </ul>
            </div>
        `;
    }

    async loadNetwork() {
        document.getElementById('networkContent').innerHTML = `
            <div class="network-info">
                <p>Alumni Network feature coming soon!</p>
                <p>You'll be able to:</p>
                <ul>
                    <li>Search and connect with alumni by industry, location, or skills</li>
                    <li>View alumni profiles and achievements</li>
                    <li>Request mentorship or guidance</li>
                    <li>Join professional groups and discussions</li>
                </ul>
            </div>
        `;
    }

    // UI Helper Methods
    showAuthModal() {
        document.getElementById('authModal').style.display = 'flex';
        this.showLoginForm();
    }

    hideAuthModal() {
        document.getElementById('authModal').style.display = 'none';
    }

    showApp() {
        document.getElementById('app').style.display = 'block';
    }

    hideApp() {
        document.getElementById('app').style.display = 'none';
    }

    showLoadingSpinner() {
        document.getElementById('loadingSpinner').style.display = 'flex';
    }

    hideLoadingSpinner() {
        document.getElementById('loadingSpinner').style.display = 'none';
    }

    showError(message) {
        alert('Error: ' + message);
    }

    showSuccess(message) {
        alert('Success: ' + message);
    }

    showNotification(title, message) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, { body: message });
        }
    }
}

// Auth form switching
function showLoginForm() {
    document.getElementById('loginForm').classList.add('active');
    document.getElementById('registerForm').classList.remove('active');
}

function showRegisterForm() {
    document.getElementById('loginForm').classList.remove('active');
    document.getElementById('registerForm').classList.add('active');
}

// Global logout function
function logout() {
    if (window.app) {
        window.app.logout();
    }
}

// Initialize the application
window.addEventListener('DOMContentLoaded', () => {
    window.app = new AlumniPlatform();
});
