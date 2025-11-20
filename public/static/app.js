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
    window.location.hash = "#/";
  }

  render() {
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
    } else if (hash === "/development") {
      content = this.renderDevelopment();
    } else {
      content = this.render404();
    }

    app.innerHTML = nav + content;

    // Attach event listeners after render
    this.attachEventListeners();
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
          <div class="text-center mb-12">
            <h1 class="text-4xl font-bold text-gray-800 mb-4">
              <i class="fas fa-graduation-cap text-purple-600 mr-2"></i>
              <span class="tigrinya-text">ማእከል ዕብየት</span> • Development Center
            </h1>
            <p class="text-xl text-gray-600">
              Professional development and e-learning resources (Coming Soon)
            </p>
          </div>

          <div class="grid md:grid-cols-3 gap-8">
            <div class="bg-white rounded-xl shadow-lg p-8 opacity-75">
              <div class="text-4xl mb-4 text-purple-600">
                <i class="fas fa-laptop-code"></i>
              </div>
              <h3 class="text-2xl font-bold mb-4 text-gray-800">Tech Skills</h3>
              <p class="text-gray-600 mb-4">
                Learn programming, web development, and digital skills to thrive in the modern economy.
              </p>
              <span class="inline-block bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
                Coming Soon
              </span>
            </div>

            <div class="bg-white rounded-xl shadow-lg p-8 opacity-75">
              <div class="text-4xl mb-4 text-blue-600">
                <i class="fas fa-briefcase"></i>
              </div>
              <h3 class="text-2xl font-bold mb-4 text-gray-800">Business Training</h3>
              <p class="text-gray-600 mb-4">
                Entrepreneurship courses, business management, and financial literacy for community members.
              </p>
              <span class="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                Coming Soon
              </span>
            </div>

            <div class="bg-white rounded-xl shadow-lg p-8 opacity-75">
              <div class="text-4xl mb-4 text-green-600">
                <i class="fas fa-globe-americas"></i>
              </div>
              <h3 class="text-2xl font-bold mb-4 text-gray-800">Global Opportunities</h3>
              <p class="text-gray-600 mb-4">
                Connect with job opportunities, scholarships, and international programs for diaspora.
              </p>
              <span class="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                Coming Soon
              </span>
            </div>
          </div>

          <div class="mt-12 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl p-8 text-center">
            <h2 class="text-3xl font-bold mb-4">Be Part of Building This Platform</h2>
            <p class="text-xl mb-6">
              We're actively developing the Development Center. Have ideas or want to contribute?
            </p>
            <button class="bg-white text-purple-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition">
              <i class="fas fa-envelope mr-2"></i> Contact Us
            </button>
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
      window.location.hash = "#/";
    } catch (error) {
      const errorDiv = document.getElementById("login-error");
      errorDiv.textContent = error.response?.data?.error || "Login failed";
      errorDiv.classList.remove("hidden");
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
      window.location.hash = "#/";
    } catch (error) {
      const errorDiv = document.getElementById("register-error");
      errorDiv.textContent =
        error.response?.data?.error || "Registration failed";
      errorDiv.classList.remove("hidden");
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

  showAdminSection(section) {
    alert(
      `Admin ${section} management coming soon! This will allow you to create, edit, and delete ${section}.`
    );
  }
}

// Initialize the application
const app = new TigriConnect();
