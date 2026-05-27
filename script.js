document.addEventListener('DOMContentLoaded', () => {
    // 1. Мобильное меню
    const menuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', () => {
            const isActive = navLinks.classList.toggle('active');
            menuBtn.setAttribute('aria-expanded', isActive);
            menuBtn.innerHTML = isActive ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
        });
    }

    // 2. Плавный скролл
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#' || !href) return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
                if (navLinks?.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    menuBtn.setAttribute('aria-expanded', 'false');
                    menuBtn.innerHTML = '<i class="fas fa-bars"></i>';
                }
            }
        });
    });

    // 3. Уведомления
    function showSuccess(msg) { showNotification(msg, 'success'); }
    function showError(msg) { showNotification(msg, 'error'); }
    function showNotification(message, type) {
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i><span>${message}</span><button class="notification-close" aria-label="Закрыть"><i class="fas fa-times"></i></button>`;
        notification.querySelector('.notification-close').onclick = () => notification.remove();
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }

    // 4. Анимации скролла
    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                scrollObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.project-card, .service-item, .gallery-item, .review-card').forEach(el => {
        el.style.opacity = '0'; el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        scrollObserver.observe(el);
    });

    // 5. Модальное окно
    const projectsData = {
        'scandinavia': { title: 'Скандинавия', image: 'Скандивания.png', description: 'Компактный одноэтажный дом в скандинавском стиле с панорамным остеклением. Идеален для небольших участков.', goals: ['Энергоэффективность', 'Сборка за 45 дней', 'Экологичные материалы', 'Панорамные окна'] },
        'barn1': { title: 'Барн 1', image: 'барн 1.png', description: 'Современный барнхаус с двускатной крышей и открытой планировкой. Много света и воздуха.', goals: ['Высокие потолки', 'Интеграция с ландшафтом', 'Минималистичный фасад'] },
        'varyag': { title: 'Варяг', image: 'варяг.png', description: 'Просторный двухэтажный дом с ломаной крышей и мансардой. Для большой семьи.', goals: ['Оптимизация площади', 'Устойчивая крыша', 'Зонирование'] },
        'banya-lada': { title: 'Баня Лада', image: 'баня лада.png', description: 'Традиционная русская баня с парной, душевой и комнатой отдыха.', goals: ['Классическая планировка', 'Быстрый прогрев', 'Компактность'] }
    };

    const modal = document.getElementById('projectModal');
    document.querySelector('.projects-grid')?.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-details');
        if (!btn) return; e.preventDefault(); openProjectModal(btn.dataset.projectId);
    });
    document.querySelectorAll('[data-close-modal]').forEach(el => el.addEventListener('click', closeModal));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

    function openProjectModal(id) {
        const data = projectsData[id]; if (!data) return;
        document.getElementById('modalTitle').textContent = data.title;
        const img = document.getElementById('modalImg'); img.src = data.image; img.alt = data.title;
        document.getElementById('modalDesc').textContent = data.description || 'Информация скоро появится';
        const goalsList = document.getElementById('modalGoals'); goalsList.innerHTML = '';
        (data.goals || []).forEach(g => goalsList.innerHTML += `<li>${g}</li>`);
        if (!data.goals?.length) goalsList.innerHTML = '<li>Информация скоро появится</li>';
        modal.hidden = false; requestAnimationFrame(() => modal.classList.add('active'));
        document.body.style.overflow = 'hidden';
    }
    function closeModal() {
        modal.classList.remove('active'); document.body.style.overflow = '';
        setTimeout(() => { modal.hidden = true; }, 300);
    }

    // 6. ПРОФЕССИОНАЛЬНАЯ ФОРМА (с авто-скрытием сообщения)
    const form = document.getElementById('callbackForm');
    const formSuccess = document.getElementById('formSuccess');
    if (!form) return;

    const nameInput = document.getElementById('name');
    const phoneInput = document.getElementById('phone');
    const submitBtn = document.getElementById('submitBtn');
    const nameError = document.getElementById('nameError');
    const phoneError = document.getElementById('phoneError');

    // Маска телефона
    phoneInput.addEventListener('input', (e) => {
        let x = e.target.value.replace(/\D/g, '').match(/(\d{0,1})(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})/);
        if (!x[2] && x[1] !== '') e.target.value = '+7 (';
        else e.target.value = !x[2] ? x[1] : '+7 (' + x[2] + (x[3] ? ') ' + x[3] : '') + (x[4] ? '-' + x[4] : '') + (x[5] ? '-' + x[5] : '');
    });

    // Валидация
    function validateName() {
        const val = nameInput.value.trim();
        if (val.length < 2) { showErrorField(nameInput, nameError, 'Введите имя (минимум 2 символа)'); return false; }
        showSuccessField(nameInput, nameError); return true;
    }
    function validatePhone() {
        const val = phoneInput.value.replace(/\D/g, '');
        if (val.length !== 11) { showErrorField(phoneInput, phoneError, 'Введите корректный номер (+7...)'); return false; }
        showSuccessField(phoneInput, phoneError); return true;
    }
    function showErrorField(input, errorEl, msg) {
        input.parentElement.classList.add('error'); input.parentElement.classList.remove('success');
        errorEl.textContent = msg; errorEl.style.display = 'block';
    }
    function showSuccessField(input, errorEl) {
        input.parentElement.classList.remove('error'); input.parentElement.classList.add('success');
        errorEl.textContent = ''; errorEl.style.display = 'none';
    }

    nameInput.addEventListener('blur', validateName);
    nameInput.addEventListener('input', () => { if(nameInput.parentElement.classList.contains('error')) validateName(); });
    phoneInput.addEventListener('blur', validatePhone);
    phoneInput.addEventListener('input', () => { if(phoneInput.parentElement.classList.contains('error')) validatePhone(); });

    // Отправка с авто-скрытием
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!validateName() || !validatePhone()) return;

        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        try {
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Показываем успех, скрываем форму
            form.classList.add('hidden');
            formSuccess.hidden = false;
            showSuccess('Заявка успешно отправлена');

            // Через 4 секунды возвращаем форму и сбрасываем состояние
            setTimeout(() => {
                formSuccess.hidden = true;
                form.classList.remove('hidden');
                form.reset();
                document.querySelectorAll('.form-group').forEach(g => g.classList.remove('error', 'success'));
                document.querySelectorAll('.form-error').forEach(e => e.style.display = 'none');
            }, 4000);

        } catch (err) {
            showError('Ошибка соединения. Попробуйте позже.');
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    });
});