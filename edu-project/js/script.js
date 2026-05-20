// Проверка авторизации и управление шапкой
document.addEventListener('DOMContentLoaded', function() {
    
    function isLoggedIn() {
        return localStorage.getItem('currentUser') !== null;
    }
    
    function logout() {
        localStorage.removeItem('currentUser');
        updateHeader();
        window.location.href = 'index.html';
    }
    
    function updateHeader() {
        const loginLink = document.querySelector('.page-header__link-auth');
        const regLink = document.querySelector('.page-header__link-reg');
        const cabinetLink = document.querySelector('.page-header__link-cabinet');
        
        if (isLoggedIn()) {
            if (loginLink) loginLink.style.display = 'none';
            if (regLink) regLink.style.display = 'none';
            if (cabinetLink) cabinetLink.style.display = 'block';
        } else {
            if (loginLink) loginLink.style.display = 'block';
            if (regLink) regLink.style.display = 'block';
            if (cabinetLink) cabinetLink.style.display = 'none';
        }
    }
    
    function getFavoriteCourses() {
        if (!isLoggedIn()) return [];
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const userEmail = currentUser.email;
        return JSON.parse(localStorage.getItem(`favorites_${userEmail}`)) || [];
    }
    
    function saveFavoriteCourses(courses) {
        if (!isLoggedIn()) return;
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const userEmail = currentUser.email;
        localStorage.setItem(`favorites_${userEmail}`, JSON.stringify(courses));
    }
    
    function toggleFavorite(courseId, courseTitle, courseImage, buttonElement) {
        if (!isLoggedIn()) {
            localStorage.setItem('pendingFavorite', JSON.stringify({
                id: courseId,
                title: courseTitle,
                image: courseImage
            }));
            window.location.href = 'login.html';
            return false;
        }
        
        let favorites = getFavoriteCourses();
        const existingIndex = favorites.findIndex(course => course.id === courseId);
        
        if (existingIndex !== -1) {
            favorites.splice(existingIndex, 1);
            if (buttonElement) {
                buttonElement.textContent = 'В избранное';
            }
        } else {
            favorites.push({
                id: courseId,
                title: courseTitle,
                image: courseImage,
                addedDate: new Date().toISOString()
            });
            if (buttonElement) {
                buttonElement.textContent = 'В избранном';
            }
        }
        
        saveFavoriteCourses(favorites);
        
        if (window.location.pathname.includes('account.html')) {
            loadFavoriteCourses();
        }
        
        return true;
    }
    
    function loadFavoriteCourses() {
        if (!isLoggedIn()) return;
        
        const favorites = getFavoriteCourses();
        const favoritesContainer = document.getElementById('favoritesList');
        
        if (!favoritesContainer) return;
        
        if (favorites.length === 0) {
            favoritesContainer.innerHTML = `
                <div style="padding: 40px; text-align: center; background: #f8f9fa; border: 1px solid #e0e0e0;">
                    <p style="margin-bottom: 16px;">Нет избранных курсов.</p>
                    <a href="courses.html" class="main-button main-button_theme_accent main-button_size_small">Перейти к курсам</a>
                </div>
            `;
        } else {
            favoritesContainer.innerHTML = favorites.map(course => `
                <div class="favorite-course-card">
                    <div class="favorite-course-card__image">
                        <img src="${course.image}" alt="${course.title}">
                    </div>
                    <div class="favorite-course-card__info">
                        <h3 class="favorite-course-card__title">${course.title}</h3>
                        <p class="favorite-course-card__date">Добавлено: ${new Date(course.addedDate).toLocaleDateString('ru-RU')}</p>
                    </div>
                    <button class="remove-favorite-btn" data-course-id="${course.id}">Удалить</button>
                </div>
            `).join('');
            
            document.querySelectorAll('.remove-favorite-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const courseId = this.getAttribute('data-course-id');
                    const courseCardBtn = document.querySelector(`.favorite-btn[data-course-id="${courseId}"]`);
                    toggleFavorite(courseId, '', '', courseCardBtn);
                    loadFavoriteCourses();
                });
            });
        }
    }
    
    function updateFavoriteButtons() {
        if (!isLoggedIn()) return;
        
        const favorites = getFavoriteCourses();
        const favoriteIds = favorites.map(course => course.id);
        
        document.querySelectorAll('.favorite-btn').forEach(btn => {
            const courseId = btn.getAttribute('data-course-id');
            if (favoriteIds.includes(courseId)) {
                btn.textContent = 'В избранном';
            } else {
                btn.textContent = 'В избранное';
            }
        });
    }
    
    function setupFavoriteButtons() {
        document.querySelectorAll('.favorite-btn').forEach(btn => {
            btn.removeEventListener('click', favoriteClickHandler);
            btn.addEventListener('click', favoriteClickHandler);
        });
    }
    
    function favoriteClickHandler(event) {
        event.preventDefault();
        event.stopPropagation();
        const courseId = this.getAttribute('data-course-id');
        const courseTitle = this.getAttribute('data-course-title');
        const courseImage = this.getAttribute('data-course-image') || '';
        toggleFavorite(courseId, courseTitle, courseImage, this);
        updateFavoriteButtons();
    }
    
    updateHeader();
    
    const currentPage = window.location.pathname.split('/').pop();
    
    // СТРАНИЦА ЛИЧНОГО КАБИНЕТА
    if (currentPage === 'account.html') {
        if (!isLoggedIn()) {
            window.location.href = 'index.html';
        } else {
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            const greetingElement = document.querySelector('.user-profile__greeting');
            const emailElement = document.querySelector('.user-profile__email');
            
            if (greetingElement) {
                greetingElement.textContent = currentUser.username;
            }
            if (emailElement) {
                emailElement.textContent = currentUser.email;
            }
            
            loadFavoriteCourses();
        }
    }
    
    // СТРАНИЦА РЕГИСТРАЦИИ
    if (currentPage === 'registration.html') {
        if (isLoggedIn()) {
            window.location.href = 'account.html';
        }
        
        const registrationForm = document.getElementById('registrationForm');
        if (registrationForm) {
            registrationForm.addEventListener('submit', function(event) {
                event.preventDefault();
                
                const username = document.getElementById('username');
                const email = document.getElementById('email');
                const password = document.getElementById('password');
                const confirmPassword = document.getElementById('confirmPassword');
                const agreeTerms = document.getElementById('agreeTerms');
                
                clearErrors();
                let isValid = true;
                
                if (!username.value.trim()) {
                    showError('usernameError', 'Введите имя пользователя');
                    isValid = false;
                } else if (username.value.trim().length < 2) {
                    showError('usernameError', 'Имя должно содержать минимум 2 символа');
                    isValid = false;
                }
                
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!email.value.trim()) {
                    showError('emailError', 'Введите email');
                    isValid = false;
                } else if (!emailRegex.test(email.value)) {
                    showError('emailError', 'Введите корректный email');
                    isValid = false;
                }
                
                if (!password.value) {
                    showError('passwordError', 'Введите пароль');
                    isValid = false;
                } else if (password.value.length < 6) {
                    showError('passwordError', 'Пароль должен содержать минимум 6 символов');
                    isValid = false;
                }
                
                if (!confirmPassword.value) {
                    showError('confirmPasswordError', 'Подтвердите пароль');
                    isValid = false;
                } else if (password.value !== confirmPassword.value) {
                    showError('confirmPasswordError', 'Пароли не совпадают');
                    isValid = false;
                }
                
                if (!agreeTerms.checked) {
                    showError('termsError', 'Необходимо согласие');
                    isValid = false;
                }
                
                if (isValid) {
                    const userData = {
                        username: username.value.trim(),
                        email: email.value.trim(),
                        password: password.value,
                        registeredAt: new Date().toISOString()
                    };
                    
                    localStorage.setItem(`user_${userData.email}`, JSON.stringify(userData));
                    localStorage.setItem('currentUser', JSON.stringify({
                        username: userData.username,
                        email: userData.email
                    }));
                    
                    const pendingFavorite = localStorage.getItem('pendingFavorite');
                    if (pendingFavorite) {
                        const course = JSON.parse(pendingFavorite);
                        let favorites = [];
                        favorites.push({
                            id: course.id,
                            title: course.title,
                            image: course.image,
                            addedDate: new Date().toISOString()
                        });
                        localStorage.setItem(`favorites_${userData.email}`, JSON.stringify(favorites));
                        localStorage.removeItem('pendingFavorite');
                    }
                    
                    updateHeader();
                    window.location.href = 'account.html';
                }
            });
        }
    }
    
    // СТРАНИЦА ВХОДА
    if (currentPage === 'login.html') {
        if (isLoggedIn()) {
            window.location.href = 'account.html';
        }
        
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', function(event) {
                event.preventDefault();
                
                const email = document.getElementById('loginEmail');
                const password = document.getElementById('loginPassword');
                
                clearLoginErrors();
                let isValid = true;
                
                if (!email.value.trim()) {
                    showLoginError('loginEmailError', 'Введите email');
                    isValid = false;
                }
                
                if (!password.value) {
                    showLoginError('loginPasswordError', 'Введите пароль');
                    isValid = false;
                }
                
                if (isValid) {
                    const savedUser = localStorage.getItem(`user_${email.value.trim()}`);
                    
                    if (savedUser) {
                        const userData = JSON.parse(savedUser);
                        if (userData.password === password.value) {
                            localStorage.setItem('currentUser', JSON.stringify({
                                username: userData.username,
                                email: userData.email
                            }));
                            updateHeader();
                            window.location.href = 'account.html';
                        } else {
                            showLoginError('loginPasswordError', 'Неверный пароль');
                        }
                    } else {
                        showLoginError('loginEmailError', 'Пользователь с таким email не найден');
                    }
                }
            });
        }
        
        function showLoginError(elementId, message) {
            const errorElement = document.getElementById(elementId);
            if (errorElement) errorElement.textContent = message;
        }
        
        function clearLoginErrors() {
            const emailError = document.getElementById('loginEmailError');
            const passwordError = document.getElementById('loginPasswordError');
            if (emailError) emailError.textContent = '';
            if (passwordError) passwordError.textContent = '';
        }
    }
    
    // СТРАНИЦА КУРСОВ
    if (currentPage === 'courses.html') {
        setupFavoriteButtons();
        updateFavoriteButtons();
        
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', function() {});
        }
    }
    
    // КНОПКА ВЫХОДА
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            logout();
        });
    }
    
    // Логика для страницы курса
    if (currentPage === 'course-page.html') {
        const lessonContainer = document.getElementById('lessonContainer');
        const programContainer = document.getElementById('programContainer');
        const lessonContentDiv = document.getElementById('lessonContent');
        const backToProgramBtn = document.getElementById('backToProgramBtn');
        const prevLessonBtn = document.getElementById('prevLessonBtn');
        const nextLessonBtn = document.getElementById('nextLessonBtn');
        
        let currentLessonNumber = null;
        let totalLessons = document.querySelectorAll('.course-lesson').length;
        
        const isAuth = isLoggedIn();
        
        const lessonContent = {
            1: `<div>
                <div style="padding: 20px; background: #0066cc; color: white; border-radius: 12px; margin-bottom: 20px;">
                    <h2 style="color: white; margin: 0;">Урок 1: Введение в HTML</h2>
                </div>
                <div style="margin-bottom: 24px;">
                    <h3>Что такое HTML?</h3>
                    <p>HTML — это язык разметки документов в интернете.</p>
                </div>
                <div style="margin-bottom: 24px;">
                    <h3>Структура HTML-документа</h3>
                    <pre style="background: #1a1a1a; color: #fff; padding: 15px; overflow-x: auto; border-radius: 8px;"><code>&lt;!DOCTYPE html&gt;
&lt;html&gt;
  &lt;head&gt;
    &lt;title&gt;Моя страница&lt;/title&gt;
  &lt;/head&gt;
  &lt;body&gt;
    &lt;h1&gt;Привет, мир!&lt;/h1&gt;
  &lt;/body&gt;
&lt;/html&gt;</code></pre>
                </div>
                <div style="background: #e8f0fe; padding: 20px; border-radius: 8px;">
                    <h3>📝 Практическое задание</h3>
                    <p>Создайте HTML-страницу с заголовком "Моя первая страница".</p>
                </div>
            </div>`,
            
            2: `<div>
                <div style="padding: 20px; background: #0066cc; color: white; border-radius: 12px; margin-bottom: 20px;">
                    <h2 style="color: white; margin: 0;">Урок 2: Списки и таблицы</h2>
                </div>
                <div style="margin-bottom: 24px;">
                    <h3>Списки в HTML</h3>
                    <pre style="background: #1a1a1a; color: #fff; padding: 15px; overflow-x: auto; border-radius: 8px;"><code>&lt;ul&gt;
  &lt;li&gt;Пункт 1&lt;/li&gt;
  &lt;li&gt;Пункт 2&lt;/li&gt;
&lt;/ul&gt;</code></pre>
                </div>
                <div style="background: #e8f0fe; padding: 20px; border-radius: 8px;">
                    <h3>📝 Практическое задание</h3>
                    <p>Создайте список любимых фильмов.</p>
                </div>
            </div>`,
            
            3: `<div>
                <div style="padding: 20px; background: #0066cc; color: white; border-radius: 12px; margin-bottom: 20px;">
                    <h2 style="color: white; margin: 0;">Урок 3: Формы</h2>
                </div>
                <div style="margin-bottom: 24px;">
                    <h3>Создание форм</h3>
                    <pre style="background: #1a1a1a; color: #fff; padding: 15px; overflow-x: auto; border-radius: 8px;"><code>&lt;form&gt;
  &lt;input type="text" placeholder="Имя"&gt;
  &lt;button&gt;Отправить&lt;/button&gt;
&lt;/form&gt;</code></pre>
                </div>
                <div style="background: #e8f0fe; padding: 20px; border-radius: 8px;">
                    <h3>📝 Практическое задание</h3>
                    <p>Создайте форму обратной связи.</p>
                </div>
            </div>`
        };
        
        function getLessonHtml(lessonNumber) {
            if (!isAuth) {
                return `<div style="text-align: center; padding: 60px;">
                    <div style="font-size: 64px; margin-bottom: 16px;">🔒</div>
                    <h3>Доступ к урокам открыт после регистрации</h3>
                    <a href="login.html" class="main-button main-button_theme_accent" style="margin-top: 20px;">Войти</a>
                </div>`;
            }
            return lessonContent[lessonNumber] || `<div style="text-align: center; padding: 60px;"><h3>Контент в разработке</h3></div>`;
        }
        
        function loadLesson(lessonNumber) {
            const lessonElement = document.querySelector(`.course-lesson[data-lesson="${lessonNumber}"]`);
            if (!lessonElement) return;
            currentLessonNumber = lessonNumber;
            if (lessonContentDiv) lessonContentDiv.innerHTML = getLessonHtml(lessonNumber);
            if (lessonContainer && programContainer) {
                lessonContainer.style.display = 'block';
                programContainer.style.display = 'none';
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        
        function backToProgram() {
            if (lessonContainer && programContainer) {
                lessonContainer.style.display = 'none';
                programContainer.style.display = 'block';
            }
        }
        
        document.querySelectorAll('.course-lesson__watch').forEach(btn => {
            btn.addEventListener('click', function() {
                const lesson = this.closest('.course-lesson');
                const lessonNumber = parseInt(lesson.getAttribute('data-lesson'));
                loadLesson(lessonNumber);
            });
        });
        
        if (backToProgramBtn) backToProgramBtn.addEventListener('click', backToProgram);
    }
    
    function showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) errorElement.textContent = message;
    }
    
    function clearErrors() {
        document.querySelectorAll('.auth-form__error').forEach(el => el.textContent = '');
    }
});

// Бургер-меню и глазик
document.addEventListener('DOMContentLoaded', function() {
    // Бургер-меню
    const burgerBtn = document.querySelector('.page-header__burger');
    const nav = document.querySelector('.page-header__nav');
    
    if (burgerBtn && nav) {
        burgerBtn.addEventListener('click', function() {
            nav.classList.toggle('page-header__nav_opened');
        });
        
        document.querySelectorAll('.page-header__link').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('page-header__nav_opened');
            });
        });
    }
    
    // Глазик для пароля
    function setupPasswordToggle() {
        const toggleButtons = document.querySelectorAll('.password-toggle');
        toggleButtons.forEach(button => {
            button.addEventListener('click', function() {
                const targetId = this.getAttribute('data-target');
                const input = document.getElementById(targetId);
                if (input) {
                    if (input.type === 'password') {
                        input.type = 'text';
                        this.classList.add('visible');
                    } else {
                        input.type = 'password';
                        this.classList.remove('visible');
                    }
                }
            });
        });
    }

    // Вызов после загрузки
    document.addEventListener('DOMContentLoaded', function() {
        setupPasswordToggle();
    });
});