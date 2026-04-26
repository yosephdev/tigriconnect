// TigriConnect Frontend Application
// Simple SPA using vanilla JavaScript with enhanced features

class TigriConnect {
  constructor() {
    this.apiBase = "https://tigriconnect-e7k.pages.dev/api";
    this.currentUser = null;
    this.currentView = "home";
    this.token = localStorage.getItem("tigri_token");
    this.darkMode = localStorage.getItem("tigri_theme") === "dark";
    this.userSettings = null;
    this.searchQuery = "";

    this.init();
  }

  async init() {
    // Initialize dark mode
    this.initDarkMode();
    
    // Check if user is logged in
    if (this.token) {
      await this.loadCurrentUser();
      await this.loadUserSettings();
    }

    // Set up router
    this.setupRouter();
    
    // Set up keyboard navigation
    this.setupKeyboardNav();

    // Initial render
    this.render();
  }

  initDarkMode() {
    if (this.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  toggleDarkMode() {
    this.darkMode = !this.darkMode;
    localStorage.setItem('tigri_theme', this.darkMode ? 'dark' : 'light');
    this.initDarkMode();
    
    // Save to server if logged in
    if (this.token) {
      axios.post(`${this.apiBase}/settings/dark-mode`, { enabled: this.darkMode }, {
        headers: { Authorization: `Bearer ${this.token}` }
      }).catch(err => console.error('Failed to save dark mode preference'));
    }
    
    this.showNotification(`${this.darkMode ? 'Dark' : 'Light'} mode enabled`, 'info');
  }

  async loadUserSettings() {
    try {
      const response = await axios.get(`${this.apiBase}/settings`, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
      this.userSettings = response.data.settings;
      
      // Apply dark mode from settings
      if (this.userSettings.dark_mode && !this.darkMode) {
        this.darkMode = true;
        localStorage.setItem('tigri_theme', 'dark');
        this.initDarkMode();
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  }

  setupRouter() {
    window.addEventListener("hashchange", () => this.render());
    window.addEventListener("popstate", () => this.render());
  }

  setupKeyboardNav() {
    document.addEventListener('keydown', (e) => {
      // Global search shortcut (Ctrl/Cmd + K)
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        this.openSearchModal();
      }
      
      // Escape to close modals
      if (e.key === 'Escape') {
        const modal = document.getElementById('modal-overlay');
        const searchModal = document.getElementById('search-modal');
        if (modal) this.closeModal();
        if (searchModal) this.closeSearchModal();
      }
    });
  }

  async loadCurrentUser() {
    try {
      const response = await axios.get(`${this.apiBase}/auth/me`, {
        headers: { Authorization: `Bearer ${this.token}` },
      });
      this.currentUser = response.data.user;
    } catch (error) {
      console.error("Failed to load user:", error);
      this.logout();
    }
  }

  logout() {
    this.token = null;
    this.currentUser = null;
    localStorage.removeItem("tigri_token");
    this.showNotification("You have been logged out successfully", "info");
    setTimeout(() => {
      window.location.hash = "#/";
    }, 1000);
  }

  async render() {
    const hash = window.location.hash.slice(1) || "/";
    const app = document.getElementById("app");

    // Navigation
    const nav = this.renderNav();

    // Content based on route
    let content = "";

    if (hash === "/" || hash === "/home") {
      content = this.renderHome();
    } else if (hash === "/login") {
      content = this.renderLogin();
    } else if (hash === "/register") {
      content = this.renderRegister();
    } else if (hash === "/lessons") {
      content = this.renderLessons();
    } else if (hash.startsWith("/lesson/")) {
      const id = hash.split("/")[2];
      content = this.renderLessonDetail(id);
    } else if (hash === "/community") {
      content = this.renderCommunity();
    } else if (hash === "/news") {
      content = this.renderNews();
    } else if (hash.startsWith("/news/")) {
      const id = hash.split("/")[2];
      content = this.renderNewsDetail(id);
    } else if (hash === "/stories") {
      content = this.renderStories();
    } else if (hash.startsWith("/story/")) {
      const id = hash.split("/")[2];
      content = this.renderStoryDetail(id);
    } else if (hash === "/profile") {
      content = this.renderProfile();
    } else if (hash === "/bookmarks") {
      content = this.renderBookmarks();
    } else if (hash === "/search") {
      content = this.renderSearchResults();
    } else if (hash === "/admin") {
      content = this.renderAdmin();
    } else if (hash.startsWith("/admin/")) {
      const type = hash.split("/")[2];
      content = await this.renderAdminManage(type);
    } else if (hash === "/resources") {
      content = await this.renderResources();
    } else if (hash === "/about") {
      content = this.renderAbout();
    } else if (hash === "/volunteer") {
      content = this.renderVolunteer();
    } else if (hash === "/phrasebook") {
      content = this.renderPhrasebook();
    } else if (hash === "/news-tip") {
      content = this.renderNewsTip();
    } else if (hash === "/development") {
      window.location.hash = '#/resources';
      return;
    } else {
      content = this.render404();
    }

    app.innerHTML = nav + content;

    // Attach event listeners after render
    this.attachEventListeners();

    // Attach form handler for modal forms
    const itemForm = document.getElementById("item-form");
    if (itemForm) {
      itemForm.addEventListener("submit", (e) => this.handleFormSubmit(e));
    }
  }

  renderNav() {
    const isLoggedIn = !!this.currentUser;
    const isAdmin = this.currentUser?.is_admin === 1;
    const darkModeIcon = this.darkMode ? 'fa-sun' : 'fa-moon';
    const darkModeTitle = this.darkMode ? 'Switch to light mode' : 'Switch to dark mode';

    return `
      <nav class="bg-gradient-to-r from-stone-800 to-stone-900 text-white shadow-lg sticky top-0 z-40" role="navigation" aria-label="Main navigation">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center h-16">
            <div class="flex items-center">
              <a href="#/" class="flex items-center space-x-2" aria-label="TigriConnect Home">
                <img src="/static/logo.svg" alt="TigriConnect Logo" class="w-8 h-8 text-amber-400">
                <div class="flex flex-col">
                  <span class="text-xl font-bold tigrinya-text">TigriConnect • ትግሪኮነክት</span>
                  <span class="text-xs text-stone-400">by Ternafit.org</span>
                </div>
              </a>
            </div>

            <div class="hidden lg:flex items-center space-x-4">
              <!-- Search Button -->
              <button onclick="app.openSearchModal()" class="hover:text-amber-200 transition p-2" aria-label="Search (Ctrl+K)" title="Search (Ctrl+K)">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </button>
              
              <a href="#/" class="hover:text-amber-200 transition"><svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg> Home</a>
              <a href="#/lessons" class="hover:text-amber-200 transition"><svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg> Learn</a>
              <a href="#/community" class="hover:text-amber-200 transition"><svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg> Community</a>
              <a href="#/news" class="hover:text-amber-200 transition"><svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"></path></svg> News</a>
              <a href="#/stories" class="hover:text-amber-200 transition"><svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg> Stories</a>
              <a href="#/resources" class="hover:text-amber-200 transition"><i class="fas fa-archive mr-1"></i> Resources</a>

              <!-- Dark Mode Toggle -->
              <button onclick="app.toggleDarkMode()" class="hover:text-amber-200 transition p-2" aria-label="${darkModeTitle}" title="${darkModeTitle}">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${this.darkMode ? 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z' : 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z'}"></path>
                </svg>
              </button>

              ${
                isLoggedIn
                  ? `
                <!-- Bookmarks -->
                <a href="#/bookmarks" class="hover:text-amber-200 transition" title="My Bookmarks" aria-label="My Bookmarks">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path>
                  </svg>
                </a>
                ${
                  isAdmin
                    ? `<a href="#/admin" class="hover:text-amber-200 transition"><svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> Admin</a>`
                    : ""
                }
                <a href="#/profile" class="hover:text-amber-200 transition"><svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg> Profile</a>
                <button onclick="app.logout()" class="bg-amber-600 hover:bg-amber-700 px-4 py-2 rounded-lg transition-colors font-medium">
                  <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                  </svg>
                  Logout
                </button>
              `
                  : `
                <a href="#/login" class="hover:text-amber-200 transition"><svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg> Login</a>
                <a href="#/register" class="bg-amber-600 hover:bg-amber-700 px-4 py-2 rounded-lg transition-colors font-medium">
                  <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
                  </svg>
                  Register
                </a>
              `
              }
            </div>

            <div class="lg:hidden flex items-center space-x-2">
              <button onclick="app.openSearchModal()" class="text-white hover:text-amber-200 p-2" aria-label="Search">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </button>
              <button onclick="app.toggleDarkMode()" class="text-white hover:text-amber-200 p-2" aria-label="${darkModeTitle}">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${this.darkMode ? 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z' : 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z'}"></path>
                </svg>
              </button>
              <button id="mobile-menu-btn" class="text-white hover:text-amber-200 p-2" aria-label="Toggle menu" aria-expanded="false">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div id="mobile-menu" class="hidden lg:hidden bg-stone-800 px-4 py-4 space-y-2" role="menu">
          <a href="#/" class="block hover:text-amber-200 transition py-2" role="menuitem"><svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg> Home</a>
          <a href="#/lessons" class="block hover:text-amber-200 transition py-2" role="menuitem"><svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg> Learn</a>
          <a href="#/community" class="block hover:text-amber-200 transition py-2" role="menuitem"><svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg> Community</a>
          <a href="#/news" class="block hover:text-amber-200 transition py-2" role="menuitem"><svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"></path></svg> News</a>
          <a href="#/stories" class="block hover:text-amber-200 transition py-2" role="menuitem"><svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg> Stories</a>
          <a href="#/resources" class="block hover:text-amber-200 transition py-2" role="menuitem"><i class="fas fa-archive w-4 inline mr-2"></i> Resources</a>
          <a href="#/phrasebook" class="block hover:text-amber-200 transition py-2" role="menuitem"><i class="fas fa-book-open w-4 inline mr-2"></i> Phrasebook</a>
          ${
            isLoggedIn
              ? `
            <a href="#/bookmarks" class="block hover:text-amber-200 transition py-2" role="menuitem"><svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path></svg> Bookmarks</a>
            ${
              isAdmin
                ? `<a href="#/admin" class="block hover:text-amber-200 transition py-2" role="menuitem"><svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> Admin</a>`
                : ""
            }
            <a href="#/profile" class="block hover:text-amber-200 transition py-2" role="menuitem"><svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg> Profile</a>
            <button onclick="app.logout()" class="block w-full text-left hover:text-amber-200 transition py-2" role="menuitem">
              <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
              </svg>
              Logout
            </button>
          `
              : `
            <a href="#/login" class="block hover:text-amber-200 transition py-2" role="menuitem"><svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg> Login</a>
            <a href="#/register" class="block hover:text-amber-200 transition py-2" role="menuitem"><svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg> Register</a>
          `
          }
        </div>
      </nav>
    `;
  }

  renderHome() {
    // Load live data (Ethiopian calendar, word of day, stats) after DOM renders
    setTimeout(() => this._loadHomeLiveData(), 0);

    return `
      <div class="min-h-screen">

        <!-- ══ ZONE B: Ethiopian Calendar + Word of Day Strip ══ -->
        <section class="bg-stone-900 text-white">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div class="flex flex-col sm:flex-row items-center justify-between gap-4">

              <!-- Ethiopian Calendar -->
              <div class="flex items-center gap-3 min-w-0">
                <div class="bg-amber-700 bg-opacity-50 rounded-xl p-3 shrink-0">
                  <svg class="w-6 h-6 text-amber-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                </div>
                <div>
                  <div class="text-xs text-amber-300 uppercase tracking-widest font-medium">ዕለት ሎሚ · Today</div>
                  <div class="text-base font-bold text-white">
                    <span class="tigrinya-text" id="eth-date-ti">...</span>
                    <span class="text-amber-300 mx-1">·</span>
                    <span id="eth-date-en" class="text-amber-100 font-normal text-sm"></span>
                  </div>
                </div>
              </div>

              <!-- Divider -->
              <div class="hidden sm:block w-px h-10 bg-amber-600 opacity-50"></div>

              <!-- Word of Day -->
              <div class="flex items-center gap-3 min-w-0 flex-1">
                <div class="bg-amber-700 bg-opacity-50 rounded-xl p-3 shrink-0">
                  <svg class="w-6 h-6 text-amber-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"></path>
                  </svg>
                </div>
                <div class="min-w-0">
                  <div class="text-xs text-amber-300 uppercase tracking-widest font-medium">ቃል መዓልቲ · Word of the Day</div>
                  <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span class="tigrinya-text text-xl font-bold text-white" id="wod-word">...</span>
                    <span class="text-amber-300 text-sm italic" id="wod-translit"></span>
                    <span class="text-amber-100 text-sm" id="wod-meaning"></span>
                  </div>
                  <div class="text-xs text-amber-300 mt-0.5 italic truncate" id="wod-example"></div>
                </div>
              </div>

              <!-- Live Stats (desktop) -->
              <div class="hidden lg:flex items-center gap-4 shrink-0">
                <div class="text-center">
                  <div class="text-lg font-bold text-white" id="stat-members">—</div>
                  <div class="text-xs text-amber-300">Members</div>
                </div>
                <div class="w-px h-8 bg-amber-600 opacity-40"></div>
                <div class="text-center">
                  <div class="text-lg font-bold text-white" id="stat-resources">—</div>
                  <div class="text-xs text-amber-300">Resources</div>
                </div>
              </div>

            </div>
          </div>
        </section>

        <!-- Hero Section -->
        <section class="relative bg-white overflow-hidden">
          <!-- Subtle pattern overlay -->
          <div
            class="absolute inset-0 opacity-[0.03]"
            style="background-image: radial-gradient(circle at 1px 1px, #78350f 1px, transparent 0); background-size: 24px 24px;"
          ></div>

          <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 lg:py-28">
            <div class="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
              <!-- Content -->
              <div class="text-center lg:text-left">
                <!-- Tigrinya script accent -->
                <div class="inline-flex items-center gap-2 bg-amber-100 text-amber-800 px-4 py-2 rounded-full text-sm font-medium mb-6">
                  <span class="text-lg">ሰላም</span>
                  <span class="text-stone-400">•</span>
                  <span>Welcome to TigriConnect</span>
                </div>

                <h1 class="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-stone-900 leading-tight mb-6">
                  Learn <span class="text-amber-700">Tigrinya</span>
                  <br />
                  Connect with <span class="text-amber-700">Culture</span>
                </h1>

                <p class="text-base sm:text-lg lg:text-xl text-stone-600 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  Master the Tigrinya language through structured lessons, authentic
                  stories, and a vibrant diaspora community. Built for learners at
                  every level.
                </p>

                <div class="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start">
                  <a href="#/register" class="bg-amber-700 hover:bg-amber-800 text-white px-6 sm:px-8 py-5 sm:py-6 text-base sm:text-lg rounded-lg font-semibold w-full sm:w-auto transition-colors inline-flex items-center justify-center">
                    Start Learning Free
                    <svg class="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                    </svg>
                  </a>
                  <a href="#/lessons" class="border border-stone-300 text-stone-700 hover:bg-stone-50 px-6 sm:px-8 py-5 sm:py-6 text-base sm:text-lg rounded-lg font-semibold w-full sm:w-auto transition-colors inline-flex items-center justify-center">
                    Explore Lessons
                  </a>
                </div>

                <!-- Trust indicators -->
                <div class="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-stone-200">
                  <div class="flex flex-wrap justify-center lg:justify-start gap-4 sm:gap-6 text-sm text-stone-500">
                    <div class="flex items-center gap-2">
                      <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"></path>
                      </svg>
                      <span>Global diaspora</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
                      </svg>
                      <span>Structured curriculum</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                      </svg>
                      <span>Native content</span>
                    </div>
                  </div>

                  <!-- Ternafit attribution -->
                  <div class="mt-4 flex items-center justify-center lg:justify-start gap-2 text-xs text-stone-400">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                    </svg>
                    <span>A</span>
                    <a href="https://ternafit.org" target="_blank" rel="noopener noreferrer" class="text-amber-700 hover:underline">
                      Ternafit.org
                    </a>
                    <span>initiative</span>
                    <span class="mx-1">•</span>
                    <a href="#/about" class="hover:text-stone-600 hover:underline">
                      Learn more
                    </a>
                  </div>
                </div>
              </div>

              <!-- Visual element - hidden on mobile for performance -->
              <div class="relative hidden lg:block">
                <div class="relative">
                  <!-- Main card -->
                  <div class="bg-white rounded-2xl shadow-xl border border-stone-200 p-6 lg:p-8">
                    <!-- Sample lesson preview -->
                    <div class="mb-6">
                      <div class="text-xs text-stone-500 uppercase tracking-wide mb-2">
                        Lesson Preview
                      </div>
                      <div class="text-xl lg:text-2xl font-bold text-stone-900 mb-1">
                        ሰላም ከመይ ኣለኻ?
                      </div>
                      <div class="text-stone-600">Hello, how are you?</div>
                    </div>

                    <!-- Progress indicator -->
                    <div class="bg-stone-50 rounded-lg p-4 mb-6">
                      <div class="flex justify-between text-sm mb-2">
                        <span class="text-stone-600">Beginner Level</span>
                        <span class="text-amber-700 font-medium">
                          Lesson 1 of 12
                        </span>
                      </div>
                      <div class="h-2 bg-stone-200 rounded-full overflow-hidden">
                        <div class="h-full w-1/12 bg-amber-600 rounded-full"></div>
                      </div>
                    </div>

                    <!-- Sample vocabulary -->
                    <div class="space-y-3">
                      <div class="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                        <div>
                          <div class="font-medium text-stone-900">ሰላም</div>
                          <div class="text-sm text-stone-500">selam</div>
                        </div>
                        <div class="text-stone-600 text-sm">Hello / Peace</div>
                      </div>
                      <div class="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                        <div>
                          <div class="font-medium text-stone-900">የቐንየለይ</div>
                          <div class="text-sm text-stone-500">yeqeniyeley</div>
                        </div>
                        <div class="text-stone-600 text-sm">Thank you</div>
                      </div>
                    </div>
                  </div>

                  <!-- Decorative elements -->
                  <div class="absolute -top-4 -right-4 w-20 h-20 bg-amber-100 rounded-full opacity-40"></div>
                  <div class="absolute -bottom-4 -left-4 w-24 h-24 bg-stone-100 rounded-full opacity-40"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 6-Feature Grid -->
        <section class="py-20 bg-white">
          <div class="max-w-7xl mx-auto px-4">
            <div class="text-center mb-14">
              <span class="inline-block bg-amber-100 text-amber-700 text-sm font-semibold px-4 py-1 rounded-full mb-3">Everything You Need</span>
              <h2 class="text-4xl font-bold text-stone-800 mb-4">
                <span class="tigrinya-text">ኩሉ ኣብዚ ኣሎ</span> — It's all here
              </h2>
              <p class="text-lg text-stone-500 max-w-2xl mx-auto">
                TigriConnect brings together language learning, cultural heritage, community news, and diaspora resources in one place — built by the community, for the community.
              </p>
            </div>

            <div class="grid md:grid-cols-3 gap-6">
              <!-- Lessons -->
              <a href="#/lessons" class="group block bg-white p-7 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-lg transition-all">
                <div class="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
                  </svg>
                </div>
                <h3 class="text-xl font-bold text-stone-800 mb-2">Interactive Lessons</h3>
                <p class="text-stone-500 text-sm mb-3">12 structured lessons from Ge'ez script basics to intermediate conversation. Each lesson includes audio, quizzes, and cultural context.</p>
                <span class="text-amber-600 font-semibold text-sm inline-flex items-center">Start learning →</span>
              </a>

              <!-- Phrasebook -->
              <a href="#/phrasebook" class="group block bg-white p-7 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-lg transition-all">
                <div class="w-12 h-12 bg-stone-700 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
                  </svg>
                </div>
                <h3 class="text-xl font-bold text-stone-800 mb-2">Phrasebook</h3>
                <p class="text-stone-500 text-sm mb-3">200+ essential phrases across 6 categories — greetings, food, travel, emergencies, and more — with Ge'ez script, romanisation, and English.</p>
                <span class="text-amber-600 font-semibold text-sm inline-flex items-center">Browse phrases →</span>
              </a>

              <!-- Stories -->
              <a href="#/stories" class="group block bg-white p-7 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-lg transition-all">
                <div class="w-12 h-12 bg-rose-500 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072M12 6a7 7 0 010 14 7 7 0 010-14zm0 0V2m0 4l-2-2m2 2l2-2"/>
                  </svg>
                </div>
                <h3 class="text-xl font-bold text-stone-800 mb-2">Cultural Stories</h3>
                <p class="text-stone-500 text-sm mb-3">Audio stories, folktales, and community-submitted articles preserving the rich oral and written traditions of the Tigrinya-speaking world.</p>
                <span class="text-amber-600 font-semibold text-sm inline-flex items-center">Read &amp; listen →</span>
              </a>

              <!-- Community -->
              <a href="#/community" class="group block bg-white p-7 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-lg transition-all">
                <div class="w-12 h-12 bg-sky-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
                  </svg>
                </div>
                <h3 class="text-xl font-bold text-stone-800 mb-2">Diaspora Community</h3>
                <p class="text-stone-500 text-sm mb-3">Connect with Tigrinya speakers worldwide — from Tigray, Eritrea, and the global diaspora. Find local groups, share your story, and stay linked to your community.</p>
                <span class="text-amber-600 font-semibold text-sm inline-flex items-center">Find your community →</span>
              </a>

              <!-- Resources -->
              <a href="#/resources" class="group block bg-white p-7 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-lg transition-all">
                <div class="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
                  </svg>
                </div>
                <h3 class="text-xl font-bold text-stone-800 mb-2">Resource Hub</h3>
                <p class="text-stone-500 text-sm mb-3">25+ curated resources: legal aid, health services, language tools, media outlets, diaspora organisations — verified and categorised for easy access.</p>
                <span class="text-amber-600 font-semibold text-sm inline-flex items-center">Browse resources →</span>
              </a>

              <!-- News -->
              <a href="#/news" class="group block bg-white p-7 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-lg transition-all">
                <div class="w-12 h-12 bg-violet-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/>
                  </svg>
                </div>
                <h3 class="text-xl font-bold text-stone-800 mb-2">News &amp; Updates</h3>
                <p class="text-stone-500 text-sm mb-3">Stay informed with curated news from trusted Tigrinya-language media covering Tigray, Eritrea, and the diaspora. Politics, culture, sports, and more.</p>
                <span class="text-amber-600 font-semibold text-sm inline-flex items-center">Read latest news →</span>
              </a>
            </div>
          </div>
        </section>

        <!-- Learning Path Preview -->
        <section class="py-20 bg-stone-50">
          <div class="max-w-7xl mx-auto px-4">
            <div class="grid lg:grid-cols-2 gap-14 items-center">
              <div>
                <span class="inline-block bg-amber-100 text-amber-700 text-sm font-semibold px-4 py-1 rounded-full mb-4">Structured Curriculum</span>
                <h2 class="text-3xl font-bold text-stone-800 mb-5">
                  From zero to fluent — <span class="text-amber-600">step by step</span>
                </h2>
                <p class="text-stone-500 mb-6">
                  Our 12-lesson curriculum was designed by Tigrinya educators and native speakers. Start with the Ge'ez alphabet and build all the way to real conversation.
                </p>
                <div class="space-y-3 mb-8">
                  <div class="flex items-center gap-3">
                    <span class="w-7 h-7 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">1</span>
                    <span class="text-stone-700 font-medium">Ge'ez Script — the alphabet of Tigrinya</span>
                    <span class="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Beginner</span>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="w-7 h-7 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">2</span>
                    <span class="text-stone-700 font-medium">Essential Greetings &amp; Introductions</span>
                    <span class="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Beginner</span>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="w-7 h-7 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">3</span>
                    <span class="text-stone-700 font-medium">Numbers 1–100 &amp; Telling Time</span>
                    <span class="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Beginner</span>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="w-7 h-7 rounded-full bg-amber-400 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">4</span>
                    <span class="text-stone-700 font-medium">Family, Colours &amp; Common Objects</span>
                    <span class="ml-auto text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Elementary</span>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="w-7 h-7 rounded-full bg-amber-400 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">5</span>
                    <span class="text-stone-700 font-medium">Food, Cuisine &amp; Tigrinya culture</span>
                    <span class="ml-auto text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Elementary</span>
                  </div>
                  <div class="flex items-center gap-3 opacity-60">
                    <span class="w-7 h-7 rounded-full bg-stone-400 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">…</span>
                    <span class="text-stone-600 font-medium">7 more lessons through Intermediate level</span>
                    <span class="ml-auto text-xs bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">Up to Intermediate</span>
                  </div>
                </div>
                <a href="#/lessons" class="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-3 rounded-xl transition-colors">
                  View all 12 lessons
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
                </a>
              </div>
              <div class="bg-white rounded-2xl border border-stone-200 shadow-soft p-8">
                <div class="text-center mb-6">
                  <div class="tigrinya-text text-5xl font-bold text-amber-600 mb-1">ሀ ሁ ሂ ሃ ሄ ህ ሆ</div>
                  <div class="text-stone-400 text-sm">Ha · Hu · Hi · Ha · Hē · Hi · Ho</div>
                </div>
                <div class="bg-amber-50 rounded-xl p-5 mb-5">
                  <div class="text-xs font-bold text-amber-700 uppercase tracking-wide mb-3">Today's Word</div>
                  <div class="tigrinya-text text-3xl font-bold text-stone-800 mb-1" id="wod-word-card">ሰላም</div>
                  <div class="text-amber-600 font-mono text-sm mb-1" id="wod-translit-card">/ selam /</div>
                  <div class="text-stone-700 font-semibold mb-2" id="wod-meaning-card">Peace · Hello</div>
                  <div class="text-stone-500 text-sm italic" id="wod-example-card">ሰላም፣ ከመይ ኣለኻ? — Hello, how are you?</div>
                </div>
                <div class="grid grid-cols-3 gap-3 text-center">
                  <div class="bg-stone-50 rounded-lg p-3">
                    <div class="text-2xl font-bold text-amber-600" id="stat-members-card">—</div>
                    <div class="text-xs text-stone-500 mt-0.5">Members</div>
                  </div>
                  <div class="bg-stone-50 rounded-lg p-3">
                    <div class="text-2xl font-bold text-amber-600">12</div>
                    <div class="text-xs text-stone-500 mt-0.5">Lessons</div>
                  </div>
                  <div class="bg-stone-50 rounded-lg p-3">
                    <div class="text-2xl font-bold text-amber-600" id="stat-resources-card">22</div>
                    <div class="text-xs text-stone-500 mt-0.5">Resources</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Why Tigrinya Facts -->
        <section class="py-16 bg-stone-800 text-white">
          <div class="max-w-7xl mx-auto px-4">
            <div class="text-center mb-10">
              <h2 class="text-3xl font-bold mb-2">Why Tigrinya matters</h2>
              <p class="text-stone-300">The language of millions — spoken across continents</p>
            </div>
            <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div class="bg-white bg-opacity-10 rounded-2xl p-6 text-center">
                <div class="text-4xl font-bold mb-1">9M+</div>
                <div class="text-stone-300 text-sm">Native Tigrinya speakers worldwide</div>
              </div>
              <div class="bg-white bg-opacity-10 rounded-2xl p-6 text-center">
                <div class="text-4xl font-bold mb-1">2</div>
                <div class="text-stone-300 text-sm">Countries where Tigrinya is an official language</div>
              </div>
              <div class="bg-white bg-opacity-10 rounded-2xl p-6 text-center">
                <div class="text-4xl font-bold mb-1">2,500+</div>
                <div class="text-stone-300 text-sm">Years of Ge'ez script literary tradition</div>
              </div>
              <div class="bg-white bg-opacity-10 rounded-2xl p-6 text-center">
                <div class="text-4xl font-bold mb-1">500k+</div>
                <div class="text-stone-300 text-sm">Tigrinya diaspora in Europe, USA &amp; Australia</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Diaspora Resource Callout -->
        <section class="py-16 bg-stone-900 text-white">
          <div class="max-w-5xl mx-auto px-4">
            <div class="grid md:grid-cols-2 gap-10 items-center">
              <div>
                <span class="inline-block bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full mb-4">For the Diaspora</span>
                <h2 class="text-3xl font-bold mb-4">New to a country? We've got you.</h2>
                <p class="text-stone-300 mb-6">
                  The Resource Hub has verified links to legal aid, immigration support, mental health services, and community organisations — curated for Tigrinya speakers from Tigray living in the US, UK, Europe, Australia, and Canada.
                </p>
                <div class="flex flex-wrap gap-2 mb-7">
                  <span class="bg-stone-700 text-stone-200 px-3 py-1 rounded-full text-xs">🇺🇸 United States</span>
                  <span class="bg-stone-700 text-stone-200 px-3 py-1 rounded-full text-xs">🇬🇧 United Kingdom</span>
                  <span class="bg-stone-700 text-stone-200 px-3 py-1 rounded-full text-xs">🇩🇪 Germany</span>
                  <span class="bg-stone-700 text-stone-200 px-3 py-1 rounded-full text-xs">🇸🇪 Sweden</span>
                  <span class="bg-stone-700 text-stone-200 px-3 py-1 rounded-full text-xs">🇦🇺 Australia</span>
                  <span class="bg-stone-700 text-stone-200 px-3 py-1 rounded-full text-xs">🇨🇦 Canada</span>
                </div>
                <a href="#/resources" class="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold px-6 py-3 rounded-xl transition-colors">
                  Visit Resource Hub
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
                </a>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div class="bg-stone-800 rounded-xl p-5 border border-stone-700">
                  <div class="text-2xl mb-2">⚖️</div>
                  <div class="font-bold text-sm mb-1">Legal Aid</div>
                  <div class="text-stone-400 text-xs">Immigration lawyers &amp; advocacy groups</div>
                </div>
                <div class="bg-stone-800 rounded-xl p-5 border border-stone-700">
                  <div class="text-2xl mb-2">🏥</div>
                  <div class="font-bold text-sm mb-1">Health Services</div>
                  <div class="text-stone-400 text-xs">Mental health, MSF, and community clinics</div>
                </div>
                <div class="bg-stone-800 rounded-xl p-5 border border-stone-700">
                  <div class="text-2xl mb-2">🎓</div>
                  <div class="font-bold text-sm mb-1">Education</div>
                  <div class="text-stone-400 text-xs">Free courses, Khan Academy, MIT OCW</div>
                </div>
                <div class="bg-stone-800 rounded-xl p-5 border border-stone-700">
                  <div class="text-2xl mb-2">🌐</div>
                  <div class="font-bold text-sm mb-1">Media &amp; News</div>
                  <div class="text-stone-400 text-xs">Asmarino, Awate, Shabait &amp; more</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- CTA Section -->
        <section class="py-20 bg-stone-900 text-white">
          <div class="max-w-4xl mx-auto px-4 text-center">
            <div class="tigrinya-text text-2xl mb-4 text-amber-400">እንኳዕ ብደሓን መፃእኩም</div>
            <h2 class="text-4xl md:text-5xl font-bold mb-6">Join the TigriConnect community</h2>
            <p class="text-xl mb-10 text-stone-300 max-w-2xl mx-auto">
              Free forever. No ads. Built by and for the Tigrinya-speaking diaspora worldwide.
            </p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="#/register" class="bg-white text-amber-700 hover:bg-amber-50 px-8 py-4 rounded-xl font-bold text-lg transition-colors inline-flex items-center justify-center gap-2 shadow-lg">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
                </svg>
                Create free account
              </a>
              <a href="#/lessons" class="bg-stone-700 hover:bg-stone-600 border border-stone-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors inline-flex items-center justify-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                Start lesson 1 — free
              </a>
            </div>
            <p class="mt-6 text-stone-400 text-sm">
              Already have an account? <a href="#/login" class="underline font-semibold hover:text-white">Sign in</a>
            </p>
          </div>
        </section>

        ${this.renderFooter()}
      </div>
    `;
  }

  // ── Ethiopian Calendar + Word of Day + Live Stats ─────────────────────
  async _loadHomeLiveData() {
    // ① Ethiopian Calendar (pure-JS, no external lib)
    try {
      const gDate = new Date();
      const ethMonthsTi = [
        'መስከረም','ጥቅምቲ','ሕዳር','ታሕሳስ','ጥሪ','የካቲት',
        'መጋቢት','ሚያዝያ','ግንቦት','ሰነ','ሓምለ','ነሓሰ','ጳጉሜ'
      ];
      const ethMonthsEn = [
        'Meskerem','Tikimit','Hidar','Tahsas','Tir','Yekatit',
        'Megabit','Miazia','Ginbot','Sene','Hamle','Nehase','Pagume'
      ];
      const _jdn = (y, m, d) =>
        Math.floor((1461 * (y + 4800 + Math.floor((m - 14) / 12))) / 4) +
        Math.floor((367 * (m - 2 - 12 * Math.floor((m - 14) / 12))) / 12) -
        Math.floor((3 * Math.floor((y + 4900 + Math.floor((m - 14) / 12)) / 100)) / 4) +
        d - 32075;
      const jdn = _jdn(gDate.getFullYear(), gDate.getMonth() + 1, gDate.getDate());
      const r   = (jdn - 1723856) % 1461;
      const n   = r % 365 + 365 * Math.floor(r / 1460);
      const ethYear  = 4 * Math.floor((jdn - 1723856) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460);
      const ethMonth = Math.floor(n / 30) + 1;
      const ethDay   = n % 30 + 1;
      const geezDigits = [
        '','፩','፪','፫','፬','፭','፮','፯','፰','፱','፲',
        '፲፩','፲፪','፲፫','፲፬','፲፭','፲፮','፲፯','፲፰','፲፱','፳',
        '፳፩','፳፪','፳፫','፳፬','፳፭','፳፮','፳፯','፳፰','፳፱','፴'
      ];
      const geezDay = geezDigits[ethDay] || String(ethDay);
      const mIdx = Math.min(ethMonth - 1, 12);
      const tiEl = document.getElementById('eth-date-ti');
      const enEl = document.getElementById('eth-date-en');
      if (tiEl) tiEl.textContent = `${ethMonthsTi[mIdx]} ${geezDay}`;
      if (enEl) enEl.textContent = `${ethMonthsEn[mIdx]} ${ethDay} · ${ethYear} E.C.`;
    } catch (e) { /* silent */ }

    // ② Word of the Day
    try {
      const res = await axios.get('/api/words/today');
      const w = res.data?.word;
      if (w) {
        const el = id => document.getElementById(id);
        const ids = ['wod-word','wod-translit','wod-meaning','wod-example'];
        const vals = [
          w.tigrinya_word || '',
          w.transliteration ? `/ ${w.transliteration} /` : '',
          w.english_meaning || '',
          w.example_sentence_ti || w.example_sentence || ''
        ];
        ids.forEach((id, i) => {
          ['', '-card'].forEach(sfx => {
            const node = document.getElementById(id + sfx);
            if (node) node.textContent = vals[i];
          });
        });
      }
    } catch (e) { /* silent */ }

    // ③ Live Stats
    try {
      const res = await axios.get('/api/stats');
      const s = res.data?.stats;
      if (s) {
        const fmt = n => n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
        ['', '-card'].forEach(sfx => {
          const mEl = document.getElementById('stat-members' + sfx);
          const rEl = document.getElementById('stat-resources' + sfx);
          if (mEl) mEl.textContent = fmt(s.members);
          if (rEl) rEl.textContent = fmt(s.resources);
        });
      }
    } catch (e) { /* silent */ }
  }

  renderLogin() {
    return `
      <!-- Hero Section -->
      <section class="bg-gradient-to-b from-stone-50 to-white py-16 px-4 relative overflow-hidden">
        <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f5f5f4" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-40"></div>
        <div class="max-w-4xl mx-auto text-center relative z-10">
          <h1 class="text-4xl md:text-5xl font-bold text-stone-900 mb-4 tigrinya-text">
            እቶ • Login
          </h1>
          <p class="text-xl text-stone-600 max-w-2xl mx-auto">
            Welcome back! Access your Tigrinya learning journey
          </p>
        </div>
      </section>

      <!-- Content Section -->
      <div class="bg-white py-12 px-4">
        <div class="max-w-md mx-auto bg-white rounded-xl shadow-lg p-8">
          <h2 class="text-3xl font-bold text-center mb-8 text-stone-800">
            <i class="fas fa-sign-in-alt text-amber-600 mr-2"></i> Login
          </h2>

          <form id="login-form" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-stone-700 mb-2">Email</label>
              <input type="email" name="email" required
                class="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="your@email.com">
            </div>

            <div>
              <label class="block text-sm font-medium text-stone-700 mb-2">Password</label>
              <input type="password" name="password" required
                class="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="••••••••">
            </div>

            <div id="login-error" class="hidden bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded"></div>

            <button type="submit" class="w-full bg-amber-600 text-white py-3 rounded-lg font-semibold hover:bg-amber-700 transition">
              <i class="fas fa-sign-in-alt mr-2"></i> Login
            </button>
          </form>

          <div class="mt-6 text-center">
            <p class="text-stone-600">
              Don't have an account?
              <a href="#/register" class="text-amber-600 font-semibold hover:text-amber-700">Register here</a>
            </p>
          </div>
        </div>
      </div>
    `;
  }

  renderRegister() {
    return `
      <!-- Hero Section -->
      <section class="bg-gradient-to-b from-stone-50 to-white py-16 px-4 relative overflow-hidden">
        <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f5f5f4" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-40"></div>
        <div class="max-w-4xl mx-auto text-center relative z-10">
          <h1 class="text-4xl md:text-5xl font-bold text-stone-900 mb-4 tigrinya-text">
            ተመዝገብ • Register
          </h1>
          <p class="text-xl text-stone-600 max-w-2xl mx-auto">
            Join our community and start your Tigrinya learning journey
          </p>
        </div>
      </section>

      <!-- Content Section -->
      <div class="bg-white py-12 px-4">
        <div class="max-w-md mx-auto bg-white rounded-xl shadow-lg p-8">
          <h2 class="text-3xl font-bold text-center mb-8 text-stone-800">
            <i class="fas fa-user-plus text-amber-600 mr-2"></i> Register
          </h2>

          <form id="register-form" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-stone-700 mb-2">Full Name</label>
              <input type="text" name="full_name" required
                class="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="Your Full Name">
            </div>

            <div>
              <label class="block text-sm font-medium text-stone-700 mb-2">Email</label>
              <input type="email" name="email" required
                class="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="your@email.com">
            </div>

            <div>
              <label class="block text-sm font-medium text-stone-700 mb-2">Password</label>
              <input type="password" name="password" required
                class="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="••••••••">
            </div>

            <div>
              <label class="block text-sm font-medium text-stone-700 mb-2">Location</label>
              <input type="text" name="location"
                class="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="City, Country">
            </div>

            <div>
              <label class="block text-sm font-medium text-stone-700 mb-2">Bio (Optional)</label>
              <textarea name="bio" rows="3"
                class="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="Tell us about yourself..."></textarea>
            </div>

            <div class="flex items-center">
              <input type="checkbox" name="is_diaspora" id="is_diaspora" class="mr-2">
              <label for="is_diaspora" class="text-sm text-stone-700">I am part of the diaspora</label>
            </div>

            <div id="register-error" class="hidden bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded"></div>

            <button type="submit" class="w-full bg-amber-600 text-white py-3 rounded-lg font-semibold hover:bg-amber-700 transition">
              <i class="fas fa-user-plus mr-2"></i> Create Account
            </button>
          </form>

          <div class="mt-6 text-center">
            <p class="text-stone-600">
              Already have an account?
              <a href="#/login" class="text-amber-600 font-semibold hover:text-amber-700">Login here</a>
            </p>
          </div>
        </div>
      </div>
    `;
  }

  renderLessons() {
    const levels = [
      { key: '', label: 'All Levels', icon: 'fa-layer-group' },
      { key: 'beginner', label: 'Beginner', icon: 'fa-seedling' },
      { key: 'intermediate', label: 'Intermediate', icon: 'fa-chart-line' },
      { key: 'advanced', label: 'Advanced', icon: 'fa-graduation-cap' },
    ];
    const typeIcons = { geez_script: 'fa-font', audio_story: 'fa-headphones', quiz: 'fa-question-circle', translation: 'fa-language' };
    const levelColors = { beginner: 'emerald', intermediate: 'amber', advanced: 'rose' };

    return `
      <div class="min-h-screen bg-stone-50">

        <!-- Hero -->
        <section class="bg-gradient-to-b from-amber-900 to-stone-800 text-white py-16 px-4">
          <div class="max-w-4xl mx-auto text-center">
            <div class="inline-flex items-center gap-2 bg-amber-800 bg-opacity-60 text-amber-200 px-4 py-1.5 rounded-full text-sm font-medium mb-5">
              <i class="fas fa-graduation-cap"></i> ትምህርቲ ቋንቋ · Language Lessons
            </div>
            <h1 class="text-4xl lg:text-5xl font-bold mb-4">Learn Tigrinya</h1>
            <p class="text-xl text-amber-100 max-w-2xl mx-auto mb-8">
              12 structured lessons covering the Ge'ez script, vocabulary, grammar, and real-life conversation — from zero to intermediate.
            </p>
            <!-- Learning path pills -->
            <div class="flex flex-wrap justify-center gap-3 text-sm">
              <div class="bg-emerald-600 bg-opacity-80 px-4 py-2 rounded-full flex items-center gap-2">
                <i class="fas fa-seedling"></i> Beginner — Lessons 1–7
              </div>
              <div class="bg-amber-600 bg-opacity-80 px-4 py-2 rounded-full flex items-center gap-2">
                <i class="fas fa-chart-line"></i> Intermediate — Lessons 8–12
              </div>
            </div>
          </div>
        </section>

        <!-- Why learn Tigrinya callout -->
        <div class="bg-amber-50 border-b border-amber-200">
          <div class="max-w-5xl mx-auto px-4 py-5 flex flex-wrap items-center justify-center gap-6 text-sm text-stone-700">
            <div class="flex items-center gap-2"><i class="fas fa-users text-amber-600"></i> <span>Spoken by <strong>9+ million</strong> people worldwide</span></div>
            <div class="flex items-center gap-2"><i class="fas fa-globe-africa text-amber-600"></i> <span>Spoken in <strong>Tigray</strong> &amp; <strong>Eritrea</strong></span></div>
            <div class="flex items-center gap-2"><i class="fas fa-star text-amber-600"></i> <span>Ancient <strong>Ge'ez script</strong> — one of the world's oldest alphabets</span></div>
            <div class="flex items-center gap-2"><i class="fas fa-heart text-amber-600"></i> <span>Connect with your <strong>heritage & diaspora</strong></span></div>
          </div>
        </div>

        <!-- Filters & Grid -->
        <div class="max-w-6xl mx-auto px-4 py-10">

          <!-- Level filters -->
          <div class="flex flex-wrap gap-2 mb-8">
            ${levels.map(l => `
              <button onclick="app._filterLessons('${l.key}')"
                class="lesson-level-btn flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition
                  ${l.key === '' ? 'bg-amber-600 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'}"
                data-level="${l.key}">
                <i class="fas ${l.icon} text-xs"></i> ${l.label}
              </button>`).join('')}
          </div>

          <!-- Lessons grid (loaded async) -->
          <div id="lessons-container" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            ${[1,2,3,4,5,6].map(() => `
              <div class="bg-white rounded-xl border border-stone-200 p-5 animate-pulse">
                <div class="h-4 bg-stone-200 rounded w-3/4 mb-3"></div>
                <div class="h-3 bg-stone-100 rounded w-full mb-2"></div>
                <div class="h-3 bg-stone-100 rounded w-2/3"></div>
              </div>`).join('')}
          </div>
        </div>

        <!-- Ge'ez script teaser -->
        <section class="bg-gradient-to-r from-stone-800 to-stone-900 text-white py-12 px-4">
          <div class="max-w-4xl mx-auto text-center">
            <h2 class="text-2xl font-bold mb-3">The Ge'ez Script — ፊደላት</h2>
            <p class="text-stone-400 mb-6">One of the world's oldest alphabets, still in active use today. Each character represents a consonant-vowel combination.</p>
            <div class="flex flex-wrap justify-center gap-3 tigrinya-text text-3xl text-amber-400">
              ${['ሰ','ላ','ም','•','ት','ግ','ር','ኛ','•','ቋ','ን','ቋ'].map(c => `<span>${c}</span>`).join('')}
            </div>
            <p class="mt-4 text-stone-500 text-sm">ሰላም ትግርኛ ቋንቋ · Hello Tigrinya Language</p>
          </div>
        </section>

        ${this.renderFooter()}
      </div>
    `;
  }

  _filterLessons(level) {
    document.querySelectorAll('.lesson-level-btn').forEach(btn => {
      const active = btn.dataset.level === level;
      btn.className = btn.className
        .replace(/bg-amber-600 text-white|bg-white border border-stone-200 text-stone-600 hover:bg-stone-50/g, '').trim();
      btn.classList.add(...(active ? ['bg-amber-600','text-white'] : ['bg-white','border','border-stone-200','text-stone-600','hover:bg-stone-50']));
    });
    this.loadLessons(level);
  }

  // Alias kept for compatibility
  _loadLessonsIntoGrid(url) {
    const level = new URL(url, 'http://x').searchParams.get('level') || '';
    this.loadLessons(level);
  }

  renderCommunity() {
    return `
      <div class="min-h-screen bg-stone-50">

        <!-- Hero -->
        <section class="bg-gradient-to-b from-stone-800 to-stone-900 text-white py-16 px-4">
          <div class="max-w-4xl mx-auto text-center">
            <div class="inline-flex items-center gap-2 bg-stone-700 text-stone-300 px-4 py-1.5 rounded-full text-sm mb-5">
              <i class="fas fa-globe-africa"></i> ሕብረተሰብ · Tigrinya Diaspora
            </div>
            <h1 class="text-4xl font-bold mb-4">The Tigrinya Diaspora</h1>
            <p class="text-stone-300 text-xl max-w-2xl mx-auto">
              Millions of Tigrinya speakers live across six continents. TigriConnect exists to keep this community connected — through language, culture, and shared story.
            </p>
          </div>
        </section>

        <!-- Diaspora fact strip -->
        <div class="bg-amber-600 text-white">
          <div class="max-w-6xl mx-auto px-4 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div><div class="text-2xl font-bold">9M+</div><div class="text-xs text-amber-100">Speakers globally</div></div>
            <div><div class="text-2xl font-bold">50+</div><div class="text-xs text-amber-100">Countries</div></div>
            <div><div class="text-2xl font-bold">1974</div><div class="text-xs text-amber-100">Years of written history</div></div>
            <div><div class="text-2xl font-bold">2</div><div class="text-xs text-amber-100">Scripts (Ge'ez + Latin)</div></div>
          </div>
        </div>

        <div class="max-w-6xl mx-auto px-4 py-12 space-y-12">

          <!-- Where we are section -->
          <div>
            <h2 class="text-2xl font-bold text-stone-900 mb-6 flex items-center gap-3">
              <i class="fas fa-map-marker-alt text-amber-600"></i> Where the Diaspora Lives
            </h2>
            <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              ${[
                { flag: '🇺🇸', country: 'United States', cities: 'Washington DC, Dallas, Atlanta, Minneapolis', est: '~180,000' },
                { flag: '🇸🇦', country: 'Saudi Arabia', cities: 'Riyadh, Jeddah, Dammam', est: '~150,000' },
                { flag: '🇸🇩', country: 'Sudan', cities: 'Khartoum, Port Sudan, Kassala', est: '~100,000' },
                { flag: '🇩🇪', country: 'Germany', cities: 'Frankfurt, Berlin, Munich', est: '~40,000' },
                { flag: '🇬🇧', country: 'United Kingdom', cities: 'London, Birmingham, Manchester', est: '~30,000' },
                { flag: '🇮🇹', country: 'Italy', cities: 'Rome, Milan, Catania', est: '~20,000' },
                { flag: '🇸🇪', country: 'Sweden', cities: 'Stockholm, Gothenburg', est: '~18,000' },
                { flag: '🇨🇦', country: 'Canada', cities: 'Toronto, Ottawa, Vancouver', est: '~15,000' },
                { flag: '🇦🇺', country: 'Australia', cities: 'Sydney, Melbourne, Adelaide', est: '~12,000' },
              ].map(d => `
                <div class="bg-white rounded-xl border border-stone-200 shadow-sm p-4 flex items-start gap-3">
                  <div class="text-3xl">${d.flag}</div>
                  <div>
                    <div class="font-bold text-stone-900">${d.country} <span class="text-xs font-normal text-stone-400">(est. ${d.est})</span></div>
                    <div class="text-sm text-stone-500 mt-0.5">${d.cities}</div>
                  </div>
                </div>`).join('')}
            </div>
          </div>

          <!-- Community Directory (Coming Soon) -->
          <div class="bg-white rounded-2xl border border-stone-200 p-8 text-center">
            <div class="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <i class="fas fa-users text-amber-600 text-2xl"></i>
            </div>
            <h2 class="text-xl font-bold text-stone-900 mb-2">Member Directory — Coming Soon</h2>
            <p class="text-stone-500 max-w-md mx-auto mb-6">
              Create a free account to be listed in the community directory and connect directly with Tigrinya speakers near you.
            </p>
            ${this.currentUser ? `
              <a href="#/profile" class="inline-flex items-center gap-2 bg-amber-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-amber-700 transition">
                <i class="fas fa-user-edit"></i> Complete Your Profile
              </a>` : `
              <a href="#/register" class="inline-flex items-center gap-2 bg-amber-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-amber-700 transition">
                <i class="fas fa-user-plus"></i> Create Free Account
              </a>`}
          </div>

          <!-- How to get involved -->
          <div class="bg-gradient-to-r from-amber-50 to-stone-50 rounded-2xl border border-amber-200 p-8">
            <h2 class="text-2xl font-bold text-stone-900 mb-2">Be Part of the Community</h2>
            <p class="text-stone-600 mb-6">Create a free account to join the directory, share your story, and connect with Tigrinya speakers worldwide.</p>
            <div class="flex flex-wrap gap-3">
              ${this.currentUser ? `
                <a href="#/profile" class="inline-flex items-center gap-2 bg-amber-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-amber-700 transition">
                  <i class="fas fa-user-edit"></i> Update Your Profile
                </a>` : `
                <a href="#/register" class="inline-flex items-center gap-2 bg-amber-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-amber-700 transition">
                  <i class="fas fa-user-plus"></i> Join Free
                </a>
                <a href="#/login" class="inline-flex items-center gap-2 bg-white border border-stone-300 text-stone-700 px-5 py-2.5 rounded-lg font-semibold hover:bg-stone-50 transition">
                  Sign In
                </a>`}
              <a href="#/volunteer" class="inline-flex items-center gap-2 bg-stone-800 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-stone-700 transition">
                <i class="fas fa-hands-helping"></i> Volunteer
              </a>
            </div>
          </div>

        </div>

        ${this.renderFooter()}
      </div>
    `;
  }

  _filterCommunity(type) {
    document.querySelectorAll('.community-filter').forEach(btn => {
      btn.className = btn.className.replace(/bg-amber-600 text-white|bg-stone-200 text-stone-700 hover:bg-stone-300/g, '').trim();
      btn.classList.add(...(btn.id === `filter-${type}` ? ['bg-amber-600','text-white'] : ['bg-stone-200','text-stone-700','hover:bg-stone-300']));
    });
  }

  renderNews() {
    return `
      <div class="min-h-screen bg-stone-50">

        <!-- Hero -->
        <section class="bg-gradient-to-b from-stone-800 to-stone-900 text-white py-14 px-4">
          <div class="max-w-5xl mx-auto">
            <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div class="inline-flex items-center gap-2 bg-stone-700 text-stone-300 px-4 py-1.5 rounded-full text-sm mb-4">
                  <i class="fas fa-newspaper"></i> ዜና · Community News
                </div>
                <h1 class="text-4xl font-bold">Tigrinya World News</h1>
                <p class="text-stone-400 mt-2">Tigray, Eritrea, and the global Tigrinya diaspora — curated for our community.</p>
              </div>
              <a href="#/news-tip" class="shrink-0 inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition">
                <i class="fas fa-lightbulb"></i> Submit a Tip
              </a>
            </div>
          </div>
        </section>

        <!-- Category tabs -->
        <div class="bg-white border-b border-stone-200 sticky top-0 z-10">
          <div class="max-w-5xl mx-auto px-4">
            <div class="flex gap-1 overflow-x-auto py-3 scrollbar-hide">
              ${['All','Politics','Diaspora','Culture','Human Rights','Sports','Economy','Religion'].map((cat, i) => `
                <button onclick="app._filterNews('${cat}')"
                  class="news-cat-btn shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition
                    ${i === 0 ? 'bg-stone-800 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}"
                  data-cat="${cat}">
                  ${cat}
                </button>`).join('')}
            </div>
          </div>
        </div>

        <div class="max-w-5xl mx-auto px-4 py-8">

          <!-- Editorial notice -->
          <div class="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8 flex gap-3">
            <i class="fas fa-info-circle text-amber-600 mt-0.5 shrink-0"></i>
            <p class="text-sm text-stone-700">
              News articles are submitted and reviewed by the TigriConnect editorial team. 
              <a href="#/news-tip" class="text-amber-700 font-semibold underline">Submit a news tip</a> if you know something the community should hear about.
            </p>
          </div>

          <!-- News grid -->
          <div id="news-container" class="space-y-6">
            <div class="text-center py-16 text-stone-400">
              <i class="fas fa-spinner fa-spin text-4xl mb-4 block"></i>
              Loading news...
            </div>
          </div>

          <!-- External resources for now -->
          <div class="mt-12 bg-white rounded-2xl border border-stone-200 shadow-sm p-8">
            <h2 class="text-xl font-bold text-stone-900 mb-2 flex items-center gap-2">
              <i class="fas fa-external-link-alt text-amber-600"></i> Trusted External Sources
            </h2>
            <p class="text-stone-500 text-sm mb-5">While our editorial team builds up local coverage, these are trusted sources covering Tigray, Eritrea, and the Horn of Africa:</p>
            <div class="grid sm:grid-cols-2 gap-3">
              ${[
                { name: 'Tigrai Online', desc: 'News from Tigray and the region', url: 'https://tigraionline.com' },
                { name: 'Addis Standard', desc: 'Independent Ethiopian & Tigray news', url: 'https://addisstandard.com' },
                { name: 'Asmarino.com', desc: 'Independent Tigrinya-language news & commentary', url: 'https://asmarino.com' },
                { name: 'Awate.com', desc: 'Analysis & news on the Horn of Africa', url: 'https://awate.com' },
                { name: 'Horn Affairs', desc: 'Analysis of Ethiopia and the Horn', url: 'https://hornaffairs.com' },
                { name: 'VOA Tigrinya', desc: 'Voice of America — Tigrinya service', url: 'https://www.voatигрина.com' },
              ].map(s => `
                <a href="${s.url}" target="_blank" rel="noopener noreferrer"
                   class="flex items-center justify-between p-3 border border-stone-200 rounded-lg hover:bg-stone-50 transition group">
                  <div>
                    <div class="font-semibold text-stone-900 text-sm group-hover:text-amber-700">${s.name}</div>
                    <div class="text-xs text-stone-500">${s.desc}</div>
                  </div>
                  <i class="fas fa-external-link-alt text-stone-300 group-hover:text-amber-600 text-xs shrink-0 ml-2"></i>
                </a>`).join('')}
            </div>
          </div>
        </div>

        ${this.renderFooter()}
      </div>
    `;
  }

  _filterNews(cat) {
    document.querySelectorAll('.news-cat-btn').forEach(btn => {
      const active = btn.dataset.cat === cat;
      btn.className = btn.className.replace(/bg-stone-800 text-white|bg-stone-100 text-stone-600 hover:bg-stone-200/g, '').trim();
      btn.classList.add(...(active ? ['bg-stone-800','text-white'] : ['bg-stone-100','text-stone-600','hover:bg-stone-200']));
    });
  }

  renderStories() {
    const curated = [
      {
        type: 'folktale',
        typeColor: 'bg-amber-100 text-amber-700',
        icon: '📖',
        titleTi: 'ዛንታ ኣንበሳን ድሙን',
        title: 'The Lion and the Cat',
        excerpt: 'A beloved Tigrinya folktale about wisdom and humility. Long ago, the lion — king of all animals — asked the cat to teach him how to climb trees. The cat agreed, but kept one secret lesson for himself...',
        author: 'Traditional · Tigrinya Oral Tradition',
        readTime: '4 min read',
        img: 'https://raw.githubusercontent.com/global-asp/gsn-imagebank/master/0004/02.jpg'
      },
      {
        type: 'article',
        typeColor: 'bg-sky-100 text-sky-700',
        icon: '✍️',
        titleTi: 'ኣቦ ወልዱ ዝበሎ',
        title: 'What Our Elders Taught Us',
        excerpt: 'A collection of Tigrinya proverbs and the life lessons embedded in them. "ሰብ ዝሓዘ ዕዮ ይዕወት" — the person who holds on to their work will succeed. These phrases carry centuries of wisdom...',
        author: 'TigriConnect Editorial',
        readTime: '6 min read'
      },
      {
        type: 'audio story',
        typeColor: 'bg-rose-100 text-rose-700',
        icon: '🎙️',
        titleTi: 'ናፍቖት ሃገር',
        title: 'Longing for Home',
        excerpt: "A spoken-word piece by a Tigrinya diaspora member in Stockholm, Sweden, reflecting on what it means to carry your homeland in your language, your cooking, and the Ge'ez letters your mother taught you...",
        author: 'Community Voice · Stockholm, Sweden',
        readTime: '8 min listen'
      },
      {
        type: 'history',
        typeColor: 'bg-emerald-100 text-emerald-700',
        icon: '🏛️',
        titleTi: 'ታሪኽ ቋንቋ ትግርኛ',
        title: 'The History of the Tigrinya Language',
        excerpt: "Tigrinya evolved from Ge'ez, the ancient liturgical language of the Axumite Empire, shared by Tigray and Eritrea. Today it is spoken by over 9 million people across the globe. Here is its story...",
        author: 'TigriConnect Editorial',
        readTime: '10 min read'
      },
      {
        type: 'community story',
        typeColor: 'bg-violet-100 text-violet-700',
        icon: '🌍',
        titleTi: 'ሓዳር ኣብ ወጻኢ',
        title: 'Building a Home Abroad',
        excerpt: "From the Horn of Africa to Melbourne: one Tigrinya family's journey of rebuilding community abroad. How the language became the thread that kept three generations connected across continents...",
        author: 'Community Submission · Australia',
        readTime: '7 min read'
      },
      {
        type: 'culture',
        typeColor: 'bg-orange-100 text-orange-700',
        icon: '🎶',
        titleTi: 'ሙዚቃ ትግርኛ',
        title: 'The Soul of Tigrinya Music',
        excerpt: 'From the traditional krar lute to modern diaspora hip-hop — how Tigrinya artists have carried their culture across generations and continents. A guide to the music that defines a people...',
        author: 'TigriConnect Editorial',
        readTime: '5 min read'
      }
    ];

    return `
      <div class="min-h-screen">
        <!-- Hero -->
        <section class="relative bg-gradient-to-br from-rose-900 via-stone-900 to-stone-800 text-white overflow-hidden py-20 px-4">
          <div class="absolute inset-0 opacity-10" style="background-image: radial-gradient(circle at 2px 2px, #fff 1px, transparent 0); background-size: 32px 32px;"></div>
          <div class="relative max-w-5xl mx-auto text-center">
            <span class="inline-block bg-white bg-opacity-10 border border-white border-opacity-20 text-white text-sm font-semibold px-4 py-1 rounded-full mb-5">ዛንታታት</span>
            <h1 class="text-5xl md:text-6xl font-bold mb-5">Cultural Stories</h1>
            <p class="text-xl text-stone-300 max-w-2xl mx-auto mb-8">
              Folktales, oral histories, diaspora voices, and cultural essays — preserving the Tigrinya heritage one story at a time.
            </p>
            <div class="flex flex-col sm:flex-row gap-3 justify-center">
              ${this.currentUser ? `
                <button id="create-story-btn" class="bg-amber-500 hover:bg-amber-600 text-white px-7 py-3 rounded-xl font-bold transition inline-flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                  Share Your Story
                </button>
              ` : `
                <a href="#/register" class="bg-amber-500 hover:bg-amber-600 text-white px-7 py-3 rounded-xl font-bold transition inline-flex items-center gap-2">
                  Join to share your story
                </a>
              `}
              <a href="#/phrasebook" class="bg-white bg-opacity-10 hover:bg-opacity-20 border border-white border-opacity-20 text-white px-7 py-3 rounded-xl font-bold transition">
                Browse Phrasebook
              </a>
            </div>
          </div>
        </section>

        <!-- Type Filters + Community Grid -->
        <section class="py-16 bg-white">
          <div class="max-w-7xl mx-auto px-4">

            <!-- Filter bar -->
            <div class="flex flex-wrap gap-3 mb-10">
              <button data-type="article" class="story-filter px-5 py-2 bg-amber-600 text-white rounded-xl font-semibold text-sm hover:bg-amber-700 transition">Cultural Articles</button>
              <button data-type="" class="story-filter px-5 py-2 bg-stone-100 text-stone-600 rounded-xl font-semibold text-sm hover:bg-stone-200 transition">All</button>
              <button data-type="community_story" class="story-filter px-5 py-2 bg-stone-100 text-stone-600 rounded-xl font-semibold text-sm hover:bg-stone-200 transition">Community Stories</button>
              <button data-type="audio_story" class="story-filter px-5 py-2 bg-stone-100 text-stone-600 rounded-xl font-semibold text-sm hover:bg-stone-200 transition">Audio Stories</button>
              <button data-type="children" class="story-filter px-5 py-2 bg-stone-100 text-stone-600 rounded-xl font-semibold text-sm hover:bg-stone-200 transition">Children's Books</button>
            </div>

            <!-- Community-submitted stories from DB -->
            <div id="stories-container" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
              <div class="text-center py-8 col-span-full">
                <div class="inline-block w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                <p class="text-stone-500">Loading community stories…</p>
              </div>
            </div>

            <!-- Divider -->
            <div class="border-t border-stone-100 pt-14 mb-10">
              <div class="flex items-center gap-4 mb-8">
                <h2 class="text-2xl font-bold text-stone-800">Editorial &amp; Curated Stories</h2>
                <span class="bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-full">Featured</span>
              </div>
            </div>

            <!-- Curated 6-card grid -->
            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              ${curated.map(s => `
                <article class="bg-white border border-stone-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-amber-200 transition group">
                  ${s.img ? `<img src="${s.img}" alt="${s.title}" class="w-full h-48 object-cover">` : `<div class="bg-stone-50 px-6 pt-6 pb-4"><div class="flex items-center justify-between mb-3"><span class="text-xs font-bold px-3 py-1 rounded-full ${s.typeColor}">${s.type}</span><span class="text-xl">${s.icon}</span></div></div>`}
                  <div class="px-6 pt-4 pb-2">
                    ${s.img ? `<div class="flex items-center justify-between mb-2"><span class="text-xs font-bold px-3 py-1 rounded-full ${s.typeColor}">${s.type}</span><span class="text-xl">${s.icon}</span></div>` : ''}
                    <div class="tigrinya-text text-stone-500 text-sm mb-1">${s.titleTi}</div>
                    <h3 class="text-lg font-bold text-stone-800 group-hover:text-amber-600 transition mb-3">${s.title}</h3>
                  </div>
                  <div class="px-6 pb-5">
                    <p class="text-stone-500 text-sm leading-relaxed mb-4">${s.excerpt}</p>
                    <div class="flex items-center justify-between text-xs text-stone-400">
                      <span>${s.author}</span>
                      <span class="font-medium">${s.readTime}</span>
                    </div>
                  </div>
                </article>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- Proverbs strip -->
        <section class="py-14 bg-stone-900 text-white">
          <div class="max-w-5xl mx-auto px-4 text-center">
            <div class="text-xs font-bold text-stone-400 uppercase tracking-widest mb-6">Tigrinya Proverbs · ምስሌታት ትግርኛ</div>
            <div class="grid md:grid-cols-3 gap-6">
              <div class="bg-stone-800 rounded-xl p-6">
                <div class="tigrinya-text text-amber-400 text-xl mb-2">ሓደ ምስ ሓደ ይወዳደር።</div>
                <div class="text-stone-300 text-sm">"One competes with one's equal." — Know your strengths.</div>
              </div>
              <div class="bg-stone-800 rounded-xl p-6">
                <div class="tigrinya-text text-amber-400 text-xl mb-2">ኢድ ምስ ኢድ ዝሓሸ ሓይሊ ኣለዎ።</div>
                <div class="text-stone-300 text-sm">"Hand with hand has better strength." — Unity matters.</div>
              </div>
              <div class="bg-stone-800 rounded-xl p-6">
                <div class="tigrinya-text text-amber-400 text-xl mb-2">ቋንቋና ክንሕልዎ ኣለና።</div>
                <div class="text-stone-300 text-sm">"We must preserve our language." — Culture lives in words.</div>
              </div>
            </div>
          </div>
        </section>

        <!-- CTA to submit -->
        <section class="py-14 bg-amber-50 border-t border-amber-100">
          <div class="max-w-3xl mx-auto px-4 text-center">
            <div class="text-3xl mb-3">✍️</div>
            <h2 class="text-2xl font-bold text-stone-800 mb-3">Have a story to share?</h2>
            <p class="text-stone-500 mb-6">Every voice matters. Share a folktale, a memory of home, a cultural piece, or an audio story. Your submission helps preserve Tigrinya heritage for the next generation.</p>
            ${this.currentUser ? `
              <button id="create-story-btn-2" onclick="document.getElementById('create-story-btn')?.click()" class="bg-amber-600 hover:bg-amber-700 text-white font-bold px-8 py-3 rounded-xl transition">
                Submit your story
              </button>
            ` : `
              <a href="#/register" class="bg-amber-600 hover:bg-amber-700 text-white font-bold px-8 py-3 rounded-xl transition inline-block">
                Create a free account to submit
              </a>
            `}
          </div>
        </section>

        ${this.renderFooter()}
      </div>
    `;
  }

  renderStoryDetail(id) {
    return `
      <div class="min-h-screen">
        <!-- Hero Section -->
        <section class="relative bg-gradient-to-b from-stone-50 to-white overflow-hidden py-12 px-4">
          <!-- Subtle pattern overlay -->
          <div
            class="absolute inset-0 opacity-[0.03]"
            style="background-image: radial-gradient(circle at 1px 1px, #78350f 1px, transparent 0); background-size: 24px 24px;"
          ></div>

          <div class="relative max-w-4xl mx-auto">
            <div class="text-center mb-12">
              <h1 class="text-4xl font-bold text-stone-900 mb-4">
                <span class="tigrinya-text">ዛንታ</span> • Cultural Story
              </h1>
              <p class="text-xl text-stone-600">
                Explore Tigrinya cultural heritage and traditions
              </p>
            </div>
          </div>
        </section>

        <!-- Content Section -->
        <section class="py-16 bg-white">
          <div class="max-w-4xl mx-auto px-4">
            <div id="story-detail-container">
              <div class="text-center py-8">
                <i class="fas fa-spinner fa-spin text-4xl text-amber-600"></i>
                <p class="mt-4 text-stone-600">Loading story...</p>
              </div>
            </div>
          </div>
        </section>

        ${this.renderFooter()}
      </div>
    `;
  }

  renderLessonDetail(id) {
    return `
      <div class="min-h-screen bg-stone-50">
        <!-- Hero -->
        <section class="relative bg-gradient-to-b from-amber-900 to-stone-800 text-white overflow-hidden py-10 px-4">
          <div
            class="absolute inset-0 opacity-[0.04]"
            style="background-image: radial-gradient(circle at 1px 1px, #fbbf24 1px, transparent 0); background-size: 24px 24px;"
          ></div>
          <div class="relative max-w-4xl mx-auto">
            <a href="#/lessons" class="text-amber-300 hover:text-white text-sm inline-flex items-center gap-1 mb-6 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
              </svg>
              Back to Lessons
            </a>
            <div class="text-center">
              <h1 class="text-3xl font-bold mb-2">
                <span class="tigrinya-text">ትምህርቲ</span> • Lesson
              </h1>
              <p class="text-amber-200">Tigrinya Language Learning</p>
            </div>
          </div>
        </section>

        <!-- Content -->
        <section class="py-12 px-4">
          <div class="max-w-4xl mx-auto">
            <div id="lesson-detail-container">
              <div class="text-center py-16">
                <div class="inline-block w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p class="text-stone-500">Loading lesson…</p>
              </div>
            </div>
          </div>
        </section>

        ${this.renderFooter()}
      </div>
    `;
  }

  renderProfile() {
    if (!this.currentUser) {
      window.location.hash = "#/login";
      return "";
    }

    return `
      <!-- Hero Section -->
      <section class="bg-gradient-to-b from-stone-50 to-white py-16 px-4 relative overflow-hidden">
        <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f5f5f4" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-40"></div>
        <div class="max-w-4xl mx-auto text-center relative z-10">
          <h1 class="text-4xl md:text-5xl font-bold text-stone-900 mb-4 tigrinya-text">
            መለለዪ ናብ ተጠቃሚ • My Profile
          </h1>
          <p class="text-xl text-stone-600 max-w-2xl mx-auto">
            Manage your account settings and view your learning progress
          </p>
        </div>
      </section>

      <!-- Content Section -->
      <div class="bg-white py-12 px-4">
        <div class="max-w-4xl mx-auto">
          <div class="bg-white rounded-xl shadow-lg p-8">
            <h2 class="text-3xl font-bold text-stone-800 mb-8">
              <i class="fas fa-user text-amber-600 mr-2"></i> My Profile
            </h2>

            <div class="mb-8 p-6 bg-gradient-to-r from-stone-50 to-amber-50 rounded-lg">
              <div class="flex items-center space-x-4">
                <div class="w-20 h-20 bg-amber-600 rounded-full flex items-center justify-center text-white text-3xl">
                  <i class="fas fa-user"></i>
                </div>
                <div>
                  <h3 class="text-2xl font-bold text-stone-800">${
                    this.currentUser.full_name
                  }</h3>
                  <p class="text-stone-600">${this.currentUser.email}</p>
                  ${
                    this.currentUser.location
                      ? `<p class="text-stone-600"><i class="fas fa-map-marker-alt mr-1"></i> ${this.currentUser.location}</p>`
                      : ""
                  }
                  ${
                    this.currentUser.is_diaspora
                      ? '<span class="inline-block bg-amber-500 text-white text-xs px-2 py-1 rounded mt-2">Diaspora Member</span>'
                      : ""
                  }
                  ${
                    this.currentUser.is_admin
                      ? '<span class="inline-block bg-stone-600 text-white text-xs px-2 py-1 rounded mt-2 ml-2">Admin</span>'
                      : ""
                  }
                </div>
              </div>
              ${
                this.currentUser.bio
                  ? `<p class="mt-4 text-stone-700">${this.currentUser.bio}</p>`
                  : ""
              }
            </div>

            <form id="profile-form" class="space-y-6">
              <div>
                <label class="block text-sm font-medium text-stone-700 mb-2">Full Name</label>
                <input type="text" name="full_name" value="${
                  this.currentUser.full_name
                }" required
                  class="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500">
              </div>

              <div>
                <label class="block text-sm font-medium text-stone-700 mb-2">Location</label>
                <input type="text" name="location" value="${
                  this.currentUser.location || ""
                }"
                  class="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500">
              </div>

              <div>
                <label class="block text-sm font-medium text-stone-700 mb-2">Bio</label>
                <textarea name="bio" rows="4"
                  class="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500">${
                    this.currentUser.bio || ""
                  }</textarea>
              </div>

              <div class="flex items-center">
                <input type="checkbox" name="is_diaspora" id="is_diaspora_edit" ${
                  this.currentUser.is_diaspora ? "checked" : ""
                } class="mr-2">
                <label for="is_diaspora_edit" class="text-sm text-stone-700">I am part of the diaspora</label>
              </div>

              <div id="profile-message" class="hidden"></div>

              <button type="submit" class="bg-amber-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-700 transition">
                <i class="fas fa-save mr-2"></i> Update Profile
              </button>
            </form>
          </div>

          <!-- User Stats -->
          <div class="mt-8 bg-white rounded-xl shadow-lg p-8">
            <h3 class="text-2xl font-bold text-stone-800 mb-6">
              <i class="fas fa-chart-bar text-amber-600 mr-2"></i> My Progress
            </h3>
            <div id="user-stats" class="grid md:grid-cols-3 gap-6">
              <div class="text-center">
                <i class="fas fa-spinner fa-spin text-2xl text-amber-600"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      ${this.renderFooter()}
    `;
  }

  renderAdmin() {
    if (!this.currentUser || this.currentUser.is_admin !== 1) {
      return `
        <!-- Hero Section -->
        <section class="bg-gradient-to-b from-stone-50 to-white py-16 px-4 relative overflow-hidden">
          <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f5f5f4" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-40"></div>
          <div class="max-w-4xl mx-auto text-center relative z-10">
            <h1 class="text-4xl md:text-5xl font-bold text-stone-900 mb-4">
              Access Denied
            </h1>
            <p class="text-xl text-stone-600 max-w-2xl mx-auto">
              You need admin privileges to access this page
            </p>
          </div>
        </section>

        <!-- Content Section -->
        <div class="bg-white py-12 px-4">
          <div class="max-w-4xl mx-auto text-center">
            <i class="fas fa-lock text-6xl text-amber-600 mb-4"></i>
            <h2 class="text-3xl font-bold text-stone-800 mb-4">Access Denied</h2>
            <p class="text-xl text-stone-600 mb-8">You need admin privileges to access this page.</p>
            <a href="#/" class="bg-amber-600 text-white px-6 py-3 rounded-lg hover:bg-amber-700 transition">
              <i class="fas fa-home mr-2"></i> Go Home
            </a>
          </div>
        </div>
      `;
    }

    return `
      <!-- Hero Section -->
      <section class="bg-gradient-to-b from-stone-50 to-white py-16 px-4 relative overflow-hidden">
        <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f5f5f4" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-40"></div>
        <div class="max-w-4xl mx-auto text-center relative z-10">
          <h1 class="text-4xl md:text-5xl font-bold text-stone-900 mb-4 tigrinya-text">
            መራኸቢ ሰሌዳ • Admin Dashboard
          </h1>
          <p class="text-xl text-stone-600 max-w-2xl mx-auto">
            Manage content and oversee the TigriConnect platform
          </p>
        </div>
      </section>

      <!-- Content Section -->
      <div class="bg-white py-12 px-4">
        <div class="max-w-7xl mx-auto">
          <h1 class="text-4xl font-bold text-stone-800 mb-8">
            <i class="fas fa-cog text-amber-600 mr-2"></i> Admin Dashboard
          </h1>

          <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div class="bg-white rounded-lg shadow p-6 border border-stone-200">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-stone-600 text-sm">Total Users</p>
                  <p id="admin-users-count" class="text-3xl font-bold text-stone-800">...</p>
                </div>
                <i class="fas fa-users text-4xl text-amber-600"></i>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow p-6 border border-stone-200">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-stone-600 text-sm">Lessons</p>
                  <p id="admin-lessons-count" class="text-3xl font-bold text-stone-800">...</p>
                </div>
                <i class="fas fa-book text-4xl text-amber-600"></i>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow p-6 border border-stone-200">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-stone-600 text-sm">News Articles</p>
                  <p id="admin-news-count" class="text-3xl font-bold text-stone-800">...</p>
                </div>
                <i class="fas fa-newspaper text-4xl text-amber-600"></i>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow p-6 border border-stone-200">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-stone-600 text-sm">Stories</p>
                  <p id="admin-stories-count" class="text-3xl font-bold text-stone-800">...</p>
                </div>
                <i class="fas fa-book-open text-4xl text-amber-600"></i>
              </div>
            </div>
          </div>

          <div class="grid md:grid-cols-3 gap-6">
            <button onclick="app.showAdminSection('lessons')"
              class="bg-amber-600 text-white p-6 rounded-lg hover:bg-amber-700 transition text-left">
              <i class="fas fa-book text-3xl mb-4"></i>
              <h3 class="text-xl font-bold">Manage Lessons</h3>
              <p class="text-amber-100 text-sm mt-2">Create, edit, and organize language lessons</p>
            </button>

            <button onclick="app.showAdminSection('news')"
              class="bg-amber-600 text-white p-6 rounded-lg hover:bg-amber-700 transition text-left">
              <i class="fas fa-newspaper text-3xl mb-4"></i>
              <h3 class="text-xl font-bold">Manage News</h3>
              <p class="text-amber-100 text-sm mt-2">Post and manage community news</p>
            </button>

            <button onclick="app.showAdminSection('stories')"
              class="bg-amber-600 text-white p-6 rounded-lg hover:bg-amber-700 transition text-left">
              <i class="fas fa-book-open text-3xl mb-4"></i>
              <h3 class="text-xl font-bold">Manage Stories</h3>
              <p class="text-amber-100 text-sm mt-2">Moderate and publish cultural stories</p>
            </button>
          </div>
        </div>
      </div>
      ${this.renderFooter()}
    `;
  }

  // ══════════════════════════════════════════════════════════════════════
  //  RESOURCE HUB
  // ══════════════════════════════════════════════════════════════════════
  async renderResources() {
    const categories = [
      { key: 'all',            label: 'All',              icon: 'fa-th-large' },
      { key: 'language_tools', label: 'Language Tools',   icon: 'fa-language' },
      { key: 'legal',          label: 'Legal & Rights',   icon: 'fa-balance-scale' },
      { key: 'health',         label: 'Health',           icon: 'fa-heartbeat' },
      { key: 'education',      label: 'Education',        icon: 'fa-graduation-cap' },
      { key: 'diaspora_orgs',  label: 'Diaspora Orgs',   icon: 'fa-globe' },
      { key: 'media',          label: 'Media',            icon: 'fa-newspaper' },
      { key: 'culture',        label: 'Culture',          icon: 'fa-drum' },
      { key: 'business',       label: 'Business',         icon: 'fa-briefcase' },
    ];

    let resources = [];
    try {
      const res = await axios.get('/api/resources');
      resources = res.data?.resources || [];
    } catch (e) { /* show empty state */ }

    const renderCard = r => `
      <div class="bg-white rounded-xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col gap-3" data-cat="${r.category}">
        <div class="flex items-start justify-between gap-2">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap mb-1">
              ${r.is_verified ? '<span class="inline-flex items-center gap-1 text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-2 py-0.5"><i class="fas fa-check-circle text-xs"></i> Verified</span>' : '<span class="text-xs bg-stone-100 text-stone-500 rounded-full px-2 py-0.5">Community</span>'}
            </div>
            <h3 class="font-semibold text-stone-900 text-base leading-snug">${r.title}</h3>
          </div>
          <a href="${r.url}" target="_blank" rel="noopener noreferrer"
             class="shrink-0 bg-amber-600 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-amber-700 transition flex items-center gap-1">
            <i class="fas fa-external-link-alt text-xs"></i> Visit
          </a>
        </div>
        <p class="text-stone-600 text-sm leading-relaxed">${r.description || ''}</p>
        <div class="flex items-center justify-between mt-auto pt-2 border-t border-stone-100">
          <span class="text-xs text-stone-400 capitalize">${(r.category || '').replace(/_/g, ' ')}${r.country ? ' · ' + r.country : ''}</span>
          <button onclick="app._upvoteResource(${r.id}, this)" class="text-xs text-stone-400 hover:text-amber-600 flex items-center gap-1 transition">
            <i class="fas fa-thumbs-up"></i> <span>${r.upvotes || 0}</span>
          </button>
        </div>
      </div>`;

    const grouped = {};
    resources.forEach(r => {
      if (!grouped[r.category]) grouped[r.category] = [];
      grouped[r.category].push(r);
    });

    return `
      <div class="min-h-screen bg-stone-50">
        <!-- Header -->
        <section class="bg-gradient-to-b from-amber-900 to-stone-800 text-white py-14 px-4">
          <div class="max-w-5xl mx-auto text-center">
            <div class="inline-flex items-center gap-2 bg-amber-800 bg-opacity-60 text-amber-200 px-4 py-1.5 rounded-full text-sm font-medium mb-5">
              <i class="fas fa-archive"></i> ጸጋታት · Resource Hub
            </div>
            <h1 class="text-4xl font-bold mb-3">Community Resource Hub</h1>
            <p class="text-amber-100 text-lg max-w-2xl mx-auto">Curated tools, services, and organisations for the global Tigrinya-speaking community.</p>
            ${this.currentUser ? `
            <button onclick="app._showResourceSubmitForm()"
              class="mt-6 inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white font-semibold px-5 py-2.5 rounded-lg transition">
              <i class="fas fa-plus"></i> Submit a Resource
            </button>` : `
            <p class="mt-4 text-amber-300 text-sm"><a href="#/login" class="underline">Sign in</a> to submit a resource.</p>`}
          </div>
        </section>

        <!-- Category Tabs -->
        <div class="sticky top-0 z-20 bg-white border-b border-stone-200 shadow-sm">
          <div class="max-w-6xl mx-auto px-4">
            <div class="flex gap-1 overflow-x-auto py-3 scrollbar-hide">
              ${categories.map(cat => `
                <button onclick="app._switchResourceCat('${cat.key}')"
                  class="resource-tab shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition whitespace-nowrap
                    ${cat.key === 'all' ? 'bg-amber-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}"
                  data-cat="${cat.key}">
                  <i class="fas ${cat.icon} text-xs"></i> ${cat.label}
                </button>`).join('')}
            </div>
          </div>
        </div>

        <!-- Cards Grid -->
        <div class="max-w-6xl mx-auto px-4 py-10">
          ${resources.length === 0 ? `
            <div class="text-center py-20 text-stone-400">
              <div class="text-5xl mb-4">📂</div>
              <p class="text-lg font-semibold text-stone-600 mb-2">No resources yet in this category</p>
              <p class="text-stone-400">Be the first to submit one using the button above.</p>
            </div>` : `
            <div id="resource-grid" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              ${resources.map(renderCard).join('')}
            </div>
            <p id="resource-empty" class="hidden text-center py-16 text-stone-400 text-lg">No resources in this category yet.</p>`}
        </div>

        ${this.renderFooter()}
      </div>

      <!-- Submit Resource Modal (hidden) -->
      <div id="resource-modal" class="hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-xl font-bold text-stone-900">Submit a Resource</h2>
            <button onclick="document.getElementById('resource-modal').classList.add('hidden')" class="text-stone-400 hover:text-stone-600 text-2xl leading-none">&times;</button>
          </div>
          <form id="resource-form" onsubmit="app._submitResource(event)" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-stone-700 mb-1">Title *</label>
              <input name="title" required placeholder="e.g. Keyman Tigrinya Keyboard"
                class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-stone-700 mb-1">URL *</label>
              <input name="url" type="url" required placeholder="https://"
                class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-stone-700 mb-1">Description *</label>
              <textarea name="description" required rows="2" placeholder="Brief description of what this resource offers"
                class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500"></textarea>
            </div>
            <div>
              <label class="block text-sm font-medium text-stone-700 mb-1">Category *</label>
              <select name="category" required class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
                <option value="">Select category…</option>
                <option value="language_tools">Language Tools</option>
                <option value="legal">Legal &amp; Rights</option>
                <option value="health">Health</option>
                <option value="education">Education</option>
                <option value="diaspora_orgs">Diaspora Organisations</option>
                <option value="media">Media</option>
                <option value="culture">Culture</option>
                <option value="business">Business</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-stone-700 mb-1">Country (optional)</label>
              <input name="country" placeholder="e.g. US, UK, AU"
                class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500">
            </div>
            <button type="submit" class="w-full bg-amber-600 text-white py-2.5 rounded-lg font-semibold hover:bg-amber-700 transition">
              Submit for Review
            </button>
          </form>
        </div>
      </div>`;
  }

  _switchResourceCat(key) {
    // Update tab styles
    document.querySelectorAll('.resource-tab').forEach(btn => {
      const active = btn.dataset.cat === key;
      btn.className = btn.className
        .replace(/bg-amber-600 text-white|bg-stone-100 text-stone-600 hover:bg-stone-200/g, '')
        .trim();
      btn.classList.add(...(active
        ? ['bg-amber-600', 'text-white']
        : ['bg-stone-100', 'text-stone-600', 'hover:bg-stone-200']));
    });
    // Filter cards
    const cards = document.querySelectorAll('#resource-grid > div[data-cat]');
    let visible = 0;
    cards.forEach(card => {
      const show = key === 'all' || card.dataset.cat === key;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    const empty = document.getElementById('resource-empty');
    if (empty) empty.classList.toggle('hidden', visible > 0);
  }

  _showResourceSubmitForm() {
    const modal = document.getElementById('resource-modal');
    if (modal) modal.classList.remove('hidden');
  }

  async _submitResource(e) {
    e.preventDefault();
    if (!this.currentUser) { this.showNotification('Please sign in first.', 'error'); return; }
    const form = e.target;
    const data = {
      title:       form.title.value.trim(),
      url:         form.url.value.trim(),
      description: form.description.value.trim(),
      category:    form.category.value,
      country:     form.country.value.trim() || null,
    };
    try {
      await axios.post('/api/resources', data, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
      document.getElementById('resource-modal').classList.add('hidden');
      form.reset();
      this.showNotification('Resource submitted — thank you! It will appear after review.', 'success');
    } catch (err) {
      this.showNotification(err.response?.data?.error || 'Failed to submit resource.', 'error');
    }
  }

  async _upvoteResource(id, btn) {
    if (!this.currentUser) { this.showNotification('Sign in to upvote resources.', 'error'); return; }
    try {
      const res = await axios.post(`/api/resources/${id}/upvote`, {}, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
      const span = btn.querySelector('span');
      if (span) span.textContent = res.data.upvotes ?? (parseInt(span.textContent) + 1);
    } catch (e) { /* silent */ }
  }

  // ══════════════════════════════════════════════════════════════════════
  //  PHRASEBOOK
  // ══════════════════════════════════════════════════════════════════════
  renderPhrasebook() {
    const sections = [
      { title: 'Greetings · ሰላምታ', icon: 'fa-hand-wave', phrases: [
        { ti: 'ሰላም',              tr: 'Selam',              en: 'Hello / Peace' },
        { ti: 'ከመይ ኣለኻ?',        tr: 'Kemey alekha?',      en: 'How are you? (to m)' },
        { ti: 'ከመይ ኣለኺ?',        tr: 'Kemey alekhi?',      en: 'How are you? (to f)' },
        { ti: 'ጽቡቕ ኣለኹ',         tr: 'Tsbuq alekhu',       en: 'I am fine' },
        { ti: 'ምስጋና',             tr: 'Misgana',            en: 'Thank you' },
        { ti: 'ይቕሬታ',            tr: 'Yiqreta',            en: 'Sorry / Excuse me' },
        { ti: 'ሕያው ኩን',          tr: 'Hiyaw kun',          en: 'Goodbye (stay well)' },
      ]},
      { title: 'Introductions · ምቕራብ ርእሰ-ብርእሲ', icon: 'fa-user', phrases: [
        { ti: 'ስመይ ... እዩ',       tr: 'Ismey … eyu',        en: 'My name is …' },
        { ti: 'ካበይ ኢኻ?',         tr: 'Kabeyi ikha?',       en: 'Where are you from?' },
        { ti: 'ካብ ትግራይ እየ',     tr: 'Kab Tigray eye',     en: 'I am from Tigray' },
        { ti: 'ትግርኛ ትዛረብ ዶ?',    tr: 'Tigrinya tzareb do?',en: 'Do you speak Tigrinya?' },
        { ti: 'ቁሩብ ትግርኛ እፈልጥ',  tr: 'Qurub Tigrinya efelt',en: 'I know a little Tigrinya' },
      ]},
      { title: 'Food & Drink · መግቢ', icon: 'fa-utensils', phrases: [
        { ti: 'ጥዑም እዩ',           tr: 'Tsuem eyu',          en: 'It is delicious' },
        { ti: 'ዳቦ',               tr: 'Dabo',               en: 'Bread' },
        { ti: 'ሽሮ',               tr: 'Shiro',              en: 'Chickpea stew' },
        { ti: 'ጽጌ',               tr: 'Tsige',              en: 'Tea' },
        { ti: 'ማይ ደሊ ኢኻ?',       tr: 'May deli ikha?',     en: 'Do you want water?' },
        { ti: 'ጽጉዕ ዝበለ',         tr: 'Tsigue zbele',       en: 'I am full / satisfied' },
      ]},
      { title: 'Emergency · ህጹጽ', icon: 'fa-ambulance', phrases: [
        { ti: 'ሓግዙኒ!',           tr: 'Hagzuni!',           en: 'Help me!' },
        { ti: 'ሓኪም ደሊ ኢኻ',       tr: 'Hakim deli ikha',    en: 'I need a doctor' },
        { ti: 'ፖሊስ ጸዋዕ',          tr: 'Polis tsewaw',       en: 'Call the police' },
        { ti: 'ሆስፒታል ናበይ እዩ?',   tr: 'Hospital nabey eyu?',en: 'Where is the hospital?' },
      ]},
      { title: 'Travel · ጉዕዞ', icon: 'fa-plane', phrases: [
        { ti: 'ናበይ ትኸይድ?',       tr: 'Nabey tkheyd?',      en: 'Where are you going?' },
        { ti: 'ባቡር ምዓት ይምጻእ?',   tr: 'Babur mueat yimtsae?',en: 'When does the train come?' },
        { ti: 'ክሳብ ክንደይ እዩ?',    tr: 'Kisab kindey eyu?',  en: 'How much is it?' },
        { ti: 'ካርታ ኣለካ ዶ?',      tr: 'Karta aleka do?',    en: 'Do you have a map?' },
      ]},
      { title: 'Numbers · ቁጽርታት', icon: 'fa-sort-numeric-up', phrases: [
        { ti: 'ሓደ',    tr: 'Hade',   en: 'One' },
        { ti: 'ክልተ',   tr: 'Kilte',  en: 'Two' },
        { ti: 'ሰለስተ',  tr: 'Seleste',en: 'Three' },
        { ti: 'ኣርባዕተ', tr: 'Arbaete',en: 'Four' },
        { ti: 'ሓሙሽተ',  tr: 'Hamushte',en: 'Five' },
        { ti: 'ሽድሽተ',  tr: 'Shidishte',en: 'Six' },
        { ti: 'ሸውዓተ',  tr: 'Shewate',en: 'Seven' },
        { ti: 'ሸሞንተ',  tr: 'Shemonte',en: 'Eight' },
        { ti: 'ትሽዓተ',  tr: 'Tishate',en: 'Nine' },
        { ti: 'ዓሰርተ',  tr: 'Aserte', en: 'Ten' },
      ]},
    ];

    return `
      <div class="min-h-screen bg-stone-50">
        <section class="bg-gradient-to-b from-amber-900 to-stone-800 text-white py-14 px-4">
          <div class="max-w-4xl mx-auto text-center">
            <div class="inline-flex items-center gap-2 bg-amber-800 bg-opacity-60 text-amber-200 px-4 py-1.5 rounded-full text-sm font-medium mb-5">
              <i class="fas fa-book-open"></i> ሓረጋት · Phrasebook
            </div>
            <h1 class="text-4xl font-bold mb-3">Tigrinya Phrasebook</h1>
            <p class="text-amber-100 text-lg">Essential phrases for everyday use — with Ge'ez script, romanisation, and English.</p>
            <button onclick="window.print()" class="mt-5 inline-flex items-center gap-2 bg-white bg-opacity-10 hover:bg-opacity-20 border border-white border-opacity-30 text-white px-4 py-2 rounded-lg text-sm transition">
              <i class="fas fa-print"></i> Print / Save as PDF
            </button>
          </div>
        </section>

        <div class="max-w-4xl mx-auto px-4 py-10 space-y-10">
          ${sections.map(sec => `
            <div class="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
              <div class="bg-stone-50 border-b border-stone-200 px-6 py-4 flex items-center gap-3">
                <i class="fas ${sec.icon} text-amber-600 text-lg"></i>
                <h2 class="text-lg font-bold text-stone-900">${sec.title}</h2>
              </div>
              <div class="divide-y divide-stone-100">
                ${sec.phrases.map(p => `
                  <div class="px-6 py-4 grid grid-cols-3 gap-4 hover:bg-stone-50 transition">
                    <div class="tigrinya-text text-xl font-bold text-stone-900">${p.ti}</div>
                    <div class="text-amber-700 italic text-sm self-center">${p.tr}</div>
                    <div class="text-stone-600 text-sm self-center">${p.en}</div>
                  </div>`).join('')}
              </div>
            </div>`).join('')}
        </div>

        ${this.renderFooter()}
      </div>`;
  }

  // ══════════════════════════════════════════════════════════════════════
  //  ABOUT PAGE
  // ══════════════════════════════════════════════════════════════════════
  renderAbout() {
    return `
      <div class="min-h-screen bg-stone-50">
        <section class="bg-gradient-to-b from-amber-900 to-stone-800 text-white py-16 px-4">
          <div class="max-w-3xl mx-auto text-center">
            <h1 class="text-4xl font-bold mb-4">About TigriConnect</h1>
            <p class="text-amber-100 text-xl">Preserving language. Connecting community. Empowering the diaspora.</p>
          </div>
        </section>

        <div class="max-w-3xl mx-auto px-4 py-12 space-y-10">

          <!-- Mission -->
          <div class="bg-white rounded-2xl shadow-sm border border-stone-200 p-8">
            <h2 class="text-2xl font-bold text-stone-900 mb-4 flex items-center gap-3">
              <i class="fas fa-heart text-amber-600"></i> Our Mission
            </h2>
            <p class="text-stone-700 leading-relaxed text-lg">
              TigriConnect is a free, community-powered platform for the global Tigrinya-speaking diaspora.
              We believe that language is the heartbeat of culture — and that preserving Tigrinya for future
              generations requires both digital tools and a living community of speakers, learners, and storytellers.
            </p>
            <p class="text-stone-700 leading-relaxed mt-4">
              Built by and for the diaspora, TigriConnect offers interactive lessons, cultural stories, curated
              resources, and a diaspora hub — all free, all bilingual, all rooted in community values.
            </p>
          </div>

          <!-- Ternafit Connection -->
          <div class="bg-amber-50 rounded-2xl border border-amber-200 p-8">
            <h2 class="text-2xl font-bold text-stone-900 mb-4 flex items-center gap-3">
              <i class="fas fa-link text-amber-600"></i> Part of the Ternafit Ecosystem
            </h2>
            <p class="text-stone-700 leading-relaxed">
              TigriConnect is a sister project of <a href="https://ternafit.org" target="_blank" rel="noopener"
              class="text-amber-700 font-semibold underline">Ternafit.org</a> — a Tigrinya digital content and
              e-learning platform. Together, these projects form a growing ecosystem of Tigrinya digital resources
              for learners and community members worldwide.
            </p>
          </div>

          <!-- FAQ -->
          <div class="bg-white rounded-2xl shadow-sm border border-stone-200 p-8">
            <h2 class="text-2xl font-bold text-stone-900 mb-6 flex items-center gap-3">
              <i class="fas fa-question-circle text-amber-600"></i> Frequently Asked Questions
            </h2>
            <div class="space-y-6">
              ${[
                ['Is TigriConnect free?', 'Yes — completely free, for everyone, forever. No paywalls, no subscriptions.'],
                ['Who can join?', 'Anyone interested in Tigrinya language and culture. Whether you are a heritage speaker, a diaspora learner, or simply curious — you are welcome.'],
                ['How is my data used?', 'We collect only what is necessary to run the platform. We never sell your data. See our privacy commitment for details.'],
                ['Can I submit content?', 'Yes! Registered users can submit community stories and news tips. All submissions are reviewed before publication.'],
                ['How do I report inappropriate content?', 'Each story and news article has a Report button. Use it to flag content for our moderation team, who review all reports promptly.'],
              ].map(([q, a]) => `
                <div class="border-b border-stone-100 pb-5 last:border-0 last:pb-0">
                  <h3 class="font-semibold text-stone-900 mb-2">${q}</h3>
                  <p class="text-stone-600 text-sm leading-relaxed">${a}</p>
                </div>`).join('')}
            </div>
          </div>

          <!-- CTA -->
          <div class="text-center py-4">
            <p class="text-stone-600 mb-4">Want to contribute more directly?</p>
            <a href="#/volunteer" class="inline-flex items-center gap-2 bg-amber-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-amber-700 transition">
              <i class="fas fa-hands-helping"></i> Volunteer with Us
            </a>
          </div>
        </div>

        ${this.renderFooter()}
      </div>`;
  }

  // ══════════════════════════════════════════════════════════════════════
  //  VOLUNTEER PAGE
  // ══════════════════════════════════════════════════════════════════════
  renderVolunteer() {
    const roles = [
      { icon: 'fa-pen',          title: 'Story Writer',       desc: 'Write cultural stories, articles, and educational content in Tigrinya or English.' },
      { icon: 'fa-chalkboard-teacher', title: 'Educator',     desc: 'Help create or review Tigrinya language lessons and learning materials.' },
      { icon: 'fa-microphone',   title: 'Voice Artist',       desc: 'Record audio pronunciations and story narrations in Tigrinya.' },
      { icon: 'fa-shield-alt',   title: 'Moderator',          desc: 'Help review community submissions and keep the platform safe and welcoming.' },
      { icon: 'fa-archive',      title: 'Resource Curator',   desc: 'Research and submit curated resources for the diaspora community.' },
      { icon: 'fa-language',     title: 'Translator',         desc: 'Help translate platform content between Tigrinya, English, and Arabic.' },
    ];

    return `
      <div class="min-h-screen bg-stone-50">
        <section class="bg-gradient-to-b from-amber-900 to-stone-800 text-white py-16 px-4">
          <div class="max-w-3xl mx-auto text-center">
            <h1 class="text-4xl font-bold mb-4">Volunteer with TigriConnect</h1>
            <p class="text-amber-100 text-xl">Your skills can help preserve Tigrinya culture for future generations.</p>
          </div>
        </section>

        <div class="max-w-4xl mx-auto px-4 py-12">

          <!-- Role Cards -->
          <h2 class="text-2xl font-bold text-stone-900 mb-6">Open Volunteer Roles</h2>
          <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
            ${roles.map(r => `
              <div class="bg-white rounded-xl border border-stone-200 shadow-sm p-5">
                <div class="w-10 h-10 bg-amber-100 text-amber-700 rounded-lg flex items-center justify-center mb-3">
                  <i class="fas ${r.icon}"></i>
                </div>
                <h3 class="font-bold text-stone-900 mb-1">${r.title}</h3>
                <p class="text-stone-600 text-sm leading-relaxed">${r.desc}</p>
              </div>`).join('')}
          </div>

          <!-- Application Form -->
          <div class="bg-white rounded-2xl shadow-sm border border-stone-200 p-8">
            <h2 class="text-2xl font-bold text-stone-900 mb-6 flex items-center gap-3">
              <i class="fas fa-paper-plane text-amber-600"></i> Apply to Volunteer
            </h2>
            <form id="volunteer-form" onsubmit="app._submitVolunteer(event)" class="space-y-5">
              <div class="grid sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-stone-700 mb-1">Your Name *</label>
                  <input name="name" required placeholder="Full name"
                    class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500">
                </div>
                <div>
                  <label class="block text-sm font-medium text-stone-700 mb-1">Email *</label>
                  <input name="email" type="email" required placeholder="your@email.com"
                    class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500">
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-stone-700 mb-1">Role of Interest *</label>
                <select name="role" required class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500">
                  <option value="">Select a role…</option>
                  ${roles.map(r => `<option value="${r.title}">${r.title}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-stone-700 mb-1">Tell us about yourself *</label>
                <textarea name="bio" required rows="4" placeholder="Your background, skills, and why you'd like to volunteer…"
                  class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500"></textarea>
              </div>
              <button type="submit" class="w-full bg-amber-600 text-white py-3 rounded-xl font-semibold hover:bg-amber-700 transition">
                Submit Application
              </button>
            </form>
          </div>
        </div>

        ${this.renderFooter()}
      </div>`;
  }

  async _submitVolunteer(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
      title: `[Volunteer Application] ${form.role.value} — ${form.name.value}`,
      description: form.bio.value,
      submitter_name: form.name.value,
      submitter_email: form.email.value,
    };
    try {
      const token = this.token;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await axios.post('/api/reports/news-tip', data, { headers });
      form.reset();
      this.showNotification('Application submitted — we will be in touch soon. Thank you!', 'success');
    } catch (err) {
      this.showNotification(err.response?.data?.error || 'Failed to submit — please try again.', 'error');
    }
  }

  // ══════════════════════════════════════════════════════════════════════
  //  NEWS TIP PAGE
  // ══════════════════════════════════════════════════════════════════════
  renderNewsDetail(id) {
    return `
      <div class="min-h-screen bg-stone-50">
        <!-- Hero -->
        <section class="relative bg-gradient-to-b from-stone-800 to-stone-900 text-white py-10 px-4">
          <div class="relative max-w-4xl mx-auto">
            <a href="#/news" class="text-stone-300 hover:text-white text-sm inline-flex items-center gap-1 mb-6 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
              </svg>
              Back to News
            </a>
            <div class="text-center">
              <h1 class="text-3xl font-bold mb-2">
                <span class="tigrinya-text">ዜና</span> · News
              </h1>
              <p class="text-stone-400">Tigrinya World News</p>
            </div>
          </div>
        </section>

        <!-- Content -->
        <section class="py-12 px-4">
          <div class="max-w-4xl mx-auto">
            <div id="news-detail-container">
              <div class="text-center py-16">
                <div class="inline-block w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p class="text-stone-500">Loading article…</p>
              </div>
            </div>
          </div>
        </section>

        ${this.renderFooter()}
      </div>
    `;
  }

  renderNewsTip() {
    return `
      <div class="min-h-screen bg-stone-50">
        <section class="bg-gradient-to-b from-amber-900 to-stone-800 text-white py-16 px-4">
          <div class="max-w-3xl mx-auto text-center">
            <h1 class="text-4xl font-bold mb-4">Submit a News Tip</h1>
            <p class="text-amber-100 text-lg">Know something the community should hear about? Share it with our editorial team.</p>
          </div>
        </section>

        <div class="max-w-2xl mx-auto px-4 py-12">
          <div class="bg-white rounded-2xl shadow-sm border border-stone-200 p-8">
            <form id="news-tip-form" onsubmit="app._submitNewsTip(event)" class="space-y-5">
              <div>
                <label class="block text-sm font-medium text-stone-700 mb-1">Headline / Title *</label>
                <input name="title" required placeholder="Brief headline describing the news"
                  class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500">
              </div>
              <div>
                <label class="block text-sm font-medium text-stone-700 mb-1">Description *</label>
                <textarea name="description" required rows="5" placeholder="Tell us what you know — the more detail, the better…"
                  class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500"></textarea>
              </div>
              <div>
                <label class="block text-sm font-medium text-stone-700 mb-1">Source URL (optional)</label>
                <input name="source_url" type="url" placeholder="https://…"
                  class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500">
              </div>
              <div class="grid sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-stone-700 mb-1">Your Name (optional)</label>
                  <input name="submitter_name" placeholder="Anonymous"
                    class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500">
                </div>
                <div>
                  <label class="block text-sm font-medium text-stone-700 mb-1">Your Email (optional)</label>
                  <input name="submitter_email" type="email" placeholder="For follow-up"
                    class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500">
                </div>
              </div>
              <p class="text-xs text-stone-400">Tips may be submitted anonymously. Your contact details, if provided, are used only for editorial follow-up and are never published.</p>
              <button type="submit" class="w-full bg-amber-600 text-white py-3 rounded-xl font-semibold hover:bg-amber-700 transition">
                <i class="fas fa-paper-plane mr-2"></i> Submit Tip
              </button>
            </form>
          </div>
        </div>

        ${this.renderFooter()}
      </div>`;
  }

  async _submitNewsTip(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
      title:           form.title.value.trim(),
      description:     form.description.value.trim(),
      source_url:      form.source_url.value.trim() || null,
      submitter_name:  form.submitter_name.value.trim() || null,
      submitter_email: form.submitter_email.value.trim() || null,
    };
    try {
      const headers = this.token ? { Authorization: `Bearer ${this.token}` } : {};
      await axios.post('/api/reports/news-tip', data, { headers });
      form.reset();
      this.showNotification('Thank you — your tip has been received!', 'success');
    } catch (err) {
      this.showNotification(err.response?.data?.error || 'Failed to submit — please try again.', 'error');
    }
  }

  // ══════════════════════════════════════════════════════════════════════
  //  CONTENT REPORTING
  // ══════════════════════════════════════════════════════════════════════
  renderReportButton(contentType, contentId) {
    if (!this.currentUser) return '';
    return `<button onclick="app._showReportModal('${contentType}', ${contentId})"
      class="inline-flex items-center gap-1 text-xs text-stone-400 hover:text-red-500 transition mt-1">
      <i class="fas fa-flag text-xs"></i> Report
    </button>`;
  }

  _showReportModal(contentType, contentId) {
    const existing = document.getElementById('report-modal');
    if (existing) existing.remove();

    const reasons = [
      ['spam',          'Spam'],
      ['hate_speech',   'Hate Speech'],
      ['misinformation','Misinformation'],
      ['inappropriate', 'Inappropriate Content'],
      ['other',         'Other'],
    ];

    const modal = document.createElement('div');
    modal.id = 'report-modal';
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-bold text-stone-900"><i class="fas fa-flag text-red-500 mr-2"></i>Report Content</h2>
          <button onclick="document.getElementById('report-modal').remove()" class="text-stone-400 hover:text-stone-600 text-2xl leading-none">&times;</button>
        </div>
        <form onsubmit="app._submitReport(event, '${contentType}', ${contentId})" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-stone-700 mb-2">Reason *</label>
            <div class="space-y-2">
              ${reasons.map(([val, label]) => `
                <label class="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="reason" value="${val}" required class="text-amber-600">
                  <span class="text-sm text-stone-700">${label}</span>
                </label>`).join('')}
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-stone-700 mb-1">Additional details (optional)</label>
            <textarea name="details" rows="3" placeholder="Describe the issue…"
              class="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500"></textarea>
          </div>
          <button type="submit" class="w-full bg-red-600 text-white py-2.5 rounded-lg font-semibold hover:bg-red-700 transition">
            Submit Report
          </button>
        </form>
      </div>`;
    document.body.appendChild(modal);
  }

  async _submitReport(e, contentType, contentId) {
    e.preventDefault();
    const form = e.target;
    try {
      await axios.post('/api/reports', {
        content_type: contentType,
        content_id:   contentId,
        reason:       form.reason.value,
        details:      form.details.value.trim() || null,
      }, { headers: { Authorization: `Bearer ${this.token}` } });
      document.getElementById('report-modal')?.remove();
      this.showNotification('Report submitted — thank you.', 'success');
    } catch (err) {
      this.showNotification(err.response?.data?.error || 'Failed to submit report.', 'error');
    }
  }

  renderDevelopment() {
    return `
      <div class="min-h-screen bg-gradient-to-b from-stone-50 to-white py-12 px-4">
        <div class="max-w-7xl mx-auto">
          <!-- Hero Section -->
          <div class="text-center mb-12">
            <h1 class="text-4xl md:text-5xl font-bold text-stone-800 mb-4">
              <i class="fas fa-graduation-cap text-amber-600 mr-2"></i>
              <span class="tigrinya-text">ማእከል ዕብየት</span> • Development Center
            </h1>
            <p class="text-xl text-stone-600 mb-6">
              Empowering the Tigrinya community through professional development and e-learning
            </p>
            <div class="flex flex-wrap justify-center gap-4">
              <span class="bg-amber-100 text-amber-800 px-4 py-2 rounded-full text-sm font-semibold">
                <i class="fas fa-users mr-1"></i> 500+ Learners
              </span>
              <span class="bg-stone-100 text-stone-800 px-4 py-2 rounded-full text-sm font-semibold">
                <i class="fas fa-book mr-1"></i> 50+ Resources
              </span>
              <span class="bg-amber-100 text-amber-800 px-4 py-2 rounded-full text-sm font-semibold">
                <i class="fas fa-certificate mr-1"></i> Free Certificates
              </span>
            </div>
          </div>

          <!-- Main Categories -->
          <div class="grid md:grid-cols-3 gap-8 mb-12">
            <!-- Tech Skills -->
            <div class="bg-white rounded-xl shadow-lg hover:shadow-2xl transition overflow-hidden">
              <div class="bg-gradient-to-r from-amber-600 to-amber-700 p-6 text-white">
                <div class="text-5xl mb-3">
                  <i class="fas fa-laptop-code"></i>
                </div>
                <h3 class="text-2xl font-bold mb-2">Tech Skills</h3>
                <p class="text-amber-100">12 Courses • 150+ Hours</p>
              </div>
              <div class="p-6">
                <p class="text-stone-600 mb-6">
                  Master in-demand technical skills to thrive in the digital economy. From coding to cloud computing.
                </p>
                <div class="space-y-3 mb-6">
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-amber-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-stone-800">Web Development</h4>
                      <p class="text-sm text-stone-600">HTML, CSS, JavaScript, React</p>
                    </div>
                  </div>
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-amber-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-stone-800">Python Programming</h4>
                      <p class="text-sm text-stone-600">Data Analysis, AI/ML Basics</p>
                    </div>
                  </div>
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-amber-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-stone-800">Cloud & DevOps</h4>
                      <p class="text-sm text-stone-600">AWS, Docker, Git</p>
                    </div>
                  </div>
                </div>
                <button onclick="app.showDevelopmentDetails('tech')" class="w-full bg-amber-600 text-white py-3 rounded-lg font-semibold hover:bg-amber-700 transition">
                  <i class="fas fa-arrow-right mr-2"></i> Explore Courses
                </button>
              </div>
            </div>

            <!-- Business Training -->
            <div class="bg-white rounded-xl shadow-lg hover:shadow-2xl transition overflow-hidden">
              <div class="bg-gradient-to-r from-stone-600 to-stone-700 p-6 text-white">
                <div class="text-5xl mb-3">
                  <i class="fas fa-briefcase"></i>
                </div>
                <h3 class="text-2xl font-bold mb-2">Business Training</h3>
                <p class="text-stone-100">8 Courses • 100+ Hours</p>
              </div>
              <div class="p-6">
                <p class="text-stone-600 mb-6">
                  Build and grow successful businesses with entrepreneurship and management training.
                </p>
                <div class="space-y-3 mb-6">
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-stone-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-stone-800">Entrepreneurship 101</h4>
                      <p class="text-sm text-stone-600">Start & Scale Your Business</p>
                    </div>
                  </div>
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-stone-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-stone-800">Financial Literacy</h4>
                      <p class="text-sm text-stone-600">Budgeting, Investing, Credit</p>
                    </div>
                  </div>
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-stone-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-stone-800">Marketing & Sales</h4>
                      <p class="text-sm text-stone-600">Digital Marketing, Branding</p>
                    </div>
                  </div>
                </div>
                <button onclick="app.showDevelopmentDetails('business')" class="w-full bg-stone-600 text-white py-3 rounded-lg font-semibold hover:bg-stone-700 transition">
                  <i class="fas fa-arrow-right mr-2"></i> Explore Courses
                </button>
              </div>
            </div>

            <!-- Global Opportunities -->
            <div class="bg-white rounded-xl shadow-lg hover:shadow-2xl transition overflow-hidden">
              <div class="bg-gradient-to-r from-amber-600 to-amber-700 p-6 text-white">
                <div class="text-5xl mb-3">
                  <i class="fas fa-globe-americas"></i>
                </div>
                <h3 class="text-2xl font-bold mb-2">Global Opportunities</h3>
                <p class="text-amber-100">200+ Opportunities</p>
              </div>
              <div class="p-6">
                <p class="text-stone-600 mb-6">
                  Connect with international jobs, scholarships, and programs for diaspora community.
                </p>
                <div class="space-y-3 mb-6">
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-amber-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-stone-800">Job Board</h4>
                      <p class="text-sm text-stone-600">Remote & On-site Positions</p>
                    </div>
                  </div>
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-amber-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-stone-800">Scholarships</h4>
                      <p class="text-sm text-stone-600">University & Training Programs</p>
                    </div>
                  </div>
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-amber-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-stone-800">Mentorship</h4>
                      <p class="text-sm text-stone-600">Connect with Industry Experts</p>
                    </div>
                  </div>
                </div>
                <button onclick="app.showDevelopmentDetails('opportunities')" class="w-full bg-amber-600 text-white py-3 rounded-lg font-semibold hover:bg-amber-700 transition">
                  <i class="fas fa-arrow-right mr-2"></i> Browse Opportunities
                </button>
              </div>
            </div>
          </div>

          <!-- Featured Resources -->
          <div class="bg-white rounded-xl shadow-lg p-8 mb-12">
            <h2 class="text-3xl font-bold text-stone-800 mb-6">
              <i class="fas fa-star text-amber-500 mr-2"></i> Featured Resources
            </h2>
            <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <a href="#" class="group">
                <div class="bg-gradient-to-br from-stone-50 to-stone-100 p-6 rounded-lg hover:shadow-lg transition">
                  <i class="fas fa-code text-3xl text-amber-600 mb-3"></i>
                  <h4 class="font-semibold text-stone-800 mb-2 group-hover:text-amber-600">Free Coding Bootcamp</h4>
                  <p class="text-sm text-stone-600">6-week intensive program</p>
                </div>
              </a>
              <a href="#" class="group">
                <div class="bg-gradient-to-br from-amber-50 to-amber-100 p-6 rounded-lg hover:shadow-lg transition">
                  <i class="fas fa-chart-line text-3xl text-stone-600 mb-3"></i>
                  <h4 class="font-semibold text-stone-800 mb-2 group-hover:text-stone-600">Business Plan Templates</h4>
                  <p class="text-sm text-stone-600">Ready-to-use documents</p>
                </div>
              </a>
              <a href="#" class="group">
                <div class="bg-gradient-to-br from-stone-50 to-stone-100 p-6 rounded-lg hover:shadow-lg transition">
                  <i class="fas fa-file-alt text-3xl text-amber-600 mb-3"></i>
                  <h4 class="font-semibold text-stone-800 mb-2 group-hover:text-amber-600">Resume Builder</h4>
                  <p class="text-sm text-stone-600">Professional templates</p>
                </div>
              </a>
              <a href="#" class="group">
                <div class="bg-gradient-to-br from-amber-50 to-amber-100 p-6 rounded-lg hover:shadow-lg transition">
                  <i class="fas fa-video text-3xl text-stone-600 mb-3"></i>
                  <h4 class="font-semibold text-stone-800 mb-2 group-hover:text-stone-600">Webinar Series</h4>
                  <p class="text-sm text-stone-600">Live expert sessions</p>
                </div>
              </a>
            </div>
          </div>

          <!-- Success Stories -->
          <div class="bg-gradient-to-r from-stone-600 to-amber-600 rounded-xl shadow-lg p-8 mb-12 text-white">
            <h2 class="text-3xl font-bold mb-6 text-center">
              <i class="fas fa-trophy mr-2"></i> Success Stories
            </h2>
            <div class="grid md:grid-cols-3 gap-8">
              <div class="bg-white bg-opacity-10 backdrop-blur rounded-lg p-6">
                <div class="flex items-center mb-4">
                  <div class="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-3">
                    <i class="fas fa-user text-2xl"></i>
                  </div>
                  <div>
                    <h4 class="font-bold">Meron T.</h4>
                    <p class="text-sm text-stone-100">Software Developer</p>
                  </div>
                </div>
                <p class="text-stone-50">
                  "The web development course helped me land my dream job at a tech company in Germany!"
                </p>
              </div>
              <div class="bg-white bg-opacity-10 backdrop-blur rounded-lg p-6">
                <div class="flex items-center mb-4">
                  <div class="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-3">
                    <i class="fas fa-user text-2xl"></i>
                  </div>
                  <div>
                    <h4 class="font-bold">Daniel H.</h4>
                    <p class="text-sm text-stone-100">Business Owner</p>
                  </div>
                </div>
                <p class="text-stone-50">
                  "Started my own import/export business after completing the entrepreneurship program."
                </p>
              </div>
              <div class="bg-white bg-opacity-10 backdrop-blur rounded-lg p-6">
                <div class="flex items-center mb-4">
                  <div class="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-3">
                    <i class="fas fa-user text-2xl"></i>
                  </div>
                  <div>
                    <h4 class="font-bold">Sara A.</h4>
                    <p class="text-sm text-stone-100">Scholarship Winner</p>
                  </div>
                </div>
                <p class="text-stone-50">
                  "Found a full scholarship to study in Canada through the opportunities board!"
                </p>
              </div>
            </div>
          </div>

          <!-- Newsletter Signup -->
          <div class="bg-white rounded-xl shadow-lg p-8 text-center">
            <h2 class="text-3xl font-bold text-stone-800 mb-4">
              <i class="fas fa-bell text-amber-600 mr-2"></i> Stay Updated
            </h2>
            <p class="text-xl text-stone-600 mb-6">
              Get notified about new courses, opportunities, and resources
            </p>
            <form id="dev-newsletter-form" class="max-w-md mx-auto flex gap-3">
              <input type="email" name="email" required placeholder="Enter your email"
                class="flex-1 px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent">
              <button type="submit" class="bg-amber-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-amber-700 transition whitespace-nowrap">
                <i class="fas fa-paper-plane mr-2"></i> Subscribe
              </button>
            </form>
            <p class="text-sm text-stone-500 mt-4">
              Join 500+ learners already receiving updates • Unsubscribe anytime
            </p>
          </div>
        </div>
      </div>
      ${this.renderFooter()}
    `;
  }

  // ══════════════════════════════════════════════════════════════════════
  //  SHARED FOOTER
  // ══════════════════════════════════════════════════════════════════════
  renderFooter() {
    return `
      <footer class="bg-stone-900 text-stone-300 py-12 mt-auto">
        <div class="max-w-7xl mx-auto px-4">
          <div class="grid md:grid-cols-4 gap-8">

            <!-- Brand -->
            <div class="md:col-span-1">
              <div class="flex items-center gap-2 mb-4">
                <img src="/static/logo.svg" alt="TigriConnect" class="w-8 h-8">
                <div>
                  <div class="text-base font-bold text-white">TigriConnect</div>
                  <div class="text-xs text-stone-400 tigrinya-text">ትግሪኮነክት</div>
                </div>
              </div>
              <p class="text-xs text-stone-500 leading-relaxed mb-4">Free language learning and cultural connection for the global Tigrinya-speaking community.</p>
              <div class="flex items-center gap-1 text-xs text-stone-500 mb-2">
                <i class="fas fa-shield-alt text-amber-600 text-xs"></i>
                <span>A Ternafit.org Initiative</span>
              </div>
              <a href="mailto:connect@ternafit.org" class="text-xs text-stone-400 hover:text-white transition">connect@ternafit.org</a>
            </div>

            <!-- Platform -->
            <div>
              <h3 class="text-white font-semibold mb-4 text-xs uppercase tracking-widest">Platform</h3>
              <ul class="space-y-2">
                <li><a href="#/lessons"    class="text-sm text-stone-400 hover:text-white transition">Learn Tigrinya</a></li>
                <li><a href="#/stories"    class="text-sm text-stone-400 hover:text-white transition">Stories &amp; Culture</a></li>
                <li><a href="#/community"  class="text-sm text-stone-400 hover:text-white transition">Community</a></li>
                <li><a href="#/news"       class="text-sm text-stone-400 hover:text-white transition">News</a></li>
                <li><a href="#/resources"  class="text-sm text-stone-400 hover:text-white transition">Resources <span class="tigrinya-text text-xs">(ጸጋታት)</span></a></li>
                <li><a href="#/phrasebook" class="text-sm text-stone-400 hover:text-white transition">Phrasebook <span class="tigrinya-text text-xs">(ሓረጋት)</span></a></li>
              </ul>
            </div>

            <!-- Get Involved -->
            <div>
              <h3 class="text-white font-semibold mb-4 text-xs uppercase tracking-widest">Get Involved</h3>
              <ul class="space-y-2">
                <li><a href="#/about"     class="text-sm text-stone-400 hover:text-white transition">About TigriConnect</a></li>
                <li><a href="#/volunteer" class="text-sm text-stone-400 hover:text-white transition">Volunteer with Us</a></li>
                <li><a href="#/news-tip"  class="text-sm text-stone-400 hover:text-white transition">Submit a News Tip</a></li>
                <li><a href="https://ternafit.org" target="_blank" rel="noopener" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                  Ternafit.org <i class="fas fa-external-link-alt text-xs opacity-50"></i>
                </a></li>
              </ul>
            </div>

            <!-- Ecosystem -->
            <div>
              <h3 class="text-white font-semibold mb-4 text-xs uppercase tracking-widest">Ternafit Ecosystem</h3>
              <ul class="space-y-2">
                <li><a href="https://ternafit.org" target="_blank" rel="noopener" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">Ternafit.org <i class="fas fa-external-link-alt text-xs opacity-50"></i></a></li>
                <li><a href="https://tutor.ternafit.org" target="_blank" rel="noopener" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">Tutor Platform <i class="fas fa-external-link-alt text-xs opacity-50"></i></a></li>
                <li><a href="https://tigray.ternafit.org" target="_blank" rel="noopener" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">Tigray Information <i class="fas fa-external-link-alt text-xs opacity-50"></i></a></li>
              </ul>
              <p class="mt-4 text-xs text-stone-500 leading-relaxed">Part of a network of platforms serving the Tigrinya-speaking community worldwide.</p>
            </div>

          </div>

          <div class="border-t border-stone-800 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-stone-500">
            <p>&copy; ${new Date().getFullYear()} Ternafit.org · All rights reserved</p>
            <p><i class="fas fa-globe mr-1"></i> Built for the global Tigrinya community</p>
          </div>
        </div>
      </footer>`;
  }

  render404() {
    return `
      <div class="min-h-screen bg-gradient-to-b from-stone-50 to-white flex items-center justify-center px-4">
        <div class="text-center">
          <i class="fas fa-exclamation-triangle text-6xl text-amber-600 mb-4"></i>
          <h1 class="text-4xl font-bold text-stone-800 mb-4">Page Not Found</h1>
          <p class="text-xl text-stone-600 mb-8">The page you're looking for doesn't exist.</p>
          <a href="#/" class="bg-amber-600 text-white px-6 py-3 rounded-lg hover:bg-amber-700 transition">
            <i class="fas fa-home mr-2"></i> Go Home
          </a>
        </div>
      </div>
      ${this.renderFooter()}
    `;
  }

  attachEventListeners() {
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener("click", () => {
        const menu = document.getElementById("mobile-menu");
        menu.classList.toggle("hidden");
      });
    }

    // Login form
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => this.handleLogin(e));
    }

    // Register form
    const registerForm = document.getElementById("register-form");
    if (registerForm) {
      registerForm.addEventListener("submit", (e) => this.handleRegister(e));
    }

    // Profile form
    const profileForm = document.getElementById("profile-form");
    if (profileForm) {
      profileForm.addEventListener("submit", (e) =>
        this.handleProfileUpdate(e)
      );
    }

    // Load dynamic content based on current route
    const hash = window.location.hash.slice(1) || "/";

    if (hash === "/" || hash === "/home") {
      this.loadHomeStats();
    } else if (hash === "/lessons") {
      this.loadLessons();
      this.setupLessonFilters();
    } else if (hash.startsWith("/lesson/")) {
      const id = hash.split("/")[2];
      this.loadLessonDetail(id);
    } else if (hash === "/community") {
    } else if (hash === "/news") {
      this.loadNews();
    } else if (hash.startsWith("/news/")) {
      const id = hash.split("/")[2];
      this.loadNewsDetail(id);
    } else if (hash === "/stories") {
      this.loadStories('article');
      this.setupStoryFilters();
    } else if (hash.startsWith("/story/")) {
      const id = hash.split("/")[2];
      this.loadStoryDetail(id);
    } else if (hash === "/profile") {
      this.loadUserStats();
    } else if (hash === "/admin") {
      this.loadAdminStats();
    } else if (hash === "/development") {
      this.setupDevelopmentListeners();
    }
  }

  setupDevelopmentListeners() {
    // Newsletter form
    const newsletterForm = document.getElementById("dev-newsletter-form");
    if (newsletterForm) {
      newsletterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = e.target.email.value;
        this.showNotification(
          `Thanks for subscribing! We'll send updates to ${email}`,
          "success"
        );
        e.target.reset();
      });
    }
  }

  async handleLogin(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    try {
      const response = await axios.post(`${this.apiBase}/auth/login`, data);
      this.token = response.data.token;
      this.currentUser = response.data.user;
      localStorage.setItem("tigri_token", this.token);
      this.showNotification(
        `Welcome back, ${response.data.user.full_name}!`,
        "success"
      );
      setTimeout(() => {
        window.location.hash = "#/";
      }, 1000);
    } catch (error) {
      const errorDiv = document.getElementById("login-error");
      errorDiv.textContent = error.response?.data?.error || "Login failed";
      errorDiv.classList.remove("hidden");
      this.showNotification(
        error.response?.data?.error || "Login failed",
        "error"
      );
    }
  }

  async handleRegister(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    data.is_diaspora = formData.get("is_diaspora") === "on";

    try {
      const response = await axios.post(`${this.apiBase}/auth/register`, data);
      this.token = response.data.token;
      this.currentUser = response.data.user;
      localStorage.setItem("tigri_token", this.token);
      this.showNotification(
        `Welcome to TigriConnect, ${response.data.user.full_name}!`,
        "success"
      );
      setTimeout(() => {
        window.location.hash = "#/";
      }, 1000);
    } catch (error) {
      const errorDiv = document.getElementById("register-error");
      errorDiv.textContent =
        error.response?.data?.error || "Registration failed";
      errorDiv.classList.remove("hidden");
      this.showNotification(
        error.response?.data?.error || "Registration failed",
        "error"
      );
    }
  }

  async handleProfileUpdate(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    data.is_diaspora = formData.get("is_diaspora") === "on";

    try {
      const response = await axios.put(
        `${this.apiBase}/users/${this.currentUser.id}`,
        data,
        { headers: { Authorization: `Bearer ${this.token}` } }
      );

      this.currentUser = response.data.user;
      const messageDiv = document.getElementById("profile-message");
      messageDiv.className =
        "bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded";
      messageDiv.textContent = "Profile updated successfully!";
      messageDiv.classList.remove("hidden");

      setTimeout(() => messageDiv.classList.add("hidden"), 3000);
    } catch (error) {
      const messageDiv = document.getElementById("profile-message");
      messageDiv.className =
        "bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded";
      messageDiv.textContent = error.response?.data?.error || "Update failed";
      messageDiv.classList.remove("hidden");
    }
  }

  async loadHomeStats() {
    try {
      const [usersResp, storiesResp] = await Promise.all([
        axios.get(`${this.apiBase}/users`),
        axios.get(`${this.apiBase}/stories`),
      ]);

      document.getElementById("user-count").textContent =
        usersResp.data.users.length;
      document.getElementById("story-count").textContent =
        storiesResp.data.stories.length;
    } catch (error) {
      console.error("Failed to load stats:", error);
    }
  }

  async loadLessons(level = "", type = "") {
    try {
      let url = `${this.apiBase}/lessons`;
      const params = [];
      if (level) params.push(`level=${level}`);
      if (type) params.push(`type=${type}`);
      if (params.length) url += "?" + params.join("&");

      const response = await axios.get(url);
      const lessons = response.data.lessons;

      const container = document.getElementById("lessons-container");
      if (lessons.length === 0) {
        container.innerHTML = `
          <div class="col-span-full text-center py-8">
            <i class="fas fa-book text-6xl text-gray-300 dark:text-stone-600 mb-4"></i>
            <p class="text-gray-600 dark:text-stone-400">No lessons found</p>
          </div>
        `;
        return;
      }

      container.innerHTML = lessons
        .map(
          (lesson) => `
        <div class="bg-white dark:bg-stone-800 rounded-xl shadow-lg hover:shadow-xl transition overflow-hidden">
          <div class="p-6">
            <div class="flex items-center justify-between mb-4">
              <span class="inline-block bg-amber-100 text-amber-800 text-xs px-3 py-1 rounded-full font-semibold uppercase">
                ${lesson.level}
              </span>
              <span class="text-stone-500 dark:text-stone-400 text-sm">
                <i class="fas ${this.getLessonIcon(lesson.lesson_type)}"></i>
              </span>
            </div>
            <h3 class="text-xl font-bold text-stone-800 dark:text-stone-100 mb-2">${
              lesson.title
            }</h3>
            ${
              lesson.title_ti
                ? `<p class="tigrinya-text text-stone-600 dark:text-stone-300 mb-3">${lesson.title_ti}</p>`
                : ""
            }
            <p class="text-stone-600 dark:text-stone-400 mb-4">${lesson.description}</p>
            <a href="#/lesson/${lesson.id}"
              class="block text-center bg-amber-600 text-white py-2 px-4 rounded-lg hover:bg-amber-700 transition">
              <i class="fas fa-arrow-right mr-2"></i> Start Lesson
            </a>
          </div>
        </div>
      `
        )
        .join("");
    } catch (error) {
      console.error("Failed to load lessons:", error);
      document.getElementById("lessons-container").innerHTML = `
        <div class="col-span-full text-center py-8 text-amber-600">
          <i class="fas fa-exclamation-circle text-4xl mb-2"></i>
          <p>Failed to load lessons</p>
        </div>
      `;
    }
  }

  getLessonIcon(type) {
    const icons = {
      geez_script: "fa-language",
      audio: "fa-volume-up",
      quiz: "fa-question-circle",
      translation: "fa-exchange-alt",
    };
    return icons[type] || "fa-book";
  }

  setupLessonFilters() {
    const levelFilter = document.getElementById("level-filter");
    const typeFilter = document.getElementById("type-filter");

    if (levelFilter && typeFilter) {
      const updateFilters = () => {
        this.loadLessons(levelFilter.value, typeFilter.value);
      };

      levelFilter.addEventListener("change", updateFilters);
      typeFilter.addEventListener("change", updateFilters);
    }
  }

  async loadLessonDetail(id) {
    try {
      const response = await axios.get(`${this.apiBase}/lessons/${id}`);
      const lesson = response.data.lesson;
      const content = JSON.parse(lesson.content);

      const container = document.getElementById("lesson-detail-container");

      let lessonHTML = `
        <div class="bg-white rounded-xl shadow-lg p-8">
          <div class="mb-6">
            <a href="#/lessons" class="text-amber-600 hover:text-amber-700">
              <i class="fas fa-arrow-left mr-2"></i> Back to Lessons
            </a>
          </div>

          <div class="mb-8">
            <span class="inline-block bg-amber-100 text-amber-800 text-xs px-3 py-1 rounded-full font-semibold uppercase mb-4">
              ${lesson.level}
            </span>
            <h1 class="text-4xl font-bold text-stone-800 mb-2">${
              lesson.title
            }</h1>
            ${
              lesson.title_ti
                ? `<h2 class="tigrinya-text text-2xl text-stone-600 mb-4">${lesson.title_ti}</h2>`
                : ""
            }
            <p class="text-stone-600">${lesson.description}</p>
          </div>

          <div class="lesson-content">
      `;

      if (lesson.lesson_type === "geez_script") {
        lessonHTML += this.renderGeezLesson(content);
      } else if (lesson.lesson_type === "audio") {
        lessonHTML += this.renderAudioLesson(content);
      } else if (lesson.lesson_type === "quiz") {
        lessonHTML += this.renderQuiz(content, lesson.id);
      }

      lessonHTML += `
          </div>
        </div>
      `;

      container.innerHTML = lessonHTML;

      // Attach quiz submit handler if it's a quiz
      if (lesson.lesson_type === "quiz") {
        const quizForm = document.getElementById("quiz-form");
        if (quizForm) {
          quizForm.addEventListener("submit", (e) =>
            this.handleQuizSubmit(e, lesson.id, content.questions)
          );
        }
      }
    } catch (error) {
      console.error("Failed to load lesson:", error);
      document.getElementById("lesson-detail-container").innerHTML = `
        <div class="text-center py-8 text-amber-600">
          <i class="fas fa-exclamation-circle text-4xl mb-2"></i>
          <p>Failed to load lesson</p>
        </div>
      `;
    }
  }

  renderGeezLesson(content) {
    let html = '<div class="space-y-6">';

    if (content.characters) {
      html +=
        '<h3 class="text-2xl font-bold text-gray-800 mb-4">Characters</h3>';
      content.characters.forEach((char) => {
        html += `
          <div class="bg-gray-50 rounded-lg p-6 border-2 border-gray-200">
            <div class="flex items-center space-x-6">
              <div class="text-6xl tigrinya-text text-amber-600">${
                char.char
              }</div>
              <div class="flex-1">
                <p class="text-2xl font-semibold text-gray-800">${
                  char.sound
                }</p>
                ${
                  char.example
                    ? `<p class="text-gray-600 tigrinya-text mt-2">${char.example}</p>`
                    : ""
                }
                ${
                  char.variations
                    ? `
                  <div class="mt-4">
                    <p class="text-sm text-gray-600 mb-2">Variations:</p>
                    <div class="flex flex-wrap gap-3">
                      ${char.variations
                        .map(
                          (v) =>
                            `<span class="tigrinya-text text-2xl">${v}</span>`
                        )
                        .join("")}
                    </div>
                  </div>
                `
                    : ""
                }
              </div>
            </div>
          </div>
        `;
      });
    }

    html += "</div>";
    return html;
  }

  renderAudioLesson(content) {
    let html = '<div class="space-y-4">';

    if (content.phrases) {
      html += '<h3 class="text-2xl font-bold text-gray-800 mb-4">Phrases</h3>';
      content.phrases.forEach((phrase, idx) => {
        html += `
          <div class="bg-gray-50 rounded-lg p-6 border-2 border-gray-200">
            <div class="tigrinya-text text-3xl text-amber-600 mb-2">${phrase.tigrinya}</div>
            <div class="text-xl text-gray-800 mb-1">${phrase.english}</div>
            <div class="text-gray-600 italic">${phrase.pronunciation}</div>
          </div>
        `;
      });
    }

    if (content.numbers) {
      html +=
        '<h3 class="text-2xl font-bold text-gray-800 mb-4 mt-6">Numbers</h3>';
      content.numbers.forEach((num, idx) => {
        html += `
          <div class="bg-gray-50 rounded-lg p-6 border-2 border-gray-200">
            <div class="flex items-center justify-between">
              <div>
                <div class="tigrinya-text text-3xl text-amber-600 mb-2">${num.tigrinya}</div>
                <div class="text-xl text-gray-800 mb-1">${num.english}</div>
                <div class="text-gray-600 italic">${num.pronunciation}</div>
              </div>
            </div>
          </div>
        `;
      });
    }

    html += "</div>";
    return html;
  }

  renderQuiz(content, lessonId) {
    let html = `
      <form id="quiz-form" class="space-y-6">
        <h3 class="text-2xl font-bold text-gray-800 mb-4">Quiz Questions</h3>
    `;

    content.questions.forEach((q, idx) => {
      html += `
        <div class="bg-gray-50 rounded-lg p-6 border-2 border-gray-200">
          <p class="text-lg font-semibold text-gray-800 mb-4">${idx + 1}. ${
        q.question
      }</p>
          <div class="space-y-2">
            ${q.options
              .map(
                (opt, optIdx) => `
              <label class="flex items-center p-3 bg-white rounded-lg hover:bg-gray-50 cursor-pointer">
                <input type="radio" name="q${idx}" value="${optIdx}" required class="mr-3">
                <span class="tigrinya-text">${opt}</span>
              </label>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    });

    html += `
        <div id="quiz-result" class="hidden"></div>
        <button type="submit" class="bg-amber-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-700 transition">
          <i class="fas fa-check mr-2"></i> Submit Quiz
        </button>
      </form>
    `;

    return html;
  }

  async handleQuizSubmit(e, lessonId, questions) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);

    let score = 0;
    questions.forEach((q, idx) => {
      const answer = parseInt(formData.get(`q${idx}`));
      if (answer === q.correct) score++;
    });

    const resultDiv = document.getElementById("quiz-result");
    const percentage = Math.round((score / questions.length) * 100);

    resultDiv.className = `p-6 rounded-lg mb-4 ${
      percentage >= 70
        ? "bg-green-100 border-2 border-green-400"
        : "bg-yellow-100 border-2 border-yellow-400"
    }`;

    resultDiv.innerHTML = `
      <div class="text-center">
        <div class="text-4xl mb-2">${percentage >= 70 ? "🎉" : "📝"}</div>
        <h3 class="text-2xl font-bold mb-2">Your Score: ${score}/${
      questions.length
    }</h3>
        <p class="text-lg">${percentage}% - ${
      percentage >= 70 ? "Great job!" : "Keep practicing!"
    }</p>
      </div>
    `;
    resultDiv.classList.remove("hidden");

    // Save quiz result if user is logged in
    if (this.currentUser) {
      try {
        await axios.post(
          `${this.apiBase}/lessons/${lessonId}/quiz`,
          { score, total_questions: questions.length },
          { headers: { Authorization: `Bearer ${this.token}` } }
        );
      } catch (error) {
        console.error("Failed to save quiz result:", error);
      }
    }

    // Scroll to result
    resultDiv.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async loadCommunity(diaspora = null) {
    try {
      let url = `${this.apiBase}/users`;
      if (diaspora !== null) {
        url += `?diaspora=${diaspora}`;
      }

      const response = await axios.get(url);
      const users = response.data.users;

      const container = document.getElementById("community-container");
      if (!container) return;
      if (users.length === 0) {
        container.innerHTML = `
          <div class="col-span-full text-center py-8">
            <i class="fas fa-users text-6xl text-gray-300 mb-4"></i>
            <p class="text-gray-600">No community members found</p>
          </div>
        `;
        return;
      }

      container.innerHTML = users
        .map(
          (user) => `
        <div class="bg-white rounded-xl shadow-lg hover:shadow-xl transition p-6">
          <div class="flex items-center space-x-4 mb-4">
            <div class="w-16 h-16 bg-yellow-600 rounded-full flex items-center justify-center text-white text-2xl">
              <i class="fas fa-user"></i>
            </div>
            <div class="flex-1">
              <h3 class="text-xl font-bold text-gray-800">${user.full_name}</h3>
              ${
                user.location
                  ? `<p class="text-gray-600 text-sm"><i class="fas fa-map-marker-alt mr-1"></i> ${user.location}</p>`
                  : ""
              }
            </div>
          </div>
          ${
            user.bio
              ? `<p class="text-gray-600 mb-4">${user.bio.substring(0, 100)}${
                  user.bio.length > 100 ? "..." : ""
                }</p>`
              : ""
          }
          <div class="flex items-center justify-between">
            ${
              user.is_diaspora
                ? '<span class="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">Diaspora</span>'
                : '<span class="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Local</span>'
            }
            <span class="text-gray-500 text-sm">Joined ${new Date(
              user.created_at
            ).toLocaleDateString()}</span>
          </div>
        </div>
      `
        )
        .join("");
    } catch (error) {
      console.error("Failed to load community:", error);
      document.getElementById("community-container").innerHTML = `
        <div class="col-span-full text-center py-8 text-red-600">
          <i class="fas fa-exclamation-circle text-4xl mb-2"></i>
          <p>Failed to load community members</p>
        </div>
      `;
    }
  }

  setupCommunityFilters() {
    const filterAll = document.getElementById("filter-all");
    const filterDiaspora = document.getElementById("filter-diaspora");
    const filterLocal = document.getElementById("filter-local");

    if (filterAll && filterDiaspora && filterLocal) {
      const setActive = (btn) => {
        [filterAll, filterDiaspora, filterLocal].forEach((b) => {
          b.className =
            "px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition";
        });
        btn.className =
          "px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition";
      };

      filterAll.addEventListener("click", () => {
        setActive(filterAll);
        this.loadCommunity(null);
      });

      filterDiaspora.addEventListener("click", () => {
        setActive(filterDiaspora);
        this.loadCommunity(true);
      });

      filterLocal.addEventListener("click", () => {
        setActive(filterLocal);
        this.loadCommunity(false);
      });
    }
  }

  async loadNews() {
    try {
      const response = await axios.get(`${this.apiBase}/news`);
      const news = response.data.news;

      const container = document.getElementById("news-container");
      if (news.length === 0) {
        container.innerHTML = `
          <div class="text-center py-8">
            <i class="fas fa-newspaper text-6xl text-gray-300 mb-4"></i>
            <p class="text-gray-600">No news articles found</p>
          </div>
        `;
        return;
      }

      container.innerHTML = news
        .map(
          (item) => `
        <div class="bg-white rounded-2xl border border-stone-200 hover:shadow-lg hover:border-amber-200 transition overflow-hidden">
          <div class="p-6">
            <div class="flex items-center justify-between mb-4">
              <span class="inline-block bg-amber-100 text-amber-800 text-xs px-3 py-1 rounded-full font-semibold uppercase">
                ${item.category || "general"}
              </span>
              <span class="text-stone-500 text-sm">
                ${new Date(item.published_at).toLocaleDateString()}
              </span>
            </div>
            <h3 class="text-xl font-bold text-stone-800 mb-2">${item.title}</h3>
            ${
              item.title_ti
                ? `<p class="tigrinya-text text-base text-stone-600 mb-3">${item.title_ti}</p>`
                : ""
            }
            <p class="text-stone-600 mb-4">${item.content.substring(0, 180)}...</p>
            <div class="flex items-center justify-between">
              <span class="text-stone-500 text-sm">
                <i class="fas fa-user mr-1"></i> ${item.author_name}
              </span>
              <a href="#/news/${item.id}" class="text-amber-600 font-semibold hover:text-amber-700 inline-flex items-center gap-1">
                Read More <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
              </a>
            </div>
          </div>
        </div>
      `
        )
        .join("");
    } catch (error) {
      console.error("Failed to load news:", error);
      document.getElementById("news-container").innerHTML = `
        <div class="text-center py-8 text-red-600">
          <i class="fas fa-exclamation-circle text-4xl mb-2"></i>
          <p>Failed to load news</p>
        </div>
      `;
    }
  }

  async loadNewsDetail(id) {
    try {
      const response = await axios.get(`${this.apiBase}/news/${id}`);
      const news = response.data.news;
      const comments = response.data.comments;

      const container = document.getElementById("news-detail-container");
      container.innerHTML = `
        <div class="bg-white rounded-2xl shadow-sm border border-stone-200 p-8">
          <div class="mb-8">
            <span class="inline-block bg-amber-100 text-amber-800 text-xs px-3 py-1 rounded-full font-semibold uppercase mb-4">
              ${news.category || "general"}
            </span>
            <h1 class="text-3xl font-bold text-stone-900 mb-3">${news.title}</h1>
            ${
              news.title_ti
                ? `<h2 class="tigrinya-text text-xl text-stone-600 mb-4">${news.title_ti}</h2>`
                : ""
            }
            <div class="flex flex-wrap items-center gap-4 text-stone-500 text-sm border-b border-stone-100 pb-6 mb-6">
              <span class="inline-flex items-center gap-1"><i class="fas fa-user"></i> ${news.author_name || 'TigriConnect Editorial'}</span>
              <span class="inline-flex items-center gap-1"><i class="fas fa-calendar"></i> ${new Date(news.published_at).toLocaleDateString('en-GB', {day:'numeric',month:'long',year:'numeric'})}</span>
            </div>
          </div>

          <div class="prose max-w-none mb-8">
            <div class="space-y-5">
              ${(() => {
                const text = news.content.trim();
                // Split on double-newline first; fall back to sentence-boundary chunking
                let paras = text.split(/\n\n+/).filter(p => p.trim());
                if (paras.length === 1) {
                  // Split into ~2-sentence chunks at sentence boundaries
                  const sentences = text.match(/[^.!?]+[.!?]+["']?/g) || [text];
                  const chunks = [];
                  let chunk = '';
                  sentences.forEach((s, i) => {
                    chunk += s;
                    if ((i + 1) % 2 === 0 || i === sentences.length - 1) {
                      chunks.push(chunk.trim());
                      chunk = '';
                    }
                  });
                  paras = chunks.filter(Boolean);
                }
                return paras.map(p =>
                  `<p class="text-stone-700 text-lg leading-relaxed">${p.trim()}</p>`
                ).join('');
              })()}
            </div>
            ${
              news.content_ti
                ? `
              <div class="mt-6 p-6 bg-stone-50 rounded-xl border border-stone-100">
                <h3 class="tigrinya-text text-xl font-bold text-stone-800 mb-4">ትግርኛ</h3>
                <p class="tigrinya-text text-stone-700 text-lg leading-relaxed">${news.content_ti}</p>
              </div>
            `
                : ""
            }
          </div>

          <div class="border-t border-stone-200 p-8">
            <h3 class="text-xl font-bold text-stone-800 mb-6">
              <i class="fas fa-comments mr-2"></i> Comments (${comments.length})
            </h3>

            ${
              this.currentUser
                ? `
              <form id="comment-form" class="mb-8">
                <textarea name="comment_text" required rows="3" placeholder="Add your comment..."
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 mb-4"></textarea>
                <button type="submit" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
                  <i class="fas fa-paper-plane mr-2"></i> Post Comment
                </button>
              </form>
            `
                : `
              <div class="bg-stone-50 border border-stone-200 p-4 rounded-xl mb-8">
                <p class="text-gray-600">
                  <a href="#/login" class="text-blue-600 font-semibold">Login</a> to add comments
                </p>
              </div>
            `
            }

            <div class="space-y-4">
              ${
                comments
                  .map(
                    (comment) => `
                <div class="bg-stone-50 border border-stone-100 rounded-xl p-4">
                  <div class="flex items-center mb-2">
                    <div class="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-white text-sm mr-3">
                      <i class="fas fa-user"></i>
                    </div>
                    <div>
                      <span class="font-semibold text-gray-800">${
                        comment.user_name
                      }</span>
                      <span class="text-gray-500 text-sm ml-2">${new Date(
                        comment.created_at
                      ).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <p class="text-gray-700 ml-11">${comment.comment_text}</p>
                </div>
              `
                  )
                  .join("") ||
                '<p class="text-gray-600">No comments yet. Be the first to comment!</p>'
              }
            </div>
          </div>
        </div>
      `;

      // Attach comment form handler
      const commentForm = document.getElementById("comment-form");
      if (commentForm) {
        commentForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const formData = new FormData(e.target);
          const data = Object.fromEntries(formData);

          try {
            await axios.post(`${this.apiBase}/news/${id}/comments`, data, {
              headers: { Authorization: `Bearer ${this.token}` },
            });
            // Reload to show new comment
            this.loadNewsDetail(id);
          } catch (error) {
            alert("Failed to post comment");
          }
        });
      }
    } catch (error) {
      console.error("Failed to load news:", error);
      document.getElementById("news-detail-container").innerHTML = `
        <div class="text-center py-8 text-red-600">
          <i class="fas fa-exclamation-circle text-4xl mb-2"></i>
          <p>Failed to load news article</p>
        </div>
      `;
    }
  }

  async loadStories(type = "") {
    try {
      let url = `${this.apiBase}/stories`;
      if (type) url += `?type=${type}`;

      const response = await axios.get(url);
      const stories = response.data.stories;

      const container = document.getElementById("stories-container");
      if (!container) return;
      if (stories.length === 0) {
        container.innerHTML = `
          <div class="col-span-full py-10 text-center">
            <div class="text-5xl mb-4">📚</div>
            <p class="text-stone-500 font-medium mb-2">No community stories yet — be the first!</p>
            <p class="text-stone-400 text-sm">See the curated stories below while the community gets started.</p>
          </div>
        `;
        return;
      }

      const typeColors = {
        article: 'bg-sky-100 text-sky-700',
        audio_story: 'bg-rose-100 text-rose-700',
        community_story: 'bg-violet-100 text-violet-700',
        children: 'bg-emerald-100 text-emerald-800',
      };
      container.innerHTML = stories
        .map((story) => {
          const tc = typeColors[story.story_type] || 'bg-amber-100 text-amber-700';
          const hasAudio = !!story.audio_url;
          // Extract first image URL from markdown content, fall back to image_url field
          const imgMatch = story.content.match(/!\[([^\]]*)\]\(([^)]+)\)/);
          const thumbUrl = imgMatch ? imgMatch[2] : (story.image_url || null);
          // Strip markdown syntax for clean preview text
          const preview = story.content
            .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
            .replace(/#{1,6}\s+/g, '')
            .replace(/\*\*([^*]+)\*\*/g, '$1')
            .replace(/\*([^*]+)\*/g, '$1')
            .replace(/\* \* \*/g, '')
            .replace(/\n+/g, ' ')
            .trim()
            .substring(0, 130);
          return `
            <article class="bg-white border border-stone-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-amber-200 transition group">
              ${thumbUrl
                ? `<img src="${thumbUrl}" alt="${story.title}" class="w-full h-44 object-cover" onerror="this.parentElement.innerHTML='<div class=\'h-44 bg-gradient-to-br from-amber-50 to-stone-100 flex items-center justify-center\'><span class=\'text-5xl\'>📜</span></div>'">`
                : `<div class="h-44 bg-gradient-to-br from-amber-50 to-stone-100 flex items-center justify-center"><span class="text-5xl">📜</span></div>`}
              <div class="px-6 pt-4 pb-2">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-bold px-3 py-1 rounded-full ${tc}">
                    ${story.story_type.replace(/_/g, ' ')}
                  </span>
                  ${hasAudio ? '<span title="Audio story" class="text-rose-500">🎙️</span>' : ''}
                </div>
                ${story.story_type !== "children" && story.title_ti ? `<div class="tigrinya-text text-stone-400 text-sm mb-1">${story.title_ti}</div>` : ""}
                <h3 class="text-lg font-bold text-stone-800 group-hover:text-amber-600 transition leading-snug">${this._formatChildrenBookTitle(story)}</h3>
              </div>
              <div class="px-6 pb-5">
                <p class="text-stone-500 text-sm leading-relaxed mb-4">${preview}…</p>
                <div class="flex items-center justify-between">
                  <span class="text-xs text-stone-400">${story.author_name || 'Community'}</span>
                  <a href="#/story/${story.id}" class="text-amber-600 font-semibold text-sm hover:text-amber-700 inline-flex items-center gap-1">
                    Read more
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
                  </a>
                </div>
              </div>
            </article>
          `;
        })
        .join("");
    } catch (error) {
      console.error("Failed to load stories:", error);
      const c = document.getElementById("stories-container");
      if (c) c.innerHTML = `
        <div class="col-span-full py-8 text-center text-stone-400">
          <div class="text-4xl mb-2">⚠️</div>
          <p>Could not load stories right now. Please try again.</p>
        </div>
      `;
    }
  }

  setupStoryFilters() {
    const filterButtons = document.querySelectorAll(".story-filter");

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        // Update button styles
        filterButtons.forEach((b) => {
          b.className =
            "story-filter px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition";
        });
        btn.className =
          "story-filter px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition";

        // Load stories with filter
        this.loadStories(btn.dataset.type);
      });
    });
  }

  /**
   * Children's African Storybook titles store Tigrinya · English · French in one field.
   * When separated by " · ", render as stacked lines for readable headlines.
   */
  _formatChildrenBookTitle(story) {
    const raw = story.title || "";
    const esc = (s) =>
      String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    if (story.story_type !== "children" || !raw.includes(" · ")) {
      return esc(raw);
    }
    const parts = raw.split(" · ").map((p) => p.trim()).filter(Boolean);
    return parts
      .map((part, i) => {
        const safe = esc(part);
        if (i === 0) {
          return `<span class="tigrinya-text block leading-snug">${safe}</span>`;
        }
        if (i === 1) {
          return `<span class="block text-stone-800 text-lg font-semibold mt-2 leading-snug">${safe}</span>`;
        }
        return `<span class="block text-stone-600 text-base font-medium mt-1.5 leading-snug">${safe}</span>`;
      })
      .join("");
  },

  _parseStoryMarkdown(md) {
    if (!md) return '';
    return md
      // Images: ![alt](url)
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g,
        '<img src="$2" alt="$1" class="w-full rounded-xl my-4 shadow-md object-cover" style="max-height:420px;">')
      // H5: ##### text
      .replace(/^#{5}\s+(.+)$/gm,
        '<h5 class="text-xs font-semibold text-stone-500 uppercase tracking-wider mt-6 mb-1">$1</h5>')
      // H4: #### text
      .replace(/^#{4}\s+(.+)$/gm,
        '<h4 class="text-sm font-bold text-stone-700 mt-5 mb-1">$1</h4>')
      // H3: ### text
      .replace(/^#{3}\s+(.+)$/gm,
        '<h3 class="text-lg font-bold text-stone-800 mt-5 mb-2">$1</h3>')
      // HR: * * *
      .replace(/^\*\s\*\s\*$/gm,
        '<hr class="my-6 border-stone-200">')
      // Bold: **text**
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      // Italic: *text*
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      // Links: [text](url)
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener" class="text-amber-600 hover:underline">$1</a>')
      // Blank lines → paragraph breaks
      .replace(/\n{2,}/g, '</p><p class="text-stone-700 leading-relaxed my-3">')
      // Wrap in paragraph
      .replace(/^(.)/s, '<p class="text-stone-700 leading-relaxed my-3">$1')
      + '</p>';
  }

  async loadStoryDetail(id) {
    try {
      const response = await axios.get(`${this.apiBase}/stories/${id}`);
      const story = response.data.story;
      const comments = response.data.comments;

      const container = document.getElementById("story-detail-container");
      const typeColors = {article:'bg-sky-100 text-sky-700',audio_story:'bg-rose-100 text-rose-700',community_story:'bg-violet-100 text-violet-700',children:'bg-emerald-100 text-emerald-800'};
      const tc = typeColors[story.story_type] || 'bg-amber-100 text-amber-700';
      const titlePlain = (story.title || "").replace(/"/g, "&quot;");
      container.innerHTML = `
        <div class="bg-white rounded-2xl shadow-soft border border-stone-200 overflow-hidden">
          <div class="p-6 border-b border-stone-100">
            <a href="#/stories" class="text-amber-600 hover:text-amber-700 text-sm font-medium inline-flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
              Back to Stories
            </a>
          </div>

          ${story.image_url ? `<img src="${story.image_url}" alt="${titlePlain}" class="w-full h-64 object-cover" onerror="this.style.display='none'">` : ''}

          <div class="p-8 pb-4">
            <span class="inline-block text-xs font-bold px-3 py-1 rounded-full mb-4 ${tc}">
              ${story.story_type.replace(/_/g, " ")}
            </span>
            ${story.story_type !== "children" && story.title_ti ? `<div class="tigrinya-text text-stone-500 text-sm mb-1">${story.title_ti}</div>` : ""}
            <h1 class="text-3xl font-bold text-stone-900 mb-3">${this._formatChildrenBookTitle(story)}</h1>
            <div class="flex items-center gap-3 text-stone-500 text-sm mb-6">
              <span class="flex items-center gap-1"><i class="fas fa-user"></i> ${story.author_name || 'TigriConnect Editorial'}</span>
              <span class="text-stone-300">·</span>
              <span>${new Date(story.published_at).toLocaleDateString('en-GB', {day:'numeric',month:'long',year:'numeric'})}</span>
            </div>
          </div>

          <div class="prose max-w-none mb-8">
            <div class="story-content text-stone-700 leading-relaxed">${this._parseStoryMarkdown(story.content)}</div>
            ${story.content_ti ? `
              <div class="mt-6 p-6 bg-stone-50 rounded-xl border border-stone-200">
                <h3 class="tigrinya-text text-xl font-bold text-stone-800 mb-4">ትግርኛ ትሕዝቶ</h3>
                <div class="tigrinya-text story-content text-stone-700 leading-relaxed">${this._parseStoryMarkdown(story.content_ti)}</div>
              </div>
            ` : ''}
          </div>

          <div class="border-t pt-8">
            <h3 class="text-2xl font-bold text-gray-800 mb-6">
              <i class="fas fa-comments mr-2"></i> Comments (${comments.length})
            </h3>

            ${
              this.currentUser
                ? `
              <form id="comment-form" class="mb-8">
                <textarea name="comment_text" required rows="3" placeholder="Add your comment..."
                  class="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 mb-4 text-stone-800"></textarea>
                <button type="submit" class="bg-amber-600 text-white px-6 py-2 rounded-lg hover:bg-amber-700 transition">
                  <i class="fas fa-paper-plane mr-2"></i> Post Comment
                </button>
              </form>
            `
                : `
              <div class="bg-gray-100 p-4 rounded-lg mb-8">
                <p class="text-stone-600"><a href="#/login" class="text-amber-600 font-semibold">Sign in</a> to leave a comment
                </p>
              </div>
            `
            }

            <div class="space-y-4">
              ${
                comments
                  .map(
                    (comment) => `
                <div class="bg-gray-50 rounded-lg p-4">
                  <div class="flex items-center mb-2">
                    <div class="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-white text-sm mr-3">
                      <i class="fas fa-user"></i>
                    </div>
                    <div>
                      <span class="font-semibold text-gray-800">${
                        comment.user_name
                      }</span>
                      <span class="text-gray-500 text-sm ml-2">${new Date(
                        comment.created_at
                      ).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <p class="text-gray-700 ml-11">${comment.comment_text}</p>
                </div>
              `
                  )
                  .join("") ||
                '<p class="text-gray-600">No comments yet. Be the first to comment!</p>'
              }
            </div>
          </div>
        </div>
      `;

      // Attach comment form handler
      const commentForm = document.getElementById("comment-form");
      if (commentForm) {
        commentForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const formData = new FormData(e.target);
          const data = Object.fromEntries(formData);

          try {
            await axios.post(`${this.apiBase}/stories/${id}/comments`, data, {
              headers: { Authorization: `Bearer ${this.token}` },
            });
            // Reload to show new comment
            this.loadStoryDetail(id);
          } catch (error) {
            alert("Failed to post comment");
          }
        });
      }
    } catch (error) {
      console.error("Failed to load story:", error);
      document.getElementById("story-detail-container").innerHTML = `
        <div class="text-center py-8 text-red-600">
          <i class="fas fa-exclamation-circle text-4xl mb-2"></i>
          <p>Failed to load story</p>
        </div>
      `;
    }
  }

  async loadUserStats() {
    if (!this.currentUser) return;

    try {
      const response = await axios.get(`${this.apiBase}/lessons/results/me`, {
        headers: { Authorization: `Bearer ${this.token}` },
      });

      const results = response.data.results;
      const totalQuizzes = results.length;
      const avgScore =
        totalQuizzes > 0
          ? Math.round(
              results.reduce(
                (sum, r) => sum + (r.score / r.total_questions) * 100,
                0
              ) / totalQuizzes
            )
          : 0;

      document.getElementById("user-stats").innerHTML = `
        <div class="text-center p-4 bg-red-50 rounded-lg">
          <div class="text-3xl font-bold text-red-600 mb-2">${totalQuizzes}</div>
          <div class="text-gray-600">Quizzes Completed</div>
        </div>
        <div class="text-center p-4 bg-yellow-50 rounded-lg">
          <div class="text-3xl font-bold text-yellow-600 mb-2">${avgScore}%</div>
          <div class="text-gray-600">Average Score</div>
        </div>
        <div class="text-center p-4 bg-green-50 rounded-lg">
          <div class="text-3xl font-bold text-green-600 mb-2">${
            results.filter((r) => (r.score / r.total_questions) * 100 >= 70)
              .length
          }</div>
          <div class="text-gray-600">Passed Quizzes</div>
        </div>
      `;
    } catch (error) {
      console.error("Failed to load user stats:", error);
    }
  }

  async loadAdminStats() {
    try {
      const [users, lessons, news, stories] = await Promise.all([
        axios.get(`${this.apiBase}/users`),
        axios.get(`${this.apiBase}/lessons`),
        axios.get(`${this.apiBase}/news`),
        axios.get(`${this.apiBase}/stories`),
      ]);

      document.getElementById("admin-users-count").textContent =
        users.data.users.length;
      document.getElementById("admin-lessons-count").textContent =
        lessons.data.lessons.length;
      document.getElementById("admin-news-count").textContent =
        news.data.news.length;
      document.getElementById("admin-stories-count").textContent =
        stories.data.stories.length;
    } catch (error) {
      console.error("Failed to load admin stats:", error);
    }
  }

  async showAdminSection(section) {
    // Navigate to admin management page
    window.location.hash = `#/admin/${section}`;
  }

  async renderAdminManage(type) {
    if (!this.currentUser || this.currentUser.is_admin !== 1) {
      return this.renderAdmin();
    }

    let data = [];
    let title = "";
    let icon = "";

    try {
      if (type === "lessons") {
        const response = await axios.get(`${this.apiBase}/lessons`);
        data = response.data.lessons;
        title = "Manage Lessons";
        icon = "book";
      } else if (type === "news") {
        const response = await axios.get(`${this.apiBase}/news`);
        data = response.data.news;
        title = "Manage News";
        icon = "newspaper";
      } else if (type === "stories") {
        const response = await axios.get(`${this.apiBase}/stories`);
        data = response.data.stories;
        title = "Manage Stories";
        icon = "book-open";
      }
    } catch (error) {
      console.error("Failed to load data:", error);
    }

    return `
      <div class="min-h-screen bg-gradient-to-b from-stone-50 to-white py-12 px-4">
        <div class="max-w-7xl mx-auto">
          <div class="flex items-center justify-between mb-8">
            <h1 class="text-4xl font-bold text-stone-800">
              <i class="fas fa-${icon} text-amber-600 mr-2"></i> ${title}
            </h1>
            <div class="space-x-4">
              <button onclick="app.showCreateForm('${type}')" class="bg-amber-600 text-white px-6 py-3 rounded-lg hover:bg-amber-700 transition">
                <i class="fas fa-plus mr-2"></i> Create New
              </button>
              <a href="#/admin" class="bg-stone-600 text-white px-6 py-3 rounded-lg hover:bg-stone-700 transition inline-block">
                <i class="fas fa-arrow-left mr-2"></i> Back to Dashboard
              </a>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow overflow-hidden">
            <table class="min-w-full divide-y divide-stone-200">
              <thead class="bg-stone-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">ID</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Title</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Status</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Created</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-stone-200">
                ${data
                  .map(
                    (item) => `
                  <tr class="hover:bg-stone-50">
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-stone-900">${
                      item.id
                    }</td>
                    <td class="px-6 py-4 text-sm text-stone-900">
                      <div class="font-medium">${item.title}</div>
                      ${
                        item.title_ti
                          ? `<div class="text-stone-500 tigrinya-text">${item.title_ti}</div>`
                          : ""
                      }
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        item.is_published
                          ? "bg-amber-100 text-amber-800"
                          : "bg-stone-100 text-stone-800"
                      }">
                        ${item.is_published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-stone-500">
                      ${new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button onclick="app.viewItem('${type}', ${
                      item.id
                    })" class="text-amber-600 hover:text-amber-700">
                        <i class="fas fa-eye"></i> View
                      </button>
                      <button onclick="app.editItem('${type}', ${
                      item.id
                    })" class="text-stone-600 hover:text-stone-700">
                        <i class="fas fa-edit"></i> Edit
                      </button>
                      <button onclick="app.deleteItem('${type}', ${
                      item.id
                    })" class="text-red-600 hover:text-red-900">
                        <i class="fas fa-trash"></i> Delete
                      </button>
                    </td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>

          ${
            data.length === 0
              ? `
            <div class="text-center py-12">
              <i class="fas fa-${icon} text-6xl text-stone-300 mb-4"></i>
              <p class="text-xl text-stone-600">No ${type} found. Create your first one!</p>
            </div>
          `
              : ""
          }
        </div>
      </div>
      ${this.renderFooter()}
    `;
  }

  showDevelopmentDetails(category) {
    const details = {
      tech: {
        title: "Tech Skills Courses",
        icon: "fa-laptop-code",
        color: "purple",
        courses: [
          {
            name: "Web Development Fundamentals",
            duration: "8 weeks",
            level: "Beginner",
            description:
              "Learn HTML, CSS, JavaScript and build your first website",
            modules: [
              "HTML5 & CSS3",
              "JavaScript Basics",
              "Responsive Design",
              "Git & GitHub",
            ],
          },
          {
            name: "React & Modern JavaScript",
            duration: "10 weeks",
            level: "Intermediate",
            description: "Master React.js and build dynamic web applications",
            modules: [
              "ES6+ JavaScript",
              "React Fundamentals",
              "State Management",
              "API Integration",
            ],
          },
          {
            name: "Python for Data Science",
            duration: "12 weeks",
            level: "Intermediate",
            description: "Learn Python, pandas, and data visualization",
            modules: [
              "Python Basics",
              "Pandas & NumPy",
              "Data Visualization",
              "Machine Learning Intro",
            ],
          },
          {
            name: "Cloud Computing with AWS",
            duration: "6 weeks",
            level: "Advanced",
            description: "Deploy and manage applications on AWS cloud",
            modules: [
              "AWS Fundamentals",
              "EC2 & S3",
              "Lambda Functions",
              "DevOps Basics",
            ],
          },
        ],
      },
      business: {
        title: "Business Training Programs",
        icon: "fa-briefcase",
        color: "blue",
        courses: [
          {
            name: "Entrepreneurship Essentials",
            duration: "6 weeks",
            level: "Beginner",
            description:
              "Start your business journey with the right foundation",
            modules: [
              "Business Ideas",
              "Market Research",
              "Business Planning",
              "Legal Basics",
            ],
          },
          {
            name: "Financial Literacy Masterclass",
            duration: "4 weeks",
            level: "Beginner",
            description: "Manage money, invest wisely, and build wealth",
            modules: [
              "Budgeting & Saving",
              "Credit Management",
              "Investment Basics",
              "Retirement Planning",
            ],
          },
          {
            name: "Digital Marketing",
            duration: "8 weeks",
            level: "Intermediate",
            description: "Promote your business online effectively",
            modules: [
              "Social Media Marketing",
              "SEO Basics",
              "Email Marketing",
              "Analytics & ROI",
            ],
          },
          {
            name: "Business Management",
            duration: "10 weeks",
            level: "Advanced",
            description: "Lead teams and scale your business",
            modules: [
              "Leadership Skills",
              "Operations Management",
              "Team Building",
              "Strategic Planning",
            ],
          },
        ],
      },
      opportunities: {
        title: "Global Opportunities",
        icon: "fa-globe-americas",
        color: "green",
        opportunities: [
          {
            type: "Job",
            title: "Remote Software Developer",
            company: "Tech Solutions Inc.",
            location: "Remote (Europe)",
            description:
              "Full-stack developer position for cloud-based applications",
          },
          {
            type: "Scholarship",
            title: "Masters in Computer Science",
            company: "University of Toronto",
            location: "Canada",
            description:
              "Full scholarship covering tuition and living expenses",
          },
          {
            type: "Job",
            title: "Business Analyst",
            company: "Global Finance Corp",
            location: "USA (Hybrid)",
            description: "Analyze business data and provide strategic insights",
          },
          {
            type: "Internship",
            title: "Marketing Intern",
            company: "StartUp Hub",
            location: "Germany (On-site)",
            description: "6-month paid internship in digital marketing",
          },
          {
            type: "Scholarship",
            title: "MBA Program",
            company: "London Business School",
            location: "UK",
            description: "Partial scholarship for outstanding candidates",
          },
          {
            type: "Mentorship",
            title: "Tech Career Mentorship",
            company: "TechMentors Network",
            location: "Remote",
            description: "One-on-one mentorship with industry professionals",
          },
        ],
      },
    };

    const data = details[category];
    let contentHTML = "";

    if (category === "opportunities") {
      contentHTML = `
        <div class="space-y-4">
          ${data.opportunities
            .map(
              (opp) => `
            <div class="bg-white border-2 border-${data.color}-100 rounded-lg p-6 hover:shadow-lg transition">
              <div class="flex items-start justify-between mb-3">
                <div>
                  <span class="inline-block bg-${data.color}-100 text-${data.color}-800 text-xs px-3 py-1 rounded-full font-semibold uppercase mb-2">
                    ${opp.type}
                  </span>
                  <h4 class="text-xl font-bold text-gray-800">${opp.title}</h4>
                </div>
                <i class="fas ${data.icon} text-2xl text-${data.color}-600"></i>
              </div>
              <p class="text-gray-700 font-semibold mb-2">${opp.company}</p>
              <p class="text-gray-600 mb-3">
                <i class="fas fa-map-marker-alt mr-2 text-${data.color}-600"></i>${opp.location}
              </p>
              <p class="text-gray-700 mb-4">${opp.description}</p>
              <button class="bg-${data.color}-600 text-white px-6 py-2 rounded-lg hover:bg-${data.color}-700 transition font-semibold">
                <i class="fas fa-paper-plane mr-2"></i> Apply Now
              </button>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    } else {
      contentHTML = `
        <div class="space-y-4">
          ${data.courses
            .map(
              (course) => `
            <div class="bg-white border-2 border-${
              data.color
            }-100 rounded-lg p-6 hover:shadow-lg transition">
              <div class="flex items-start justify-between mb-3">
                <div>
                  <h4 class="text-xl font-bold text-gray-800 mb-2">${
                    course.name
                  }</h4>
                  <div class="flex flex-wrap gap-2 mb-3">
                    <span class="text-sm bg-${data.color}-100 text-${
                data.color
              }-800 px-3 py-1 rounded-full">
                      <i class="fas fa-clock mr-1"></i> ${course.duration}
                    </span>
                    <span class="text-sm bg-gray-100 text-gray-800 px-3 py-1 rounded-full">
                      <i class="fas fa-signal mr-1"></i> ${course.level}
                    </span>
                  </div>
                </div>
                <i class="fas ${data.icon} text-3xl text-${data.color}-600"></i>
              </div>
              <p class="text-gray-700 mb-4">${course.description}</p>
              <div class="mb-4">
                <p class="text-sm font-semibold text-gray-700 mb-2">Course Modules:</p>
                <div class="grid grid-cols-2 gap-2">
                  ${course.modules
                    .map(
                      (module) => `
                    <div class="flex items-center text-sm text-gray-600">
                      <i class="fas fa-check-circle text-${data.color}-600 mr-2"></i>
                      ${module}
                    </div>
                  `
                    )
                    .join("")}
                </div>
              </div>
              <button class="bg-${
                data.color
              }-600 text-white px-6 py-2 rounded-lg hover:bg-${
                data.color
              }-700 transition font-semibold">
                <i class="fas fa-play-circle mr-2"></i> Enroll Now
              </button>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    }

    const modalHTML = `
      <div id="modal-overlay" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onclick="if(event.target === this) app.closeModal()">
        <div class="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">
          <div class="sticky top-0 bg-gradient-to-r from-${data.color}-600 to-${data.color}-800 text-white p-6 flex justify-between items-center">
            <h2 class="text-2xl font-bold">
              <i class="fas ${data.icon} mr-2"></i>
              ${data.title}
            </h2>
            <button onclick="app.closeModal()" class="text-white hover:text-gray-200 transition">
              <i class="fas fa-times text-2xl"></i>
            </button>
          </div>
          <div class="p-6">
            ${contentHTML}
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHTML);
    document.body.style.overflow = "hidden";
  }

  showCreateForm(type) {
    this.showModal("create", type, null);
  }

  async viewItem(type, id) {
    try {
      const response = await axios.get(`${this.apiBase}/${type}/${id}`);
      const item = response.data[type.slice(0, -1)] || response.data;
      this.showModal("view", type, item);
    } catch (error) {
      this.showNotification(`Failed to load ${type}`, "error");
    }
  }

  async editItem(type, id) {
    try {
      const response = await axios.get(`${this.apiBase}/${type}/${id}`);
      const item = response.data[type.slice(0, -1)] || response.data;
      this.showModal("edit", type, item);
    } catch (error) {
      this.showNotification(`Failed to load ${type} for editing`, "error");
    }
  }

  async deleteItem(type, id) {
    this.showConfirmDialog(
      `Delete ${type.slice(0, -1)}?`,
      `Are you sure you want to delete this ${type.slice(
        0,
        -1
      )}? This action cannot be undone.`,
      async () => {
        try {
          await axios.delete(`${this.apiBase}/${type}/${id}`, {
            headers: { Authorization: `Bearer ${this.token}` },
          });
          this.showNotification(
            `${type.slice(0, -1)} deleted successfully!`,
            "success"
          );
          setTimeout(() => window.location.reload(), 1000);
        } catch (error) {
          this.showNotification(
            `Failed to delete: ${error.response?.data?.error || error.message}`,
            "error"
          );
        }
      }
    );
  }

  showModal(mode, type, data) {
    const modalHTML = `
      <div id="modal-overlay" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onclick="if(event.target === this) app.closeModal()" data-mode="${mode}" data-type="${type}" data-item-id="${
      data?.id || ""
    }">
        <div class="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">
          <div class="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 flex justify-between items-center">
            <h2 class="text-2xl font-bold">
              <i class="fas fa-${
                mode === "view"
                  ? "eye"
                  : mode === "edit"
                  ? "edit"
                  : "plus-circle"
              } mr-2"></i>
              ${mode.charAt(0).toUpperCase() + mode.slice(1)} ${type
      .slice(0, -1)
      .replace("_", " ")}
            </h2>
            <button onclick="app.closeModal()" class="text-white hover:text-gray-200 transition">
              <i class="fas fa-times text-2xl"></i>
            </button>
          </div>
          <div class="p-6">
            ${this.getModalContent(mode, type, data)}
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHTML);
    document.body.style.overflow = "hidden";
  }

  closeModal() {
    const modal = document.getElementById("modal-overlay");
    if (modal) {
      modal.remove();
      document.body.style.overflow = "";
    }
  }

  getModalContent(mode, type, data) {
    if (mode === "view") {
      return this.getViewContent(type, data);
    } else if (mode === "create" || mode === "edit") {
      return this.getFormContent(mode, type, data);
    }
  }

  getViewContent(type, data) {
    if (type === "lessons") {
      return `
        <div class="space-y-4">
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-semibold text-gray-600">Title (English)</label>
              <p class="text-lg text-gray-900">${data.title}</p>
            </div>
            ${
              data.title_ti
                ? `
            <div>
              <label class="text-sm font-semibold text-gray-600">Title (Tigrinya)</label>
              <p class="text-lg tigrinya-text text-gray-900">${data.title_ti}</p>
            </div>`
                : ""
            }
          </div>
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-semibold text-gray-600">Level</label>
              <p class="text-gray-900 capitalize">${data.level}</p>
            </div>
            <div>
              <label class="text-sm font-semibold text-gray-600">Type</label>
              <p class="text-gray-900 capitalize">${data.lesson_type.replace(
                "_",
                " "
              )}</p>
            </div>
          </div>
          <div>
            <label class="text-sm font-semibold text-gray-600">Description (English)</label>
            <p class="text-gray-900">${data.description || "N/A"}</p>
          </div>
          ${
            data.description_ti
              ? `
          <div>
            <label class="text-sm font-semibold text-gray-600">Description (Tigrinya)</label>
            <p class="tigrinya-text text-gray-900">${data.description_ti}</p>
          </div>`
              : ""
          }
          <div>
            <label class="text-sm font-semibold text-gray-600">Content</label>
            <div class="bg-gray-50 p-4 rounded border">
              <pre class="whitespace-pre-wrap text-sm">${data.content}</pre>
            </div>
          </div>
          ${
            data.audio_url
              ? `
          <div>
            <label class="text-sm font-semibold text-gray-600">Audio URL</label>
            <p class="text-blue-600">${data.audio_url}</p>
          </div>`
              : ""
          }
          <div class="flex gap-2 pt-4">
            <button onclick="app.closeModal(); app.editItem('lessons', ${
              data.id
            })" class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              <i class="fas fa-edit mr-2"></i>Edit
            </button>
            <button onclick="app.closeModal()" class="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
              Close
            </button>
          </div>
        </div>
      `;
    } else if (type === "news") {
      return `
        <div class="space-y-4">
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-semibold text-gray-600">Title (English)</label>
              <p class="text-lg text-gray-900">${data.title}</p>
            </div>
            ${
              data.title_ti
                ? `
            <div>
              <label class="text-sm font-semibold text-gray-600">Title (Tigrinya)</label>
              <p class="text-lg tigrinya-text text-gray-900">${data.title_ti}</p>
            </div>`
                : ""
            }
          </div>
          <div>
            <label class="text-sm font-semibold text-gray-600">Category</label>
            <p class="text-gray-900 capitalize">${
              data.category || "general"
            }</p>
          </div>
          <div>
            <label class="text-sm font-semibold text-gray-600">Content (English)</label>
            <div class="bg-gray-50 p-4 rounded border">
              <p class="text-gray-900 whitespace-pre-wrap">${data.content}</p>
            </div>
          </div>
          ${
            data.content_ti
              ? `
          <div>
            <label class="text-sm font-semibold text-gray-600">Content (Tigrinya)</label>
            <div class="bg-gray-50 p-4 rounded border">
              <p class="tigrinya-text text-gray-900 whitespace-pre-wrap">${data.content_ti}</p>
            </div>
          </div>`
              : ""
          }
          ${
            data.image_url
              ? `
          <div>
            <label class="text-sm font-semibold text-gray-600">Image</label>
            <img src="${data.image_url}" alt="${data.title}" class="max-w-full h-auto rounded-lg border">
          </div>`
              : ""
          }
          <div class="flex gap-2 pt-4">
            <button onclick="app.closeModal(); app.editItem('news', ${
              data.id
            })" class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              <i class="fas fa-edit mr-2"></i>Edit
            </button>
            <button onclick="app.closeModal()" class="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
              Close
            </button>
          </div>
        </div>
      `;
    } else if (type === "stories") {
      return `
        <div class="space-y-4">
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-semibold text-gray-600">Title (English)</label>
              <p class="text-lg text-gray-900">${data.title}</p>
            </div>
            ${
              data.title_ti
                ? `
            <div>
              <label class="text-sm font-semibold text-gray-600">Title (Tigrinya)</label>
              <p class="text-lg tigrinya-text text-gray-900">${data.title_ti}</p>
            </div>`
                : ""
            }
          </div>
          <div>
            <label class="text-sm font-semibold text-gray-600">Story Type</label>
            <p class="text-gray-900 capitalize">${data.story_type.replace(
              "_",
              " "
            )}</p>
          </div>
          <div>
            <label class="text-sm font-semibold text-gray-600">Content (English)</label>
            <div class="bg-gray-50 p-4 rounded border">
              <p class="text-gray-900 whitespace-pre-wrap">${data.content}</p>
            </div>
          </div>
          ${
            data.content_ti
              ? `
          <div>
            <label class="text-sm font-semibold text-gray-600">Content (Tigrinya)</label>
            <div class="bg-gray-50 p-4 rounded border">
              <p class="tigrinya-text text-gray-900 whitespace-pre-wrap">${data.content_ti}</p>
            </div>
          </div>`
              : ""
          }
          ${
            data.audio_url
              ? `
          <div>
            <label class="text-sm font-semibold text-gray-600">Audio URL</label>
            <p class="text-blue-600">${data.audio_url}</p>
          </div>`
              : ""
          }
          ${
            data.image_url
              ? `
          <div>
            <label class="text-sm font-semibold text-gray-600">Image</label>
            <img src="${data.image_url}" alt="${data.title}" class="max-w-full h-auto rounded-lg border">
          </div>`
              : ""
          }
          <div class="flex gap-2 pt-4">
            <button onclick="app.closeModal(); app.editItem('stories', ${
              data.id
            })" class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              <i class="fas fa-edit mr-2"></i>Edit
            </button>
            <button onclick="app.closeModal()" class="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
              Close
            </button>
          </div>
        </div>
      `;
    }
  }

  getFormContent(mode, type, data = null) {
    if (type === "lessons") {
      return `
        <form id="item-form" class="space-y-4">
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Title (English) *</label>
              <input type="text" name="title" value="${
                data?.title || ""
              }" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Title (Tigrinya)</label>
              <input type="text" name="title_ti" value="${
                data?.title_ti || ""
              }" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 tigrinya-text">
            </div>
          </div>
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Level *</label>
              <select name="level" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="beginner" ${
                  data?.level === "beginner" ? "selected" : ""
                }>Beginner</option>
                <option value="intermediate" ${
                  data?.level === "intermediate" ? "selected" : ""
                }>Intermediate</option>
                <option value="advanced" ${
                  data?.level === "advanced" ? "selected" : ""
                }>Advanced</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Lesson Type *</label>
              <select name="lesson_type" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="geez_script" ${
                  data?.lesson_type === "geez_script" ? "selected" : ""
                }>Ge'ez Script</option>
                <option value="audio" ${
                  data?.lesson_type === "audio" ? "selected" : ""
                }>Audio</option>
                <option value="quiz" ${
                  data?.lesson_type === "quiz" ? "selected" : ""
                }>Quiz</option>
                <option value="translation" ${
                  data?.lesson_type === "translation" ? "selected" : ""
                }>Translation</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Description (English)</label>
            <textarea name="description" rows="3" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">${
              data?.description || ""
            }</textarea>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Description (Tigrinya)</label>
            <textarea name="description_ti" rows="3" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 tigrinya-text">${
              data?.description_ti || ""
            }</textarea>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Content *</label>
            <textarea name="content" rows="8" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm">${
              data?.content || ""
            }</textarea>
            <p class="text-xs text-gray-500 mt-1">Use JSON format for structured lessons or plain text</p>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Audio URL</label>
            <input type="url" name="audio_url" value="${
              data?.audio_url || ""
            }" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
          </div>
          <div class="flex gap-2 pt-4">
            <button type="submit" class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold">
              <i class="fas fa-save mr-2"></i>${
                mode === "edit" ? "Update" : "Create"
              }
            </button>
            <button type="button" onclick="app.closeModal()" class="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold">
              Cancel
            </button>
          </div>
        </form>
      `;
    } else if (type === "news") {
      return `
        <form id="item-form" class="space-y-4">
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Title (English) *</label>
              <input type="text" name="title" value="${
                data?.title || ""
              }" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Title (Tigrinya)</label>
              <input type="text" name="title_ti" value="${
                data?.title_ti || ""
              }" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 tigrinya-text">
            </div>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Category</label>
            <select name="category" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
              <option value="general" ${
                data?.category === "general" ? "selected" : ""
              }>General</option>
              <option value="community" ${
                data?.category === "community" ? "selected" : ""
              }>Community</option>
              <option value="event" ${
                data?.category === "event" ? "selected" : ""
              }>Event</option>
              <option value="announcement" ${
                data?.category === "announcement" ? "selected" : ""
              }>Announcement</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Content (English) *</label>
            <textarea name="content" rows="8" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">${
              data?.content || ""
            }</textarea>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Content (Tigrinya)</label>
            <textarea name="content_ti" rows="8" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 tigrinya-text">${
              data?.content_ti || ""
            }</textarea>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Image URL</label>
            <input type="url" name="image_url" value="${
              data?.image_url || ""
            }" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
          </div>
          <div class="flex gap-2 pt-4">
            <button type="submit" class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold">
              <i class="fas fa-save mr-2"></i>${
                mode === "edit" ? "Update" : "Create"
              }
            </button>
            <button type="button" onclick="app.closeModal()" class="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold">
              Cancel
            </button>
          </div>
        </form>
      `;
    } else if (type === "stories") {
      return `
        <form id="item-form" class="space-y-4">
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Title (English) *</label>
              <input type="text" name="title" value="${
                data?.title || ""
              }" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Title (Tigrinya)</label>
              <input type="text" name="title_ti" value="${
                data?.title_ti || ""
              }" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 tigrinya-text">
            </div>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Story Type *</label>
            <select name="story_type" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
              <option value="article" ${
                data?.story_type === "article" ? "selected" : ""
              }>Article</option>
              <option value="audio_story" ${
                data?.story_type === "audio_story" ? "selected" : ""
              }>Audio Story</option>
              <option value="community_story" ${
                data?.story_type === "community_story" ? "selected" : ""
              }>Community Story</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Content (English) *</label>
            <textarea name="content" rows="8" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">${
              data?.content || ""
            }</textarea>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Content (Tigrinya)</label>
            <textarea name="content_ti" rows="8" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 tigrinya-text">${
              data?.content_ti || ""
            }</textarea>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Audio URL</label>
            <input type="url" name="audio_url" value="${
              data?.audio_url || ""
            }" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Image URL</label>
            <input type="url" name="image_url" value="${
              data?.image_url || ""
            }" class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
          </div>
          <div class="flex gap-2 pt-4">
            <button type="submit" class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold">
              <i class="fas fa-save mr-2"></i>${
                mode === "edit" ? "Update" : "Create"
              }
            </button>
            <button type="button" onclick="app.closeModal()" class="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold">
              Cancel
            </button>
          </div>
        </form>
      `;
    }
  }

  showConfirmDialog(title, message, onConfirm) {
    // Store callback in global scope temporarily
    window._tempConfirmCallback = onConfirm;

    const dialogHTML = `
      <div id="confirm-dialog" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-md w-full" onclick="event.stopPropagation()">
          <div class="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-t-lg">
            <h3 class="text-xl font-bold">
              <i class="fas fa-exclamation-triangle mr-2"></i>${title}
            </h3>
          </div>
          <div class="p-6">
            <p class="text-gray-700 dark:text-gray-300 mb-6">${message}</p>
            <div class="flex gap-3 justify-end">
              <button onclick="document.getElementById('confirm-dialog').remove(); delete window._tempConfirmCallback;" class="px-6 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition font-semibold">
                Cancel
              </button>
              <button onclick="document.getElementById('confirm-dialog').remove(); if(window._tempConfirmCallback) { window._tempConfirmCallback(); delete window._tempConfirmCallback; }" class="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold">
                <i class="fas fa-trash mr-2"></i>Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML("beforeend", dialogHTML);
  }

  // Search Modal
  openSearchModal() {
    const modalHTML = `
      <div id="search-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-20 p-4" onclick="app.closeSearchModal()">
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full" onclick="event.stopPropagation()">
          <div class="p-4 border-b dark:border-gray-700">
            <div class="flex items-center gap-3">
              <i class="fas fa-search text-gray-400"></i>
              <input type="text" id="search-input" 
                class="flex-1 bg-transparent text-lg outline-none text-gray-800 dark:text-white placeholder-gray-400"
                placeholder="Search lessons, stories, news, community..."
                oninput="app.handleSearchInput(this.value)"
                autofocus>
              <kbd class="hidden sm:inline-block px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-xs rounded">ESC</kbd>
            </div>
          </div>
          <div id="search-results" class="max-h-96 overflow-y-auto p-4">
            <p class="text-gray-500 dark:text-gray-400 text-center py-4">Type to search...</p>
          </div>
          <div class="p-3 border-t dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400 flex justify-between items-center">
            <span><kbd class="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">↵</kbd> to select</span>
            <span><kbd class="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">↑↓</kbd> to navigate</span>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    document.getElementById('search-input').focus();
  }

  closeSearchModal() {
    const modal = document.getElementById('search-modal');
    if (modal) modal.remove();
  }

  async handleSearchInput(query) {
    const resultsContainer = document.getElementById('search-results');
    
    if (query.length < 2) {
      resultsContainer.innerHTML = '<p class="text-gray-500 dark:text-gray-400 text-center py-4">Type at least 2 characters to search...</p>';
      return;
    }

    resultsContainer.innerHTML = '<div class="text-center py-4"><i class="fas fa-spinner fa-spin text-2xl text-blue-500"></i></div>';

    try {
      const response = await axios.get(`${this.apiBase}/search?q=${encodeURIComponent(query)}`);
      const { results, total_results } = response.data;
      
      if (total_results === 0) {
        resultsContainer.innerHTML = '<p class="text-gray-500 dark:text-gray-400 text-center py-4">No results found</p>';
        return;
      }

      let html = '';
      
      // Lessons
      if (results.lessons.length > 0) {
        html += '<div class="mb-4"><h4 class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Lessons</h4>';
        results.lessons.forEach(lesson => {
          html += `
            <a href="#/lesson/${lesson.id}" onclick="app.closeSearchModal()" 
               class="block p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              <div class="flex items-center gap-3">
                <i class="fas fa-book text-blue-500"></i>
                <div>
                  <p class="font-medium text-gray-800 dark:text-white">${lesson.title}</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400">${lesson.level} • ${lesson.lesson_type}</p>
                </div>
              </div>
            </a>
          `;
        });
        html += '</div>';
      }

      // Stories
      if (results.stories.length > 0) {
        html += '<div class="mb-4"><h4 class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Stories</h4>';
        results.stories.forEach(story => {
          html += `
            <a href="#/story/${story.id}" onclick="app.closeSearchModal()"
               class="block p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              <div class="flex items-center gap-3">
                <i class="fas fa-book-open text-green-500"></i>
                <div>
                  <p class="font-medium text-gray-800 dark:text-white">${story.title}</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400">by ${story.author_name}</p>
                </div>
              </div>
            </a>
          `;
        });
        html += '</div>';
      }

      // News
      if (results.news.length > 0) {
        html += '<div class="mb-4"><h4 class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">News</h4>';
        results.news.forEach(item => {
          html += `
            <a href="#/news/${item.id}" onclick="app.closeSearchModal()"
               class="block p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              <div class="flex items-center gap-3">
                <i class="fas fa-newspaper text-amber-500"></i>
                <div>
                  <p class="font-medium text-gray-800 dark:text-white">${item.title}</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400">${item.category || 'News'}</p>
                </div>
              </div>
            </a>
          `;
        });
        html += '</div>';
      }

      // Users
      if (results.users.length > 0) {
        html += '<div class="mb-4"><h4 class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Community Members</h4>';
        results.users.forEach(user => {
          html += `
            <a href="#/community" onclick="app.closeSearchModal()"
               class="block p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              <div class="flex items-center gap-3">
                <i class="fas fa-user text-purple-500"></i>
                <div>
                  <p class="font-medium text-gray-800 dark:text-white">${user.full_name}</p>
                  <p class="text-sm text-gray-500 dark:text-gray-400">${user.location || 'Community member'}</p>
                </div>
              </div>
            </a>
          `;
        });
        html += '</div>';
      }

      resultsContainer.innerHTML = html;
    } catch (error) {
      resultsContainer.innerHTML = '<p class="text-red-500 text-center py-4">Search failed. Please try again.</p>';
    }
  }

  // Bookmarks Page
  renderBookmarks() {
    if (!this.currentUser) {
      window.location.hash = '#/login';
      return '';
    }

    return `
      <!-- Hero Section -->
      <section class="bg-gradient-to-b from-stone-50 to-white py-16 px-4 relative overflow-hidden">
        <div class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f5f5f4" fill-opacity="0.1"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-40"></div>
        <div class="max-w-4xl mx-auto text-center relative z-10">
          <h1 class="text-4xl md:text-5xl font-bold text-stone-900 mb-4 tigrinya-text">
            መልክት ምልክት • My Bookmarks
          </h1>
          <p class="text-xl text-stone-600 max-w-2xl mx-auto">
            Access your saved lessons, stories, and news articles
          </p>
        </div>
      </section>

      <!-- Content Section -->
      <div class="bg-white py-12 px-4">
        <div class="max-w-4xl mx-auto">
          <h2 class="text-3xl font-bold text-stone-800 mb-8">
            <i class="fas fa-bookmark text-amber-600 mr-2"></i> My Bookmarks
          </h2>
          
          <div class="flex gap-2 mb-6">
            <button onclick="app.loadBookmarks('all')" class="bookmark-tab px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition">All</button>
            <button onclick="app.loadBookmarks('lesson')" class="bookmark-tab px-4 py-2 bg-stone-100 text-stone-700 rounded-lg hover:bg-stone-200 transition">Lessons</button>
            <button onclick="app.loadBookmarks('story')" class="bookmark-tab px-4 py-2 bg-stone-100 text-stone-700 rounded-lg hover:bg-stone-200 transition">Stories</button>
            <button onclick="app.loadBookmarks('news')" class="bookmark-tab px-4 py-2 bg-stone-100 text-stone-700 rounded-lg hover:bg-stone-200 transition">News</button>
          </div>
          
          <div id="bookmarks-container" class="space-y-4">
            <div class="text-center py-8">
              <i class="fas fa-spinner fa-spin text-4xl text-amber-600"></i>
            </div>
          </div>
        </div>
      </div>

      ${this.renderFooter()}
    `;
  }

  async loadBookmarks(type = 'all') {
    const container = document.getElementById('bookmarks-container');
    if (!container) return;

    try {
      const url = type === 'all' ? `${this.apiBase}/progress/bookmarks` : `${this.apiBase}/progress/bookmarks?type=${type}`;
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
      
      const { bookmarks } = response.data;
      
      if (bookmarks.length === 0) {
        container.innerHTML = `
          <div class="text-center py-12 text-gray-500 dark:text-gray-400">
            <i class="fas fa-bookmark text-6xl mb-4 opacity-50"></i>
            <p class="text-xl">No bookmarks yet</p>
            <p class="mt-2">Start exploring and bookmark your favorite content!</p>
          </div>
        `;
        return;
      }

      container.innerHTML = bookmarks.map(b => `
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex items-center justify-between">
          <a href="#/${b.content_type === 'lesson' ? 'lesson' : b.content_type}/${b.content_id}" class="flex items-center gap-4 flex-1">
            <div class="w-10 h-10 rounded-full bg-${b.content_type === 'lesson' ? 'blue' : b.content_type === 'story' ? 'green' : 'amber'}-100 flex items-center justify-center">
              <i class="fas fa-${b.content_type === 'lesson' ? 'book' : b.content_type === 'story' ? 'book-open' : 'newspaper'} text-${b.content_type === 'lesson' ? 'blue' : b.content_type === 'story' ? 'green' : 'amber'}-600"></i>
            </div>
            <div>
              <h3 class="font-semibold text-gray-800 dark:text-white">${b.content_title || 'Untitled'}</h3>
              <p class="text-sm text-gray-500 dark:text-gray-400 capitalize">${b.content_type}</p>
            </div>
          </a>
          <button onclick="app.removeBookmark('${b.content_type}', ${b.content_id})" class="text-red-500 hover:text-red-700 p-2" title="Remove bookmark">
            <i class="fas fa-times"></i>
          </button>
        </div>
      `).join('');
    } catch (error) {
      container.innerHTML = '<p class="text-red-500 text-center py-8">Failed to load bookmarks</p>';
    }
  }

  async addBookmark(contentType, contentId) {
    if (!this.token) {
      this.showNotification('Please log in to bookmark', 'error');
      return;
    }

    try {
      await axios.post(`${this.apiBase}/progress/bookmarks`, {
        content_type: contentType,
        content_id: contentId
      }, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
      this.showNotification('Bookmarked!', 'success');
      this.render(); // Refresh to update bookmark button
    } catch (error) {
      this.showNotification('Failed to bookmark', 'error');
    }
  }

  async removeBookmark(contentType, contentId) {
    try {
      await axios.delete(`${this.apiBase}/progress/bookmarks/${contentType}/${contentId}`, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
      this.showNotification('Bookmark removed', 'info');
      this.loadBookmarks('all');
    } catch (error) {
      this.showNotification('Failed to remove bookmark', 'error');
    }
  }

  // Progress tracking
  async trackLessonProgress(lessonId, status, progressPercentage = 0) {
    if (!this.token) return;

    try {
      await axios.post(`${this.apiBase}/progress/lessons/${lessonId}`, {
        status,
        progress_percentage: progressPercentage
      }, {
        headers: { Authorization: `Bearer ${this.token}` }
      });
    } catch (error) {
      console.error('Failed to track progress:', error);
    }
  }

  // Render progress indicator
  renderProgressRing(percentage, size = 40) {
    const radius = (size - 4) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;
    
    return `
      <svg width="${size}" height="${size}" class="progress-ring">
        <circle
          stroke="#e5e7eb"
          stroke-width="4"
          fill="transparent"
          r="${radius}"
          cx="${size/2}"
          cy="${size/2}"
        />
        <circle
          class="progress-ring"
          stroke="#3b82f6"
          stroke-width="4"
          stroke-linecap="round"
          fill="transparent"
          r="${radius}"
          cx="${size/2}"
          cy="${size/2}"
          style="stroke-dasharray: ${circumference} ${circumference}; stroke-dashoffset: ${offset}; transform: rotate(-90deg); transform-origin: 50% 50%;"
        />
        <text x="50%" y="50%" text-anchor="middle" dy=".3em" class="text-xs font-semibold fill-current text-gray-700 dark:text-white">${percentage}%</text>
      </svg>
    `;
  }

  showNotification(message, type = "info") {
    const bgColor =
      type === "success"
        ? "bg-green-500"
        : type === "error"
        ? "bg-red-500"
        : "bg-blue-500";
    const icon =
      type === "success"
        ? "fa-check-circle"
        : type === "error"
        ? "fa-exclamation-circle"
        : "fa-info-circle";

    const notificationHTML = `
      <div id="notification" class="fixed top-4 right-4 ${bgColor} text-white px-6 py-4 rounded-lg shadow-2xl z-50 flex items-center gap-3 animate-slide-in">
        <i class="fas ${icon} text-xl"></i>
        <span class="font-semibold">${message}</span>
      </div>
    `;

    document.body.insertAdjacentHTML("beforeend", notificationHTML);
    setTimeout(() => {
      const notification = document.getElementById("notification");
      if (notification) {
        notification.style.opacity = "0";
        notification.style.transform = "translateX(100%)";
        notification.style.transition = "all 0.3s ease";
        setTimeout(() => notification.remove(), 300);
      }
    }, 3000);
  }

  async handleFormSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    // Get type, mode, and ID from modal data attributes
    const modal = document.getElementById("modal-overlay");
    const mode = modal.dataset.mode;
    const type = modal.dataset.type;
    const itemId = modal.dataset.itemId;

    try {
      if (mode === "edit" && itemId) {
        await axios.put(`${this.apiBase}/${type}/${itemId}`, data, {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        this.showNotification(
          `${type.slice(0, -1)} updated successfully!`,
          "success"
        );
      } else {
        await axios.post(`${this.apiBase}/${type}`, data, {
          headers: { Authorization: `Bearer ${this.token}` },
        });
        this.showNotification(
          `${type.slice(0, -1)} created successfully!`,
          "success"
        );
      }
      this.closeModal();
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      this.showNotification(
        `Failed to save: ${error.response?.data?.error || error.message}`,
        "error"
      );
    }
  }
}

// Initialize the application
const app = new TigriConnect();
