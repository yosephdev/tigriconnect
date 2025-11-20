// TigriConnect Frontend Application
// Simple SPA using vanilla JavaScript

class TigriConnect {
  constructor() {
    this.apiBase = "/api";
    this.currentUser = null;
    this.currentView = "home";
    this.token = localStorage.getItem("tigri_token");

    this.init();
  }

  async init() {
    // Check if user is logged in
    if (this.token) {
      await this.loadCurrentUser();
    }

    // Set up router
    this.setupRouter();

    // Initial render
    this.render();
  }

  setupRouter() {
    window.addEventListener("hashchange", () => this.render());
    window.addEventListener("popstate", () => this.render());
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

    return `
      <nav class="bg-gradient-to-r from-blue-700 to-blue-900 text-white shadow-lg">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center h-16">
            <div class="flex items-center">
              <a href="#/" class="flex items-center space-x-2">
                <i class="fas fa-flag text-2xl"></i>
                <span class="text-xl font-bold tigrinya-text">TigriConnect • ትግሪኮነክት</span>
              </a>
            </div>

            <div class="hidden md:flex items-center space-x-6">
              <a href="#/" class="hover:text-blue-200 transition"><i class="fas fa-home mr-1"></i> Home</a>
              <a href="#/lessons" class="hover:text-blue-200 transition"><i class="fas fa-book mr-1"></i> Learn</a>
              <a href="#/community" class="hover:text-blue-200 transition"><i class="fas fa-users mr-1"></i> Community</a>
              <a href="#/news" class="hover:text-blue-200 transition"><i class="fas fa-newspaper mr-1"></i> News</a>
              <a href="#/stories" class="hover:text-blue-200 transition"><i class="fas fa-book-open mr-1"></i> Stories</a>
              <a href="#/development" class="hover:text-blue-200 transition"><i class="fas fa-graduation-cap mr-1"></i> Development</a>

              ${
                isLoggedIn
                  ? `
                ${
                  isAdmin
                    ? `<a href="#/admin" class="hover:text-blue-200 transition"><i class="fas fa-cog mr-1"></i> Admin</a>`
                    : ""
                }
                <a href="#/profile" class="hover:text-blue-200 transition"><i class="fas fa-user mr-1"></i> Profile</a>
                <button onclick="app.logout()" class="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded transition">
                  <i class="fas fa-sign-out-alt mr-1"></i> Logout
                </button>
              `
                  : `
                <a href="#/login" class="hover:text-blue-200 transition"><i class="fas fa-sign-in-alt mr-1"></i> Login</a>
                <a href="#/register" class="bg-amber-600 hover:bg-amber-700 px-4 py-2 rounded transition">
                  <i class="fas fa-user-plus mr-1"></i> Register
                </a>
              `
              }
            </div>

            <div class="md:hidden">
              <button id="mobile-menu-btn" class="text-white hover:text-yellow-200">
                <i class="fas fa-bars text-2xl"></i>
              </button>
            </div>
          </div>
        </div>

        <div id="mobile-menu" class="hidden md:hidden bg-blue-800 px-4 py-4 space-y-2">
          <a href="#/" class="block hover:text-blue-200 transition py-2"><i class="fas fa-home mr-2"></i> Home</a>
          <a href="#/lessons" class="block hover:text-blue-200 transition py-2"><i class="fas fa-book mr-2"></i> Learn</a>
          <a href="#/community" class="block hover:text-blue-200 transition py-2"><i class="fas fa-users mr-2"></i> Community</a>
          <a href="#/news" class="block hover:text-blue-200 transition py-2"><i class="fas fa-newspaper mr-2"></i> News</a>
          <a href="#/stories" class="block hover:text-blue-200 transition py-2"><i class="fas fa-book-open mr-2"></i> Stories</a>
          <a href="#/development" class="block hover:text-blue-200 transition py-2"><i class="fas fa-graduation-cap mr-2"></i> Development</a>
          ${
            isLoggedIn
              ? `
            ${
              isAdmin
                ? `<a href="#/admin" class="block hover:text-blue-200 transition py-2"><i class="fas fa-cog mr-2"></i> Admin</a>`
                : ""
            }
            <a href="#/profile" class="block hover:text-blue-200 transition py-2"><i class="fas fa-user mr-2"></i> Profile</a>
            <button onclick="app.logout()" class="block w-full text-left hover:text-blue-200 transition py-2">
              <i class="fas fa-sign-out-alt mr-2"></i> Logout
            </button>
          `
              : `
            <a href="#/login" class="block hover:text-blue-200 transition py-2"><i class="fas fa-sign-in-alt mr-2"></i> Login</a>
            <a href="#/register" class="block hover:text-blue-200 transition py-2"><i class="fas fa-user-plus mr-2"></i> Register</a>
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
        <section class="bg-gradient-to-br from-blue-600 via-blue-800 to-indigo-900 text-white py-20">
          <div class="max-w-7xl mx-auto px-4 text-center">
            <h1 class="text-5xl md:text-6xl font-bold mb-6 tigrinya-text">
              ሰላም! Welcome to TigriConnect
            </h1>
            <p class="text-xl md:text-2xl mb-8 tigrinya-text">
              ንቋንቋ ትግርኛን ባህልን ንምሕላው • Preserving Tigrinya Language & Culture
            </p>
            <p class="text-lg mb-8 max-w-3xl mx-auto">
              Join the global Tigrinya-speaking community. Learn the beautiful Ge'ez script,
              connect with diaspora members, and share cultural stories.
            </p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="#/lessons" class="bg-white text-red-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition">
                <i class="fas fa-book mr-2"></i> Start Learning
              </a>
              <a href="#/register" class="bg-yellow-600 text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-yellow-700 transition">
                <i class="fas fa-user-plus mr-2"></i> Join Community
              </a>
            </div>
          </div>
        </section>

        <!-- Features Section -->
        <section class="py-16 bg-white">
          <div class="max-w-7xl mx-auto px-4">
            <h2 class="text-4xl font-bold text-center mb-12 text-gray-800">
              <span class="tigrinya-text">ስራሕናዝለ</span> • Our Features
            </h2>

            <div class="grid md:grid-cols-3 gap-8">
              <div class="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-xl shadow-lg hover:shadow-xl transition">
                <div class="text-4xl mb-4 text-blue-600">
                  <i class="fas fa-language"></i>
                </div>
                <h3 class="text-2xl font-bold mb-4 text-gray-800">Language Learning</h3>
                <p class="text-gray-600 mb-4">
                  Master Ge'ez script with interactive lessons, audio pronunciation,
                  and quizzes. Perfect for beginners and advanced learners.
                </p>
                <a href="#/lessons" class="text-blue-600 font-semibold hover:text-blue-700">
                  Explore Lessons <i class="fas fa-arrow-right ml-1"></i>
                </a>
              </div>

              <div class="bg-gradient-to-br from-amber-50 to-amber-100 p-8 rounded-xl shadow-lg hover:shadow-xl transition">
                <div class="text-4xl mb-4 text-amber-600">
                  <i class="fas fa-users"></i>
                </div>
                <h3 class="text-2xl font-bold mb-4 text-gray-800">Diaspora Hub</h3>
                <p class="text-gray-600 mb-4">
                  Connect with Tigrinya speakers worldwide. Share experiences,
                  find community members, and stay updated with news.
                </p>
                <a href="#/community" class="text-amber-600 font-semibold hover:text-amber-700">
                  Join Community <i class="fas fa-arrow-right ml-1"></i>
                </a>
              </div>

              <div class="bg-gradient-to-br from-indigo-50 to-indigo-100 p-8 rounded-xl shadow-lg hover:shadow-xl transition">
                <div class="text-4xl mb-4 text-indigo-600">
                  <i class="fas fa-book-open"></i>
                </div>
                <h3 class="text-2xl font-bold mb-4 text-gray-800">Cultural Stories</h3>
                <p class="text-gray-600 mb-4">
                  Discover rich Tigrinya culture through articles, audio stories,
                  and community contributions. Preserve our heritage.
                </p>
                <a href="#/stories" class="text-indigo-600 font-semibold hover:text-indigo-700">
                  Read Stories <i class="fas fa-arrow-right ml-1"></i>
                </a>
              </div>
            </div>
          </div>
        </section>

        <!-- Stats Section -->
        <section class="py-16 bg-gray-50">
          <div class="max-w-7xl mx-auto px-4">
            <div class="grid md:grid-cols-4 gap-8 text-center">
              <div>
                <div class="text-4xl font-bold text-blue-600 mb-2">15+</div>
                <div class="text-gray-600">Interactive Lessons</div>
              </div>
              <div>
                <div class="text-4xl font-bold text-amber-600 mb-2" id="user-count">Loading...</div>
                <div class="text-gray-600">Community Members</div>
              </div>
              <div>
                <div class="text-4xl font-bold text-indigo-600 mb-2" id="story-count">Loading...</div>
                <div class="text-gray-600">Cultural Stories</div>
              </div>
              <div>
                <div class="text-4xl font-bold text-blue-600 mb-2">Global</div>
                <div class="text-gray-600">Diaspora Network</div>
              </div>
            </div>
          </div>
        </section>

        <!-- CTA Section -->
        <section class="py-16 bg-gradient-to-r from-blue-700 to-indigo-800 text-white">
          <div class="max-w-4xl mx-auto px-4 text-center">
            <h2 class="text-3xl md:text-4xl font-bold mb-6 tigrinya-text">
              እንቋዕ ብደሓን መፃእኩም • Join Us Today
            </h2>
            <p class="text-xl mb-8">
              Become part of the global movement preserving and promoting Tigrinya language and culture
            </p>
            <a href="#/register" class="bg-white text-blue-700 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition inline-block">
              <i class="fas fa-user-plus mr-2"></i> Create Free Account
            </a>
          </div>
        </section>
      </div>
    `;
  }

  renderLogin() {
    return `
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-md mx-auto bg-white rounded-xl shadow-lg p-8">
          <h2 class="text-3xl font-bold text-center mb-8 text-gray-800">
            <i class="fas fa-sign-in-alt text-red-600 mr-2"></i> Login
          </h2>

          <form id="login-form" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input type="email" name="email" required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="your@email.com">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input type="password" name="password" required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="••••••••">
            </div>

            <div id="login-error" class="hidden bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded"></div>

            <button type="submit" class="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition">
              <i class="fas fa-sign-in-alt mr-2"></i> Login
            </button>
          </form>

          <div class="mt-6 text-center">
            <p class="text-gray-600">
              Don't have an account?
              <a href="#/register" class="text-red-600 font-semibold hover:text-red-700">Register here</a>
            </p>
          </div>

          <div class="mt-6 p-4 bg-blue-50 rounded-lg">
            <p class="text-sm text-blue-800">
              <strong>Demo Credentials:</strong><br>
              Email: admin@tigriconnect.com<br>
              Password: admin123
            </p>
          </div>
        </div>
      </div>
    `;
  }

  renderRegister() {
    return `
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-md mx-auto bg-white rounded-xl shadow-lg p-8">
          <h2 class="text-3xl font-bold text-center mb-8 text-gray-800">
            <i class="fas fa-user-plus text-red-600 mr-2"></i> Register
          </h2>

          <form id="register-form" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <input type="text" name="full_name" required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Your Full Name">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input type="email" name="email" required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="your@email.com">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input type="password" name="password" required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="••••••••">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <input type="text" name="location"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="City, Country">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Bio (Optional)</label>
              <textarea name="bio" rows="3"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Tell us about yourself..."></textarea>
            </div>

            <div class="flex items-center">
              <input type="checkbox" name="is_diaspora" id="is_diaspora" class="mr-2">
              <label for="is_diaspora" class="text-sm text-gray-700">I am part of the diaspora</label>
            </div>

            <div id="register-error" class="hidden bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded"></div>

            <button type="submit" class="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition">
              <i class="fas fa-user-plus mr-2"></i> Create Account
            </button>
          </form>

          <div class="mt-6 text-center">
            <p class="text-gray-600">
              Already have an account?
              <a href="#/login" class="text-red-600 font-semibold hover:text-red-700">Login here</a>
            </p>
          </div>
        </div>
      </div>
    `;
  }

  renderLessons() {
    return `
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-7xl mx-auto">
          <div class="text-center mb-12">
            <h1 class="text-4xl font-bold text-gray-800 mb-4">
              <i class="fas fa-book text-red-600 mr-2"></i>
              <span class="tigrinya-text">ትምህርቲ ቋንቋ</span> • Language Lessons
            </h1>
            <p class="text-xl text-gray-600">
              Master Tigrinya with interactive lessons, from Ge'ez script to conversational fluency
            </p>
          </div>

          <!-- Filters -->
          <div class="bg-white rounded-lg shadow p-6 mb-8">
            <div class="flex flex-wrap gap-4">
              <select id="level-filter" class="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500">
                <option value="">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>

              <select id="type-filter" class="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500">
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
              <i class="fas fa-spinner fa-spin text-4xl text-red-600"></i>
              <p class="mt-4 text-gray-600">Loading lessons...</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderLessonDetail(id) {
    return `
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-4xl mx-auto">
          <div id="lesson-detail-container">
            <div class="text-center py-8">
              <i class="fas fa-spinner fa-spin text-4xl text-red-600"></i>
              <p class="mt-4 text-gray-600">Loading lesson...</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderCommunity() {
    return `
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-7xl mx-auto">
          <div class="text-center mb-12">
            <h1 class="text-4xl font-bold text-gray-800 mb-4">
              <i class="fas fa-users text-yellow-600 mr-2"></i>
              <span class="tigrinya-text">ሕብረተሰብ</span> • Community Directory
            </h1>
            <p class="text-xl text-gray-600">
              Connect with Tigrinya speakers around the world
            </p>
          </div>

          <!-- Filters -->
          <div class="bg-white rounded-lg shadow p-6 mb-8">
            <div class="flex flex-wrap gap-4">
              <button id="filter-all" class="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition">
                All Members
              </button>
              <button id="filter-diaspora" class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
                Diaspora Only
              </button>
              <button id="filter-local" class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
                Local Members
              </button>
            </div>
          </div>

          <!-- Community Members Grid -->
          <div id="community-container" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div class="text-center py-8">
              <i class="fas fa-spinner fa-spin text-4xl text-yellow-600"></i>
              <p class="mt-4 text-gray-600">Loading community members...</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderNews() {
    return `
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-7xl mx-auto">
          <div class="text-center mb-12">
            <h1 class="text-4xl font-bold text-gray-800 mb-4">
              <i class="fas fa-newspaper text-blue-600 mr-2"></i>
              <span class="tigrinya-text">ዜና</span> • Community News
            </h1>
            <p class="text-xl text-gray-600">
              Stay updated with the latest from the Tigrinya community
            </p>
          </div>

          <!-- News Grid -->
          <div id="news-container" class="space-y-6">
            <div class="text-center py-8">
              <i class="fas fa-spinner fa-spin text-4xl text-blue-600"></i>
              <p class="mt-4 text-gray-600">Loading news...</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderNewsDetail(id) {
    return `
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-4xl mx-auto">
          <div id="news-detail-container">
            <div class="text-center py-8">
              <i class="fas fa-spinner fa-spin text-4xl text-blue-600"></i>
              <p class="mt-4 text-gray-600">Loading news...</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderStories() {
    return `
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-7xl mx-auto">
          <div class="text-center mb-12">
            <h1 class="text-4xl font-bold text-gray-800 mb-4">
              <i class="fas fa-book-open text-green-600 mr-2"></i>
              <span class="tigrinya-text">ዛንታታት</span> • Cultural Stories
            </h1>
            <p class="text-xl text-gray-600">
              Discover and share the rich heritage of Tigrinya culture
            </p>
          </div>

          ${
            this.currentUser
              ? `
          <div class="bg-white rounded-lg shadow p-6 mb-8">
            <button id="create-story-btn" class="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition">
              <i class="fas fa-plus mr-2"></i> Share Your Story
            </button>
          </div>
          `
              : ""
          }

          <!-- Filters -->
          <div class="bg-white rounded-lg shadow p-6 mb-8">
            <div class="flex flex-wrap gap-4">
              <button data-type="" class="story-filter px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                All Stories
              </button>
              <button data-type="article" class="story-filter px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
                Articles
              </button>
              <button data-type="audio_story" class="story-filter px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
                Audio Stories
              </button>
              <button data-type="community_story" class="story-filter px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
                Community Stories
              </button>
            </div>
          </div>

          <!-- Stories Grid -->
          <div id="stories-container" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div class="text-center py-8">
              <i class="fas fa-spinner fa-spin text-4xl text-green-600"></i>
              <p class="mt-4 text-gray-600">Loading stories...</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderStoryDetail(id) {
    return `
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-4xl mx-auto">
          <div id="story-detail-container">
            <div class="text-center py-8">
              <i class="fas fa-spinner fa-spin text-4xl text-green-600"></i>
              <p class="mt-4 text-gray-600">Loading story...</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderProfile() {
    if (!this.currentUser) {
      window.location.hash = "#/login";
      return "";
    }

    return `
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-4xl mx-auto">
          <div class="bg-white rounded-xl shadow-lg p-8">
            <h2 class="text-3xl font-bold text-gray-800 mb-8">
              <i class="fas fa-user text-blue-600 mr-2"></i> My Profile
            </h2>

            <div class="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
              <div class="flex items-center space-x-4">
                <div class="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-3xl">
                  <i class="fas fa-user"></i>
                </div>
                <div>
                  <h3 class="text-2xl font-bold text-gray-800">${
                    this.currentUser.full_name
                  }</h3>
                  <p class="text-gray-600">${this.currentUser.email}</p>
                  ${
                    this.currentUser.location
                      ? `<p class="text-gray-600"><i class="fas fa-map-marker-alt mr-1"></i> ${this.currentUser.location}</p>`
                      : ""
                  }
                  ${
                    this.currentUser.is_diaspora
                      ? '<span class="inline-block bg-amber-500 text-white text-xs px-2 py-1 rounded mt-2">Diaspora Member</span>'
                      : ""
                  }
                  ${
                    this.currentUser.is_admin
                      ? '<span class="inline-block bg-blue-600 text-white text-xs px-2 py-1 rounded mt-2 ml-2">Admin</span>'
                      : ""
                  }
                </div>
              </div>
              ${
                this.currentUser.bio
                  ? `<p class="mt-4 text-gray-700">${this.currentUser.bio}</p>`
                  : ""
              }
            </div>

            <form id="profile-form" class="space-y-6">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input type="text" name="full_name" value="${
                  this.currentUser.full_name
                }" required
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500">
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <input type="text" name="location" value="${
                  this.currentUser.location || ""
                }"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500">
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                <textarea name="bio" rows="4"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500">${
                    this.currentUser.bio || ""
                  }</textarea>
              </div>

              <div class="flex items-center">
                <input type="checkbox" name="is_diaspora" id="is_diaspora_edit" ${
                  this.currentUser.is_diaspora ? "checked" : ""
                } class="mr-2">
                <label for="is_diaspora_edit" class="text-sm text-gray-700">I am part of the diaspora</label>
              </div>

              <div id="profile-message" class="hidden"></div>

              <button type="submit" class="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition">
                <i class="fas fa-save mr-2"></i> Update Profile
              </button>
            </form>
          </div>

          <!-- User Stats -->
          <div class="mt-8 bg-white rounded-xl shadow-lg p-8">
            <h3 class="text-2xl font-bold text-gray-800 mb-6">
              <i class="fas fa-chart-bar text-yellow-600 mr-2"></i> My Progress
            </h3>
            <div id="user-stats" class="grid md:grid-cols-3 gap-6">
              <div class="text-center">
                <i class="fas fa-spinner fa-spin text-2xl text-gray-400"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderAdmin() {
    if (!this.currentUser || this.currentUser.is_admin !== 1) {
      return `
        <div class="min-h-screen bg-gray-50 py-12 px-4">
          <div class="max-w-4xl mx-auto text-center">
            <i class="fas fa-lock text-6xl text-red-600 mb-4"></i>
            <h2 class="text-3xl font-bold text-gray-800 mb-4">Access Denied</h2>
            <p class="text-xl text-gray-600 mb-8">You need admin privileges to access this page.</p>
            <a href="#/" class="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition">
              <i class="fas fa-home mr-2"></i> Go Home
            </a>
          </div>
        </div>
      `;
    }

    return `
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-7xl mx-auto">
          <h1 class="text-4xl font-bold text-gray-800 mb-8">
            <i class="fas fa-cog text-red-600 mr-2"></i> Admin Dashboard
          </h1>

          <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div class="bg-white rounded-lg shadow p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-gray-600 text-sm">Total Users</p>
                  <p id="admin-users-count" class="text-3xl font-bold text-gray-800">...</p>
                </div>
                <i class="fas fa-users text-4xl text-blue-600"></i>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-gray-600 text-sm">Lessons</p>
                  <p id="admin-lessons-count" class="text-3xl font-bold text-gray-800">...</p>
                </div>
                <i class="fas fa-book text-4xl text-red-600"></i>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-gray-600 text-sm">News Articles</p>
                  <p id="admin-news-count" class="text-3xl font-bold text-gray-800">...</p>
                </div>
                <i class="fas fa-newspaper text-4xl text-yellow-600"></i>
              </div>
            </div>

            <div class="bg-white rounded-lg shadow p-6">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-gray-600 text-sm">Stories</p>
                  <p id="admin-stories-count" class="text-3xl font-bold text-gray-800">...</p>
                </div>
                <i class="fas fa-book-open text-4xl text-green-600"></i>
              </div>
            </div>
          </div>

          <div class="grid md:grid-cols-3 gap-6">
            <button onclick="app.showAdminSection('lessons')"
              class="bg-red-600 text-white p-6 rounded-lg hover:bg-red-700 transition text-left">
              <i class="fas fa-book text-3xl mb-4"></i>
              <h3 class="text-xl font-bold">Manage Lessons</h3>
              <p class="text-red-100 text-sm mt-2">Create, edit, and organize language lessons</p>
            </button>

            <button onclick="app.showAdminSection('news')"
              class="bg-yellow-600 text-white p-6 rounded-lg hover:bg-yellow-700 transition text-left">
              <i class="fas fa-newspaper text-3xl mb-4"></i>
              <h3 class="text-xl font-bold">Manage News</h3>
              <p class="text-yellow-100 text-sm mt-2">Post and manage community news</p>
            </button>

            <button onclick="app.showAdminSection('stories')"
              class="bg-green-600 text-white p-6 rounded-lg hover:bg-green-700 transition text-left">
              <i class="fas fa-book-open text-3xl mb-4"></i>
              <h3 class="text-xl font-bold">Manage Stories</h3>
              <p class="text-green-100 text-sm mt-2">Moderate and publish cultural stories</p>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  renderDevelopment() {
    return `
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-7xl mx-auto">
          <!-- Hero Section -->
          <div class="text-center mb-12">
            <h1 class="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              <i class="fas fa-graduation-cap text-purple-600 mr-2"></i>
              <span class="tigrinya-text">ማእከል ዕብየት</span> • Development Center
            </h1>
            <p class="text-xl text-gray-600 mb-6">
              Empowering the Tigrinya community through professional development and e-learning
            </p>
            <div class="flex flex-wrap justify-center gap-4">
              <span class="bg-purple-100 text-purple-800 px-4 py-2 rounded-full text-sm font-semibold">
                <i class="fas fa-users mr-1"></i> 500+ Learners
              </span>
              <span class="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold">
                <i class="fas fa-book mr-1"></i> 50+ Resources
              </span>
              <span class="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold">
                <i class="fas fa-certificate mr-1"></i> Free Certificates
              </span>
            </div>
          </div>

          <!-- Main Categories -->
          <div class="grid md:grid-cols-3 gap-8 mb-12">
            <!-- Tech Skills -->
            <div class="bg-white rounded-xl shadow-lg hover:shadow-2xl transition overflow-hidden">
              <div class="bg-gradient-to-r from-purple-500 to-purple-700 p-6 text-white">
                <div class="text-5xl mb-3">
                  <i class="fas fa-laptop-code"></i>
                </div>
                <h3 class="text-2xl font-bold mb-2">Tech Skills</h3>
                <p class="text-purple-100">12 Courses • 150+ Hours</p>
              </div>
              <div class="p-6">
                <p class="text-gray-600 mb-6">
                  Master in-demand technical skills to thrive in the digital economy. From coding to cloud computing.
                </p>
                <div class="space-y-3 mb-6">
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-purple-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-gray-800">Web Development</h4>
                      <p class="text-sm text-gray-600">HTML, CSS, JavaScript, React</p>
                    </div>
                  </div>
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-purple-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-gray-800">Python Programming</h4>
                      <p class="text-sm text-gray-600">Data Analysis, AI/ML Basics</p>
                    </div>
                  </div>
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-purple-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-gray-800">Cloud & DevOps</h4>
                      <p class="text-sm text-gray-600">AWS, Docker, Git</p>
                    </div>
                  </div>
                </div>
                <button onclick="app.showDevelopmentDetails('tech')" class="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition">
                  <i class="fas fa-arrow-right mr-2"></i> Explore Courses
                </button>
              </div>
            </div>

            <!-- Business Training -->
            <div class="bg-white rounded-xl shadow-lg hover:shadow-2xl transition overflow-hidden">
              <div class="bg-gradient-to-r from-blue-500 to-blue-700 p-6 text-white">
                <div class="text-5xl mb-3">
                  <i class="fas fa-briefcase"></i>
                </div>
                <h3 class="text-2xl font-bold mb-2">Business Training</h3>
                <p class="text-blue-100">8 Courses • 100+ Hours</p>
              </div>
              <div class="p-6">
                <p class="text-gray-600 mb-6">
                  Build and grow successful businesses with entrepreneurship and management training.
                </p>
                <div class="space-y-3 mb-6">
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-blue-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-gray-800">Entrepreneurship 101</h4>
                      <p class="text-sm text-gray-600">Start & Scale Your Business</p>
                    </div>
                  </div>
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-blue-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-gray-800">Financial Literacy</h4>
                      <p class="text-sm text-gray-600">Budgeting, Investing, Credit</p>
                    </div>
                  </div>
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-blue-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-gray-800">Marketing & Sales</h4>
                      <p class="text-sm text-gray-600">Digital Marketing, Branding</p>
                    </div>
                  </div>
                </div>
                <button onclick="app.showDevelopmentDetails('business')" class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
                  <i class="fas fa-arrow-right mr-2"></i> Explore Courses
                </button>
              </div>
            </div>

            <!-- Global Opportunities -->
            <div class="bg-white rounded-xl shadow-lg hover:shadow-2xl transition overflow-hidden">
              <div class="bg-gradient-to-r from-green-500 to-green-700 p-6 text-white">
                <div class="text-5xl mb-3">
                  <i class="fas fa-globe-americas"></i>
                </div>
                <h3 class="text-2xl font-bold mb-2">Global Opportunities</h3>
                <p class="text-green-100">200+ Opportunities</p>
              </div>
              <div class="p-6">
                <p class="text-gray-600 mb-6">
                  Connect with international jobs, scholarships, and programs for diaspora community.
                </p>
                <div class="space-y-3 mb-6">
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-green-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-gray-800">Job Board</h4>
                      <p class="text-sm text-gray-600">Remote & On-site Positions</p>
                    </div>
                  </div>
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-green-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-gray-800">Scholarships</h4>
                      <p class="text-sm text-gray-600">University & Training Programs</p>
                    </div>
                  </div>
                  <div class="flex items-start">
                    <i class="fas fa-check-circle text-green-600 mt-1 mr-3"></i>
                    <div>
                      <h4 class="font-semibold text-gray-800">Mentorship</h4>
                      <p class="text-sm text-gray-600">Connect with Industry Experts</p>
                    </div>
                  </div>
                </div>
                <button onclick="app.showDevelopmentDetails('opportunities')" class="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition">
                  <i class="fas fa-arrow-right mr-2"></i> Browse Opportunities
                </button>
              </div>
            </div>
          </div>

          <!-- Featured Resources -->
          <div class="bg-white rounded-xl shadow-lg p-8 mb-12">
            <h2 class="text-3xl font-bold text-gray-800 mb-6">
              <i class="fas fa-star text-amber-500 mr-2"></i> Featured Resources
            </h2>
            <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <a href="#" class="group">
                <div class="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg hover:shadow-lg transition">
                  <i class="fas fa-code text-3xl text-purple-600 mb-3"></i>
                  <h4 class="font-semibold text-gray-800 mb-2 group-hover:text-purple-600">Free Coding Bootcamp</h4>
                  <p class="text-sm text-gray-600">6-week intensive program</p>
                </div>
              </a>
              <a href="#" class="group">
                <div class="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg hover:shadow-lg transition">
                  <i class="fas fa-chart-line text-3xl text-blue-600 mb-3"></i>
                  <h4 class="font-semibold text-gray-800 mb-2 group-hover:text-blue-600">Business Plan Templates</h4>
                  <p class="text-sm text-gray-600">Ready-to-use documents</p>
                </div>
              </a>
              <a href="#" class="group">
                <div class="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg hover:shadow-lg transition">
                  <i class="fas fa-file-alt text-3xl text-green-600 mb-3"></i>
                  <h4 class="font-semibold text-gray-800 mb-2 group-hover:text-green-600">Resume Builder</h4>
                  <p class="text-sm text-gray-600">Professional templates</p>
                </div>
              </a>
              <a href="#" class="group">
                <div class="bg-gradient-to-br from-amber-50 to-amber-100 p-6 rounded-lg hover:shadow-lg transition">
                  <i class="fas fa-video text-3xl text-amber-600 mb-3"></i>
                  <h4 class="font-semibold text-gray-800 mb-2 group-hover:text-amber-600">Webinar Series</h4>
                  <p class="text-sm text-gray-600">Live expert sessions</p>
                </div>
              </a>
            </div>
          </div>

          <!-- Success Stories -->
          <div class="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-lg p-8 mb-12 text-white">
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
                    <p class="text-sm text-indigo-100">Software Developer</p>
                  </div>
                </div>
                <p class="text-indigo-50">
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
                    <p class="text-sm text-indigo-100">Business Owner</p>
                  </div>
                </div>
                <p class="text-indigo-50">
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
                    <p class="text-sm text-indigo-100">Scholarship Winner</p>
                  </div>
                </div>
                <p class="text-indigo-50">
                  "Found a full scholarship to study in Canada through the opportunities board!"
                </p>
              </div>
            </div>
          </div>

          <!-- Newsletter Signup -->
          <div class="bg-white rounded-xl shadow-lg p-8 text-center">
            <h2 class="text-3xl font-bold text-gray-800 mb-4">
              <i class="fas fa-bell text-purple-600 mr-2"></i> Stay Updated
            </h2>
            <p class="text-xl text-gray-600 mb-6">
              Get notified about new courses, opportunities, and resources
            </p>
            <form id="dev-newsletter-form" class="max-w-md mx-auto flex gap-3">
              <input type="email" name="email" required placeholder="Enter your email"
                class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
              <button type="submit" class="bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700 transition whitespace-nowrap">
                <i class="fas fa-paper-plane mr-2"></i> Subscribe
              </button>
            </form>
            <p class="text-sm text-gray-500 mt-4">
              Join 500+ learners already receiving updates • Unsubscribe anytime
            </p>
          </div>
        </div>
      </div>
    `;
  }

  render404() {
    return `
      <div class="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div class="text-center">
          <i class="fas fa-exclamation-triangle text-6xl text-yellow-600 mb-4"></i>
          <h1 class="text-4xl font-bold text-gray-800 mb-4">Page Not Found</h1>
          <p class="text-xl text-gray-600 mb-8">The page you're looking for doesn't exist.</p>
          <a href="#/" class="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition">
            <i class="fas fa-home mr-2"></i> Go Home
          </a>
        </div>
      </div>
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
            <i class="fas fa-book text-6xl text-gray-300 mb-4"></i>
            <p class="text-gray-600">No lessons found</p>
          </div>
        `;
        return;
      }

      container.innerHTML = lessons
        .map(
          (lesson) => `
        <div class="bg-white rounded-xl shadow-lg hover:shadow-xl transition overflow-hidden">
          <div class="p-6">
            <div class="flex items-center justify-between mb-4">
              <span class="inline-block bg-red-100 text-red-800 text-xs px-3 py-1 rounded-full font-semibold uppercase">
                ${lesson.level}
              </span>
              <span class="text-gray-500 text-sm">
                <i class="fas ${this.getLessonIcon(lesson.lesson_type)}"></i>
              </span>
            </div>
            <h3 class="text-xl font-bold text-gray-800 mb-2">${
              lesson.title
            }</h3>
            ${
              lesson.title_ti
                ? `<p class="tigrinya-text text-gray-600 mb-3">${lesson.title_ti}</p>`
                : ""
            }
            <p class="text-gray-600 mb-4">${lesson.description}</p>
            <a href="#/lesson/${lesson.id}"
              class="block text-center bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition">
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
        <div class="col-span-full text-center py-8 text-red-600">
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
            <a href="#/lessons" class="text-red-600 hover:text-red-700">
              <i class="fas fa-arrow-left mr-2"></i> Back to Lessons
            </a>
          </div>

          <div class="mb-8">
            <span class="inline-block bg-red-100 text-red-800 text-xs px-3 py-1 rounded-full font-semibold uppercase mb-4">
              ${lesson.level}
            </span>
            <h1 class="text-4xl font-bold text-gray-800 mb-2">${
              lesson.title
            }</h1>
            ${
              lesson.title_ti
                ? `<h2 class="tigrinya-text text-2xl text-gray-600 mb-4">${lesson.title_ti}</h2>`
                : ""
            }
            <p class="text-gray-600">${lesson.description}</p>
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
        <div class="text-center py-8 text-red-600">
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
              <div class="text-6xl tigrinya-text text-red-600">${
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
            <div class="tigrinya-text text-3xl text-red-600 mb-2">${phrase.tigrinya}</div>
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
                <div class="tigrinya-text text-3xl text-red-600 mb-2">${num.tigrinya}</div>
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
        <button type="submit" class="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition">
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
      <div class="min-h-screen bg-gray-50 py-12 px-4">
        <div class="max-w-7xl mx-auto">
          <div class="flex items-center justify-between mb-8">
            <h1 class="text-4xl font-bold text-gray-800">
              <i class="fas fa-${icon} text-blue-600 mr-2"></i> ${title}
            </h1>
            <div class="space-x-4">
              <button onclick="app.showCreateForm('${type}')" class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition">
                <i class="fas fa-plus mr-2"></i> Create New
              </button>
              <a href="#/admin" class="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition inline-block">
                <i class="fas fa-arrow-left mr-2"></i> Back to Dashboard
              </a>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow overflow-hidden">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                ${data
                  .map(
                    (item) => `
                  <tr class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${
                      item.id
                    }</td>
                    <td class="px-6 py-4 text-sm text-gray-900">
                      <div class="font-medium">${item.title}</div>
                      ${
                        item.title_ti
                          ? `<div class="text-gray-500 tigrinya-text">${item.title_ti}</div>`
                          : ""
                      }
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        item.is_published
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }">
                        ${item.is_published ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ${new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button onclick="app.viewItem('${type}', ${
                      item.id
                    })" class="text-blue-600 hover:text-blue-900">
                        <i class="fas fa-eye"></i> View
                      </button>
                      <button onclick="app.editItem('${type}', ${
                      item.id
                    })" class="text-indigo-600 hover:text-indigo-900">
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
              <i class="fas fa-${icon} text-6xl text-gray-300 mb-4"></i>
              <p class="text-xl text-gray-600">No ${type} found. Create your first one!</p>
            </div>
          `
              : ""
          }
        </div>
      </div>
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
        <div class="bg-white rounded-lg shadow-2xl max-w-md w-full" onclick="event.stopPropagation()">
          <div class="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-t-lg">
            <h3 class="text-xl font-bold">
              <i class="fas fa-exclamation-triangle mr-2"></i>${title}
            </h3>
          </div>
          <div class="p-6">
            <p class="text-gray-700 mb-6">${message}</p>
            <div class="flex gap-3 justify-end">
              <button onclick="document.getElementById('confirm-dialog').remove(); delete window._tempConfirmCallback;" class="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold">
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
