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
    } else if (hash === "/development") {
      content = this.renderDevelopment();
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
          <a href="#/development" class="block hover:text-amber-200 transition py-2" role="menuitem"><svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg> Development</a>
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
    return `
      <div class="min-h-screen">
        <!-- Hero Section -->
        <section class="relative bg-gradient-to-b from-stone-50 to-white overflow-hidden">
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

        <!-- Features Section -->
        <section class="py-16 bg-white">
          <div class="max-w-7xl mx-auto px-4">
            <h2 class="text-4xl font-bold text-center mb-12 text-stone-800">
              <span class="tigrinya-text">ስራሕና</span> • Our Features
            </h2>

            <div class="grid md:grid-cols-3 gap-8">
              <div class="bg-gradient-to-br from-stone-50 to-stone-100 p-8 rounded-xl shadow-soft hover:shadow-glow transition-shadow border border-stone-200">
                <div class="text-4xl mb-4 text-amber-600">
                  <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10m-9 0V1m10 3V1m0 3l1 1v16a2 2 0 01-2 2H6a2 2 0 01-2-2V5l1-1z"></path>
                  </svg>
                </div>
                <h3 class="text-2xl font-bold mb-4 text-stone-800">Language Learning</h3>
                <p class="text-stone-600 mb-4">
                  Master Ge'ez script with interactive lessons, audio pronunciation,
                  and quizzes. Perfect for beginners and advanced learners.
                </p>
                <a href="#/lessons" class="text-amber-600 font-semibold hover:text-amber-700 inline-flex items-center">
                  Explore Lessons 
                  <svg class="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </a>
              </div>

              <div class="bg-gradient-to-br from-amber-50 to-amber-100 p-8 rounded-xl shadow-soft hover:shadow-glow transition-shadow border border-amber-200">
                <div class="text-4xl mb-4 text-amber-600">
                  <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                  </svg>
                </div>
                <h3 class="text-2xl font-bold mb-4 text-stone-800">Diaspora Hub</h3>
                <p class="text-stone-600 mb-4">
                  Connect with Tigrinya speakers worldwide. Share experiences,
                  find community members, and stay updated with news.
                </p>
                <a href="#/community" class="text-amber-600 font-semibold hover:text-amber-700 inline-flex items-center">
                  Join Community 
                  <svg class="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </a>
              </div>

              <div class="bg-gradient-to-br from-stone-50 to-stone-100 p-8 rounded-xl shadow-soft hover:shadow-glow transition-shadow border border-stone-200">
                <div class="text-4xl mb-4 text-amber-600">
                  <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
                  </svg>
                </div>
                <h3 class="text-2xl font-bold mb-4 text-stone-800">Cultural Stories</h3>
                <p class="text-stone-600 mb-4">
                  Discover rich Tigrinya culture through articles, audio stories,
                  and community contributions. Preserve our heritage.
                </p>
                <a href="#/stories" class="text-amber-600 font-semibold hover:text-amber-700 inline-flex items-center">
                  Read Stories 
                  <svg class="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </section>

        <!-- Stats Section -->
        <section class="py-16 bg-stone-50">
          <div class="max-w-7xl mx-auto px-4">
            <div class="grid md:grid-cols-4 gap-8 text-center">
              <div>
                <div class="text-4xl font-bold text-amber-600 mb-2">15+</div>
                <div class="text-stone-600">Interactive Lessons</div>
              </div>
              <div>
                <div class="text-4xl font-bold text-amber-600 mb-2" id="user-count">Loading...</div>
                <div class="text-stone-600">Community Members</div>
              </div>
              <div>
                <div class="text-4xl font-bold text-amber-600 mb-2" id="story-count">Loading...</div>
                <div class="text-stone-600">Cultural Stories</div>
              </div>
              <div>
                <div class="text-4xl font-bold text-amber-600 mb-2">Global</div>
                <div class="text-stone-600">Diaspora Network</div>
              </div>
            </div>
          </div>
        </section>

        <!-- CTA Section -->
        <section class="py-16 bg-gradient-to-r from-stone-800 to-stone-900 text-white">
          <div class="max-w-4xl mx-auto px-4 text-center">
            <h2 class="text-3xl md:text-4xl font-bold mb-6 tigrinya-text">
              እንኳዕብደሓን መፃእኩም • Join Us Today
            </h2>
            <p class="text-xl mb-8 text-stone-200">
              Become part of the global movement preserving and promoting Tigrinya language and culture
            </p>
            <a href="#/register" class="bg-amber-600 hover:bg-amber-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-colors inline-flex items-center">
              <svg class="mr-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
              </svg>
              Create Free Account
            </a>
          </div>
        </section>

        <!-- Footer -->
        <footer class="bg-stone-900 text-stone-300 py-12">
          <div class="max-w-7xl mx-auto px-4">
            <div class="grid md:grid-cols-4 gap-8">
              <div class="md:col-span-2">
                <div class="flex items-center space-x-2 mb-4">
                  <img src="/static/logo.svg" alt="TigriConnect Logo" class="w-10 h-10">
                  <div>
                    <div class="text-xl font-bold text-white">TigriConnect</div>
                    <div class="text-sm text-stone-400">ትግሪኮነክት</div>
                  </div>
                </div>
                <p class="text-stone-400 mb-4">
                  Learn Tigrinya, explore culture, and connect with the global diaspora community. Free and accessible to all.
                </p>
                <div class="flex items-center gap-2 text-xs text-stone-400 mb-4">
                  <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                  <span>A Ternafit.org Initiative</span>
                </div>
                <a href="mailto:connect@ternafit.org" class="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-white transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  connect@ternafit.org
                </a>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Platform</h3>
                <ul class="space-y-3">
                  <li><a href="#/lessons" class="text-sm text-stone-400 hover:text-white transition">Learn Tigrinya</a></li>
                  <li><a href="#/stories" class="text-sm text-stone-400 hover:text-white transition">Stories & Culture</a></li>
                  <li><a href="#/community" class="text-sm text-stone-400 hover:text-white transition">Community</a></li>
                  <li><a href="#/news" class="text-sm text-stone-400 hover:text-white transition">News</a></li>
                </ul>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Ternafit Ecosystem</h3>
                <ul class="space-y-3">
                  <li><a href="https://ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Ternafit.org
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tutor.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tutor Platform
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tigray.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tigray Information
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                </ul>
                <p class="mt-4 text-xs text-stone-500 leading-relaxed">
                  Part of a network of platforms serving the Tigrinya-speaking community worldwide.
                </p>
              </div>
            </div>
            
            <div class="border-t border-stone-800 mt-8 pt-8">
              <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-stone-500">
                  <p>&copy; 2026 Ternafit.org</p>
                  <span class="hidden sm:inline">•</span>
                  <p>All rights reserved</p>
                </div>
                <div class="flex items-center gap-2 text-sm text-stone-500">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"></path>
                  </svg>
                  <span>Built for the global Tigrinya community</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    `;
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
    return `
      <style>
        select option {
          background-color: white !important;
          color: #1f2937 !important;
        }
        .dark select option {
          background-color: white !important;
          color: #1f2937 !important;
        }
      </style>
      <div class="min-h-screen">
        <!-- Hero Section -->
        <section class="relative bg-gradient-to-b from-stone-50 to-white dark:from-stone-800 dark:to-stone-900 overflow-hidden py-12 px-4">
          <!-- Subtle pattern overlay -->
          <div
            class="absolute inset-0 opacity-[0.03]"
            style="background-image: radial-gradient(circle at 1px 1px, #78350f 1px, transparent 0); background-size: 24px 24px;"
          ></div>

          <div class="relative max-w-7xl mx-auto">
            <div class="text-center mb-12">
              <h1 class="text-4xl font-bold text-stone-900 dark:text-stone-100 mb-4">
                <span class="tigrinya-text">ትምህርቲ ቋንቋ ትግርኛ</span> • Language Lessons
              </h1>
              <p class="text-xl text-stone-600 dark:text-stone-400">
                Master Tigrinya with interactive lessons, from Ge'ez script to conversational fluency
              </p>
            </div>
          </div>
        </section>

        <!-- Content Section -->
        <section class="py-16 bg-white dark:bg-stone-900">
          <div class="max-w-7xl mx-auto px-4">
            <!-- Filters -->
            <div class="bg-stone-50 dark:bg-stone-800 rounded-lg shadow-soft border border-stone-200 dark:border-stone-700 p-6 mb-8">
              <div class="flex flex-wrap gap-4">
                <select id="level-filter" class="px-4 py-2 border border-stone-300 dark:border-stone-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-white text-stone-900">
                  <option value="">All Levels</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>

                <select id="type-filter" class="px-4 py-2 border border-stone-300 dark:border-stone-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-white text-stone-900">
                  <option value="">All Types</option>
                  <option value="geez_script">Ge'ez Script</option>
                  <option value="audio">Audio Lessons</option>
                  <option value="quiz">Quizzes</option>
                  <option value="translation">Translation</option>
                </select>
              </div>
            </div>

            <!-- Lessons Grid -->
            <div id="lessons-container" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div class="text-center py-8">
                <i class="fas fa-spinner fa-spin text-4xl text-amber-600"></i>
                <p class="mt-4 text-stone-600 dark:text-stone-400">Loading lessons...</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Footer -->
        <footer class="bg-stone-900 text-stone-300 py-12">
          <div class="max-w-7xl mx-auto px-4">
            <div class="grid md:grid-cols-4 gap-8">
              <div class="md:col-span-2">
                <div class="flex items-center space-x-2 mb-4">
                  <img src="/static/logo.svg" alt="TigriConnect Logo" class="w-10 h-10">
                  <div>
                    <div class="text-xl font-bold text-white">TigriConnect</div>
                    <div class="text-sm text-stone-400">ትግሪኮነክት</div>
                  </div>
                </div>
                <p class="text-stone-400 mb-4">
                  Learn Tigrinya, explore culture, and connect with the global diaspora community. Free and accessible to all.
                </p>
                <div class="flex items-center gap-2 text-xs text-stone-400 mb-4">
                  <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                  <span>A Ternafit.org Initiative</span>
                </div>
                <a href="mailto:connect@ternafit.org" class="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-white transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  connect@ternafit.org
                </a>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Platform</h3>
                <ul class="space-y-3">
                  <li><a href="#/lessons" class="text-sm text-stone-400 hover:text-white transition">Learn Tigrinya</a></li>
                  <li><a href="#/stories" class="text-sm text-stone-400 hover:text-white transition">Stories & Culture</a></li>
                  <li><a href="#/community" class="text-sm text-stone-400 hover:text-white transition">Community</a></li>
                  <li><a href="#/news" class="text-sm text-stone-400 hover:text-white transition">News</a></li>
                </ul>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Ternafit Ecosystem</h3>
                <ul class="space-y-3">
                  <li><a href="https://ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Ternafit.org
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tutor.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tutor Platform
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tigray.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tigray Information
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                </ul>
                <p class="mt-4 text-xs text-stone-500 leading-relaxed">
                  Part of a network of platforms serving the Tigrinya-speaking community worldwide.
                </p>
              </div>
            </div>
            
            <div class="border-t border-stone-800 mt-8 pt-8">
              <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-stone-500">
                  <p>&copy; 2026 Ternafit.org</p>
                  <span class="hidden sm:inline">•</span>
                  <p>All rights reserved</p>
                </div>
                <div class="flex items-center gap-2 text-sm text-stone-500">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"></path>
                  </svg>
                  <span>Built for the global Tigrinya community</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    `;
  }

  renderLessonDetail(id) {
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
                <span class="tigrinya-text">ትምህርቲ</span> • Lesson
              </h1>
              <p class="text-xl text-stone-600">
                Interactive Tigrinya language learning experience
              </p>
            </div>
          </div>
        </section>

        <!-- Content Section -->
        <section class="py-16 bg-white">
          <div class="max-w-4xl mx-auto px-4">
            <div id="lesson-detail-container">
              <div class="text-center py-8">
                <i class="fas fa-spinner fa-spin text-4xl text-amber-600"></i>
                <p class="mt-4 text-stone-600">Loading lesson...</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Footer -->
        <footer class="bg-stone-900 text-stone-300 py-12">
          <div class="max-w-7xl mx-auto px-4">
            <div class="grid md:grid-cols-4 gap-8">
              <div class="md:col-span-2">
                <div class="flex items-center space-x-2 mb-4">
                  <img src="/static/logo.svg" alt="TigriConnect Logo" class="w-10 h-10">
                  <div>
                    <div class="text-xl font-bold text-white">TigriConnect</div>
                    <div class="text-sm text-stone-400">ትግሪኮነክት</div>
                  </div>
                </div>
                <p class="text-stone-400 mb-4">
                  Learn Tigrinya, explore culture, and connect with the global diaspora community. Free and accessible to all.
                </p>
                <div class="flex items-center gap-2 text-xs text-stone-400 mb-4">
                  <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                  <span>A Ternafit.org Initiative</span>
                </div>
                <a href="mailto:connect@ternafit.org" class="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-white transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  connect@ternafit.org
                </a>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Platform</h3>
                <ul class="space-y-3">
                  <li><a href="#/lessons" class="text-sm text-stone-400 hover:text-white transition">Learn Tigrinya</a></li>
                  <li><a href="#/stories" class="text-sm text-stone-400 hover:text-white transition">Stories & Culture</a></li>
                  <li><a href="#/community" class="text-sm text-stone-400 hover:text-white transition">Community</a></li>
                  <li><a href="#/news" class="text-sm text-stone-400 hover:text-white transition">News</a></li>
                </ul>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Ternafit Ecosystem</h3>
                <ul class="space-y-3">
                  <li><a href="https://ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Ternafit.org
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tutor.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tutor Platform
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tigray.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tigray Information
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                </ul>
                <p class="mt-4 text-xs text-stone-500 leading-relaxed">
                  Part of a network of platforms serving the Tigrinya-speaking community worldwide.
                </p>
              </div>
            </div>
            
            <div class="border-t border-stone-800 mt-8 pt-8">
              <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-stone-500">
                  <p>&copy; 2026 Ternafit.org</p>
                  <span class="hidden sm:inline">•</span>
                  <p>All rights reserved</p>
                </div>
                <div class="flex items-center gap-2 text-sm text-stone-500">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"></path>
                  </svg>
                  <span>Built for the global Tigrinya community</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    `;
  }

  renderCommunity() {
    return `
      <div class="min-h-screen">
        <!-- Hero Section -->
        <section class="relative bg-gradient-to-b from-stone-50 to-white overflow-hidden py-12 px-4">
          <!-- Subtle pattern overlay -->
          <div
            class="absolute inset-0 opacity-[0.03]"
            style="background-image: radial-gradient(circle at 1px 1px, #78350f 1px, transparent 0); background-size: 24px 24px;"
          ></div>

          <div class="relative max-w-7xl mx-auto">
            <div class="text-center mb-12">
              <h1 class="text-4xl font-bold text-stone-900 mb-4">
                <span class="tigrinya-text">ሕብረተሰብ</span> • Community Directory
              </h1>
              <p class="text-xl text-stone-600">
                Connect with Tigrinya speakers around the world
              </p>
            </div>
          </div>
        </section>

        <!-- Content Section -->
        <section class="py-16 bg-white">
          <div class="max-w-7xl mx-auto px-4">
            <!-- Filters -->
            <div class="bg-stone-50 rounded-lg shadow-soft border border-stone-200 p-6 mb-8">
              <div class="flex flex-wrap gap-4">
                <button id="filter-all" class="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition">
                  All Members
                </button>
                <button id="filter-diaspora" class="px-4 py-2 bg-stone-200 text-stone-700 rounded-lg hover:bg-stone-300 transition">
                  Diaspora Only
              </button>
                <button id="filter-local" class="px-4 py-2 bg-stone-200 text-stone-700 rounded-lg hover:bg-stone-300 transition">
                  Local Members
                </button>
              </div>
            </div>

            <!-- Community Members Grid -->
            <div id="community-container" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div class="text-center py-8">
                <i class="fas fa-spinner fa-spin text-4xl text-amber-600"></i>
                <p class="mt-4 text-stone-600">Loading community members...</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Footer -->
        <footer class="bg-stone-900 text-stone-300 py-12">
          <div class="max-w-7xl mx-auto px-4">
            <div class="grid md:grid-cols-4 gap-8">
              <div class="md:col-span-2">
                <div class="flex items-center space-x-2 mb-4">
                  <img src="/static/logo.svg" alt="TigriConnect Logo" class="w-10 h-10">
                  <div>
                    <div class="text-xl font-bold text-white">TigriConnect</div>
                    <div class="text-sm text-stone-400">ትግሪኮነክት</div>
                  </div>
                </div>
                <p class="text-stone-400 mb-4">
                  Learn Tigrinya, explore culture, and connect with the global diaspora community. Free and accessible to all.
                </p>
                <div class="flex items-center gap-2 text-xs text-stone-400 mb-4">
                  <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                  <span>A Ternafit.org Initiative</span>
                </div>
                <a href="mailto:connect@ternafit.org" class="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-white transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  connect@ternafit.org
                </a>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Platform</h3>
                <ul class="space-y-3">
                  <li><a href="#/lessons" class="text-sm text-stone-400 hover:text-white transition">Learn Tigrinya</a></li>
                  <li><a href="#/stories" class="text-sm text-stone-400 hover:text-white transition">Stories & Culture</a></li>
                  <li><a href="#/community" class="text-sm text-stone-400 hover:text-white transition">Community</a></li>
                  <li><a href="#/news" class="text-sm text-stone-400 hover:text-white transition">News</a></li>
                </ul>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Ternafit Ecosystem</h3>
                <ul class="space-y-3">
                  <li><a href="https://ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Ternafit.org
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tutor.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tutor Platform
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tigray.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tigray Information
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                </ul>
                <p class="mt-4 text-xs text-stone-500 leading-relaxed">
                  Part of a network of platforms serving the Tigrinya-speaking community worldwide.
                </p>
              </div>
            </div>
            
            <div class="border-t border-stone-800 mt-8 pt-8">
              <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-stone-500">
                  <p>&copy; 2026 Ternafit.org</p>
                  <span class="hidden sm:inline">•</span>
                  <p>All rights reserved</p>
                </div>
                <div class="flex items-center gap-2 text-sm text-stone-500">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"></path>
                  </svg>
                  <span>Built for the global Tigrinya community</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    `;
  }

  renderNews() {
    return `
      <div class="min-h-screen">
        <!-- Hero Section -->
        <section class="relative bg-gradient-to-b from-stone-50 to-white overflow-hidden py-12 px-4">
          <!-- Subtle pattern overlay -->
          <div
            class="absolute inset-0 opacity-[0.03]"
            style="background-image: radial-gradient(circle at 1px 1px, #78350f 1px, transparent 0); background-size: 24px 24px;"
          ></div>

          <div class="relative max-w-7xl mx-auto">
            <div class="text-center mb-12">
              <h1 class="text-4xl font-bold text-stone-900 mb-4">
                <span class="tigrinya-text">ዜና</span> • Community News
              </h1>
              <p class="text-xl text-stone-600">
                Stay updated with the latest from the Tigrinya community
              </p>
            </div>
          </div>
        </section>

        <!-- Content Section -->
        <section class="py-16 bg-white">
          <div class="max-w-7xl mx-auto px-4">
            <!-- News Grid -->
            <div id="news-container" class="space-y-6">
              <div class="text-center py-8">
                <i class="fas fa-spinner fa-spin text-4xl text-amber-600"></i>
                <p class="mt-4 text-stone-600">Loading news...</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Footer -->
        <footer class="bg-stone-900 text-stone-300 py-12">
          <div class="max-w-7xl mx-auto px-4">
            <div class="grid md:grid-cols-4 gap-8">
              <div class="md:col-span-2">
                <div class="flex items-center space-x-2 mb-4">
                  <img src="/static/logo.svg" alt="TigriConnect Logo" class="w-10 h-10">
                  <div>
                    <div class="text-xl font-bold text-white">TigriConnect</div>
                    <div class="text-sm text-stone-400">ትግሪኮነክት</div>
                  </div>
                </div>
                <p class="text-stone-400 mb-4">
                  Learn Tigrinya, explore culture, and connect with the global diaspora community. Free and accessible to all.
                </p>
                <div class="flex items-center gap-2 text-xs text-stone-400 mb-4">
                  <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                  <span>A Ternafit.org Initiative</span>
                </div>
                <a href="mailto:connect@ternafit.org" class="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-white transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  connect@ternafit.org
                </a>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Platform</h3>
                <ul class="space-y-3">
                  <li><a href="#/lessons" class="text-sm text-stone-400 hover:text-white transition">Learn Tigrinya</a></li>
                  <li><a href="#/stories" class="text-sm text-stone-400 hover:text-white transition">Stories & Culture</a></li>
                  <li><a href="#/community" class="text-sm text-stone-400 hover:text-white transition">Community</a></li>
                  <li><a href="#/news" class="text-sm text-stone-400 hover:text-white transition">News</a></li>
                </ul>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Ternafit Ecosystem</h3>
                <ul class="space-y-3">
                  <li><a href="https://ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Ternafit.org
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tutor.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tutor Platform
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tigray.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tigray Information
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                </ul>
                <p class="mt-4 text-xs text-stone-500 leading-relaxed">
                  Part of a network of platforms serving the Tigrinya-speaking community worldwide.
                </p>
              </div>
            </div>
            
            <div class="border-t border-stone-800 mt-8 pt-8">
              <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-stone-500">
                  <p>&copy; 2026 Ternafit.org</p>
                  <span class="hidden sm:inline">•</span>
                  <p>All rights reserved</p>
                </div>
                <div class="flex items-center gap-2 text-sm text-stone-500">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"></path>
                  </svg>
                  <span>Built for the global Tigrinya community</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    `;
  }

  renderNewsDetail(id) {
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
                <span class="tigrinya-text">ዜና</span> • News Article
              </h1>
              <p class="text-xl text-stone-600">
                Community news and updates
              </p>
            </div>
          </div>
        </section>

        <!-- Content Section -->
        <section class="py-16 bg-white">
          <div class="max-w-4xl mx-auto px-4">
            <div id="news-detail-container">
              <div class="text-center py-8">
                <i class="fas fa-spinner fa-spin text-4xl text-amber-600"></i>
                <p class="mt-4 text-stone-600">Loading news...</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Footer -->
        <footer class="bg-stone-900 text-stone-300 py-12">
          <div class="max-w-7xl mx-auto px-4">
            <div class="grid md:grid-cols-4 gap-8">
              <div class="md:col-span-2">
                <div class="flex items-center space-x-2 mb-4">
                  <img src="/static/logo.svg" alt="TigriConnect Logo" class="w-10 h-10">
                  <div>
                    <div class="text-xl font-bold text-white">TigriConnect</div>
                    <div class="text-sm text-stone-400">ትግሪኮነክት</div>
                  </div>
                </div>
                <p class="text-stone-400 mb-4">
                  Learn Tigrinya, explore culture, and connect with the global diaspora community. Free and accessible to all.
                </p>
                <div class="flex items-center gap-2 text-xs text-stone-400 mb-4">
                  <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                  <span>A Ternafit.org Initiative</span>
                </div>
                <a href="mailto:connect@ternafit.org" class="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-white transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  connect@ternafit.org
                </a>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Platform</h3>
                <ul class="space-y-3">
                  <li><a href="#/lessons" class="text-sm text-stone-400 hover:text-white transition">Learn Tigrinya</a></li>
                  <li><a href="#/stories" class="text-sm text-stone-400 hover:text-white transition">Stories & Culture</a></li>
                  <li><a href="#/community" class="text-sm text-stone-400 hover:text-white transition">Community</a></li>
                  <li><a href="#/news" class="text-sm text-stone-400 hover:text-white transition">News</a></li>
                </ul>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Ternafit Ecosystem</h3>
                <ul class="space-y-3">
                  <li><a href="https://ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Ternafit.org
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tutor.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tutor Platform
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tigray.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tigray Information
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                </ul>
                <p class="mt-4 text-xs text-stone-500 leading-relaxed">
                  Part of a network of platforms serving the Tigrinya-speaking community worldwide.
                </p>
              </div>
            </div>
            
            <div class="border-t border-stone-800 mt-8 pt-8">
              <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-stone-500">
                  <p>&copy; 2026 Ternafit.org</p>
                  <span class="hidden sm:inline">•</span>
                  <p>All rights reserved</p>
                </div>
                <div class="flex items-center gap-2 text-sm text-stone-500">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"></path>
                  </svg>
                  <span>Built for the global Tigrinya community</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    `;
  }

  renderStories() {
    return `
      <div class="min-h-screen">
        <!-- Hero Section -->
        <section class="relative bg-gradient-to-b from-stone-50 to-white overflow-hidden py-12 px-4">
          <!-- Subtle pattern overlay -->
          <div
            class="absolute inset-0 opacity-[0.03]"
            style="background-image: radial-gradient(circle at 1px 1px, #78350f 1px, transparent 0); background-size: 24px 24px;"
          ></div>

          <div class="relative max-w-7xl mx-auto">
            <div class="text-center mb-12">
              <h1 class="text-4xl font-bold text-stone-900 mb-4">
                <span class="tigrinya-text">ዛንታታት</span> • Cultural Stories
              </h1>
              <p class="text-xl text-stone-600">
                Discover and share the rich heritage of Tigrinya culture
              </p>
            </div>
          </div>
        </section>

        <!-- Content Section -->
        <section class="py-16 bg-white">
          <div class="max-w-7xl mx-auto px-4">
            ${
              this.currentUser
                ? `
            <div class="bg-stone-50 rounded-lg shadow-soft border border-stone-200 p-6 mb-8">
              <button id="create-story-btn" class="bg-amber-600 text-white px-6 py-3 rounded-lg hover:bg-amber-700 transition">
                <i class="fas fa-plus mr-2"></i> Share Your Story
              </button>
            </div>
            `
                : ""
            }

            <!-- Filters -->
            <div class="bg-stone-50 rounded-lg shadow-soft border border-stone-200 p-6 mb-8">
              <div class="flex flex-wrap gap-4">
                <button data-type="" class="story-filter px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition">
                  All Stories
                </button>
                <button data-type="article" class="story-filter px-4 py-2 bg-stone-200 text-stone-700 rounded-lg hover:bg-stone-300 transition">
                  Articles
                </button>
                <button data-type="audio_story" class="story-filter px-4 py-2 bg-stone-200 text-stone-700 rounded-lg hover:bg-stone-300 transition">
                  Audio Stories
                </button>
                <button data-type="community_story" class="story-filter px-4 py-2 bg-stone-200 text-stone-700 rounded-lg hover:bg-stone-300 transition">
                  Community Stories
                </button>
              </div>
            </div>

            <!-- Stories Grid -->
            <div id="stories-container" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div class="text-center py-8">
                <i class="fas fa-spinner fa-spin text-4xl text-amber-600"></i>
                <p class="mt-4 text-stone-600">Loading stories...</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Footer -->
        <footer class="bg-stone-900 text-stone-300 py-12">
          <div class="max-w-7xl mx-auto px-4">
            <div class="grid md:grid-cols-4 gap-8">
              <div class="md:col-span-2">
                <div class="flex items-center space-x-2 mb-4">
                  <img src="/static/logo.svg" alt="TigriConnect Logo" class="w-10 h-10">
                  <div>
                    <div class="text-xl font-bold text-white">TigriConnect</div>
                    <div class="text-sm text-stone-400">ትግሪኮነክት</div>
                  </div>
                </div>
                <p class="text-stone-400 mb-4">
                  Learn Tigrinya, explore culture, and connect with the global diaspora community. Free and accessible to all.
                </p>
                <div class="flex items-center gap-2 text-xs text-stone-400 mb-4">
                  <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                  <span>A Ternafit.org Initiative</span>
                </div>
                <a href="mailto:connect@ternafit.org" class="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-white transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  connect@ternafit.org
                </a>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Platform</h3>
                <ul class="space-y-3">
                  <li><a href="#/lessons" class="text-sm text-stone-400 hover:text-white transition">Learn Tigrinya</a></li>
                  <li><a href="#/stories" class="text-sm text-stone-400 hover:text-white transition">Stories & Culture</a></li>
                  <li><a href="#/community" class="text-sm text-stone-400 hover:text-white transition">Community</a></li>
                  <li><a href="#/news" class="text-sm text-stone-400 hover:text-white transition">News</a></li>
                </ul>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Ternafit Ecosystem</h3>
                <ul class="space-y-3">
                  <li><a href="https://ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Ternafit.org
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tutor.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tutor Platform
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tigray.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tigray Information
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                </ul>
                <p class="mt-4 text-xs text-stone-500 leading-relaxed">
                  Part of a network of platforms serving the Tigrinya-speaking community worldwide.
                </p>
              </div>
            </div>
            
            <div class="border-t border-stone-800 mt-8 pt-8">
              <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-stone-500">
                  <p>&copy; 2026 Ternafit.org</p>
                  <span class="hidden sm:inline">•</span>
                  <p>All rights reserved</p>
                </div>
                <div class="flex items-center gap-2 text-sm text-stone-500">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"></path>
                  </svg>
                  <span>Built for the global Tigrinya community</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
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

        <!-- Footer -->
        <footer class="bg-stone-900 text-stone-300 py-12">
          <div class="max-w-7xl mx-auto px-4">
            <div class="grid md:grid-cols-4 gap-8">
              <div class="md:col-span-2">
                <div class="flex items-center space-x-2 mb-4">
                  <img src="/static/logo.svg" alt="TigriConnect Logo" class="w-10 h-10">
                  <div>
                    <div class="text-xl font-bold text-white">TigriConnect</div>
                    <div class="text-sm text-stone-400">ትግሪኮነክት</div>
                  </div>
                </div>
                <p class="text-stone-400 mb-4">
                  Learn Tigrinya, explore culture, and connect with the global diaspora community. Free and accessible to all.
                </p>
                <div class="flex items-center gap-2 text-xs text-stone-400 mb-4">
                  <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                  <span>A Ternafit.org Initiative</span>
                </div>
                <a href="mailto:connect@ternafit.org" class="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-white transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  connect@ternafit.org
                </a>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Platform</h3>
                <ul class="space-y-3">
                  <li><a href="#/lessons" class="text-sm text-stone-400 hover:text-white transition">Learn Tigrinya</a></li>
                  <li><a href="#/stories" class="text-sm text-stone-400 hover:text-white transition">Stories & Culture</a></li>
                  <li><a href="#/community" class="text-sm text-stone-400 hover:text-white transition">Community</a></li>
                  <li><a href="#/news" class="text-sm text-stone-400 hover:text-white transition">News</a></li>
                </ul>
              </div>
              
              <div>
                <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Ternafit Ecosystem</h3>
                <ul class="space-y-3">
                  <li><a href="https://ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Ternafit.org
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tutor.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tutor Platform
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                  <li><a href="https://tigray.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                    Tigray Information
                    <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                    </svg>
                  </a></li>
                </ul>
                <p class="mt-4 text-xs text-stone-500 leading-relaxed">
                  Part of a network of platforms serving the Tigrinya-speaking community worldwide.
                </p>
              </div>
            </div>
            
            <div class="border-t border-stone-800 mt-8 pt-8">
              <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-stone-500">
                  <p>&copy; 2026 Ternafit.org</p>
                  <span class="hidden sm:inline">•</span>
                  <p>All rights reserved</p>
                </div>
                <div class="flex items-center gap-2 text-sm text-stone-500">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"></path>
                  </svg>
                  <span>Built for the global Tigrinya community</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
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

      <!-- Footer -->
      <footer class="bg-stone-900 text-stone-300 py-12">
        <div class="max-w-7xl mx-auto px-4">
          <div class="grid md:grid-cols-4 gap-8">
            <div class="md:col-span-2">
              <div class="flex items-center space-x-2 mb-4">
                <img src="/static/logo.svg" alt="TigriConnect Logo" class="w-10 h-10">
                <div>
                  <div class="text-xl font-bold text-white">TigriConnect</div>
                  <div class="text-sm text-stone-400">ትግሪኮነክት</div>
                </div>
              </div>
              <p class="text-stone-400 mb-4">
                Learn Tigrinya, explore culture, and connect with the global diaspora community. Free and accessible to all.
              </p>
              <div class="flex items-center gap-2 text-xs text-stone-400 mb-4">
                <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                </svg>
                <span>A Ternafit.org Initiative</span>
              </div>
              <a href="mailto:connect@ternafit.org" class="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-white transition-colors">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                </svg>
                connect@ternafit.org
              </a>
            </div>
            
            <div>
              <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Platform</h3>
              <ul class="space-y-3">
                <li><a href="#/lessons" class="text-sm text-stone-400 hover:text-white transition">Learn Tigrinya</a></li>
                <li><a href="#/stories" class="text-sm text-stone-400 hover:text-white transition">Stories & Culture</a></li>
                <li><a href="#/community" class="text-sm text-stone-400 hover:text-white transition">Community</a></li>
                <li><a href="#/news" class="text-sm text-stone-400 hover:text-white transition">News</a></li>
              </ul>
            </div>
            
            <div>
              <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Ternafit Ecosystem</h3>
              <ul class="space-y-3">
                <li><a href="https://ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                  Ternafit.org
                  <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                  </svg>
                </a></li>
                <li><a href="https://tutor.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                  Tutor Platform
                  <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                  </svg>
                </a></li>
                <li><a href="https://tigray.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                  Tigray Information
                  <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                  </svg>
                </a></li>
              </ul>
              <p class="mt-4 text-xs text-stone-500 leading-relaxed">
                Part of a network of platforms serving the Tigrinya-speaking community worldwide.
              </p>
            </div>
          </div>
          
          <div class="border-t border-stone-800 mt-8 pt-8">
            <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-stone-500">
                <p>&copy; 2026 Ternafit.org</p>
                <span class="hidden sm:inline">•</span>
                <p>All rights reserved</p>
              </div>
              <div class="flex items-center gap-2 text-sm text-stone-500">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"></path>
                </svg>
                <span>Built for the global Tigrinya community</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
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
      this.loadCommunity();
      this.setupCommunityFilters();
    } else if (hash === "/news") {
      this.loadNews();
    } else if (hash.startsWith("/news/")) {
      const id = hash.split("/")[2];
      this.loadNewsDetail(id);
    } else if (hash === "/stories") {
      this.loadStories();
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
        <div class="bg-white rounded-xl shadow-lg hover:shadow-xl transition overflow-hidden">
          <div class="p-6">
            <div class="flex items-center justify-between mb-4">
              <span class="inline-block bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full font-semibold uppercase">
                ${item.category || "general"}
              </span>
              <span class="text-gray-500 text-sm">
                ${new Date(item.published_at).toLocaleDateString()}
              </span>
            </div>
            <h3 class="text-2xl font-bold text-gray-800 mb-2">${item.title}</h3>
            ${
              item.title_ti
                ? `<p class="tigrinya-text text-lg text-gray-600 mb-3">${item.title_ti}</p>`
                : ""
            }
            <p class="text-gray-600 mb-4">${item.content.substring(
              0,
              150
            )}...</p>
            <div class="flex items-center justify-between">
              <span class="text-gray-600 text-sm">
                <i class="fas fa-user mr-1"></i> ${item.author_name}
              </span>
              <a href="#/news/${
                item.id
              }" class="text-blue-600 font-semibold hover:text-blue-700">
                Read More <i class="fas fa-arrow-right ml-1"></i>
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
        <div class="bg-white rounded-xl shadow-lg p-8">
          <div class="mb-6">
            <a href="#/news" class="text-blue-600 hover:text-blue-700">
              <i class="fas fa-arrow-left mr-2"></i> Back to News
            </a>
          </div>

          <div class="mb-8">
            <span class="inline-block bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full font-semibold uppercase mb-4">
              ${news.category || "general"}
            </span>
            <h1 class="text-4xl font-bold text-gray-800 mb-2">${news.title}</h1>
            ${
              news.title_ti
                ? `<h2 class="tigrinya-text text-2xl text-gray-600 mb-4">${news.title_ti}</h2>`
                : ""
            }
            <div class="flex items-center text-gray-600 mb-6">
              <i class="fas fa-user mr-2"></i>
              <span class="mr-4">${news.author_name}</span>
              <i class="fas fa-calendar mr-2"></i>
              <span>${new Date(news.published_at).toLocaleDateString()}</span>
            </div>
          </div>

          <div class="prose max-w-none mb-8">
            <p class="text-gray-700 text-lg leading-relaxed whitespace-pre-wrap">${
              news.content
            }</p>
            ${
              news.content_ti
                ? `
              <div class="mt-6 p-6 bg-gray-50 rounded-lg">
                <h3 class="tigrinya-text text-xl font-bold mb-4">ትግርኛ</h3>
                <p class="tigrinya-text text-gray-700 text-lg leading-relaxed whitespace-pre-wrap">${news.content_ti}</p>
              </div>
            `
                : ""
            }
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
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 mb-4"></textarea>
                <button type="submit" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
                  <i class="fas fa-paper-plane mr-2"></i> Post Comment
                </button>
              </form>
            `
                : `
              <div class="bg-gray-100 p-4 rounded-lg mb-8">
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
      if (stories.length === 0) {
        container.innerHTML = `
          <div class="col-span-full text-center py-8">
            <i class="fas fa-book-open text-6xl text-gray-300 mb-4"></i>
            <p class="text-gray-600">No stories found</p>
          </div>
        `;
        return;
      }

      container.innerHTML = stories
        .map(
          (story) => `
        <div class="bg-white rounded-xl shadow-lg hover:shadow-xl transition overflow-hidden">
          <div class="p-6">
            <div class="flex items-center justify-between mb-4">
              <span class="inline-block bg-green-100 text-green-800 text-xs px-3 py-1 rounded-full font-semibold">
                ${story.story_type.replace("_", " ")}
              </span>
              ${
                story.audio_url
                  ? '<i class="fas fa-volume-up text-green-600"></i>'
                  : ""
              }
            </div>
            <h3 class="text-xl font-bold text-gray-800 mb-2">${story.title}</h3>
            ${
              story.title_ti
                ? `<p class="tigrinya-text text-gray-600 mb-3">${story.title_ti}</p>`
                : ""
            }
            <p class="text-gray-600 mb-4">${story.content.substring(
              0,
              120
            )}...</p>
            <div class="flex items-center justify-between">
              <span class="text-gray-600 text-sm">
                <i class="fas fa-user mr-1"></i> ${story.author_name}
              </span>
              <a href="#/story/${
                story.id
              }" class="text-green-600 font-semibold hover:text-green-700">
                Read More <i class="fas fa-arrow-right ml-1"></i>
              </a>
            </div>
          </div>
        </div>
      `
        )
        .join("");
    } catch (error) {
      console.error("Failed to load stories:", error);
      document.getElementById("stories-container").innerHTML = `
        <div class="col-span-full text-center py-8 text-red-600">
          <i class="fas fa-exclamation-circle text-4xl mb-2"></i>
          <p>Failed to load stories</p>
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

  async loadStoryDetail(id) {
    try {
      const response = await axios.get(`${this.apiBase}/stories/${id}`);
      const story = response.data.story;
      const comments = response.data.comments;

      const container = document.getElementById("story-detail-container");
      container.innerHTML = `
        <div class="bg-white rounded-xl shadow-lg p-8">
          <div class="mb-6">
            <a href="#/stories" class="text-green-600 hover:text-green-700">
              <i class="fas fa-arrow-left mr-2"></i> Back to Stories
            </a>
          </div>

          <div class="mb-8">
            <span class="inline-block bg-green-100 text-green-800 text-xs px-3 py-1 rounded-full font-semibold uppercase mb-4">
              ${story.story_type.replace("_", " ")}
            </span>
            <h1 class="text-4xl font-bold text-gray-800 mb-2">${
              story.title
            }</h1>
            ${
              story.title_ti
                ? `<h2 class="tigrinya-text text-2xl text-gray-600 mb-4">${story.title_ti}</h2>`
                : ""
            }
            <div class="flex items-center text-gray-600 mb-6">
              <i class="fas fa-user mr-2"></i>
              <span class="mr-4">${story.author_name}</span>
              <i class="fas fa-calendar mr-2"></i>
              <span>${new Date(story.published_at).toLocaleDateString()}</span>
            </div>
          </div>

          <div class="prose max-w-none mb-8">
            <p class="text-gray-700 text-lg leading-relaxed whitespace-pre-wrap">${
              story.content
            }</p>
            ${
              story.content_ti
                ? `
              <div class="mt-6 p-6 bg-gray-50 rounded-lg">
                <h3 class="tigrinya-text text-xl font-bold mb-4">ትግርኛ</h3>
                <p class="tigrinya-text text-gray-700 text-lg leading-relaxed whitespace-pre-wrap">${story.content_ti}</p>
              </div>
            `
                : ""
            }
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
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 mb-4"></textarea>
                <button type="submit" class="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition">
                  <i class="fas fa-paper-plane mr-2"></i> Post Comment
                </button>
              </form>
            `
                : `
              <div class="bg-gray-100 p-4 rounded-lg mb-8">
                <p class="text-gray-600">
                  <a href="#/login" class="text-green-600 font-semibold">Login</a> to add comments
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

      <!-- Footer -->
      <footer class="bg-stone-900 text-stone-300 py-12">
        <div class="max-w-7xl mx-auto px-4">
          <div class="grid md:grid-cols-4 gap-8">
            <div class="md:col-span-2">
              <div class="flex items-center space-x-2 mb-4">
                <img src="/static/logo.svg" alt="TigriConnect Logo" class="w-10 h-10">
                <div>
                  <div class="text-xl font-bold text-white">TigriConnect</div>
                  <div class="text-sm text-stone-400">ትግሪኮነክት</div>
                </div>
              </div>
              <p class="text-stone-400 mb-4">
                Learn Tigrinya, explore culture, and connect with the global diaspora community. Free and accessible to all.
              </p>
              <div class="flex items-center gap-2 text-xs text-stone-400 mb-4">
                <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                </svg>
                <span>A Ternafit.org Initiative</span>
              </div>
              <a href="mailto:connect@ternafit.org" class="inline-flex items-center gap-2 text-sm text-stone-400 hover:text-white transition-colors">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                </svg>
                connect@ternafit.org
              </a>
            </div>
            
            <div>
              <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Platform</h3>
              <ul class="space-y-3">
                <li><a href="#/lessons" class="text-sm text-stone-400 hover:text-white transition">Learn Tigrinya</a></li>
                <li><a href="#/stories" class="text-sm text-stone-400 hover:text-white transition">Stories & Culture</a></li>
                <li><a href="#/community" class="text-sm text-stone-400 hover:text-white transition">Community</a></li>
                <li><a href="#/news" class="text-sm text-stone-400 hover:text-white transition">News</a></li>
              </ul>
            </div>
            
            <div>
              <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">Ternafit Ecosystem</h3>
              <ul class="space-y-3">
                <li><a href="https://ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                  Ternafit.org
                  <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                  </svg>
                </a></li>
                <li><a href="https://tutor.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                  Tutor Platform
                  <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                  </svg>
                </a></li>
                <li><a href="https://tigray.ternafit.org" target="_blank" rel="noopener noreferrer" class="text-sm text-stone-400 hover:text-white transition inline-flex items-center gap-1">
                  Tigray Information
                  <svg class="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                  </svg>
                </a></li>
              </ul>
              <p class="mt-4 text-xs text-stone-500 leading-relaxed">
                Part of a network of platforms serving the Tigrinya-speaking community worldwide.
              </p>
            </div>
          </div>
          
          <div class="border-t border-stone-800 mt-8 pt-8">
            <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-sm text-stone-500">
                <p>&copy; 2026 Ternafit.org</p>
                <span class="hidden sm:inline">•</span>
                <p>All rights reserved</p>
              </div>
              <div class="flex items-center gap-2 text-sm text-stone-500">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"></path>
                </svg>
                <span>Built for the global Tigrinya community</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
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
