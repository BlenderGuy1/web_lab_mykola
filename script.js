/* =========================================
   script.js
   1) Бургер-меню
   2) Валідація форми бронювання
   3) Модальне вікно успішної відправки
   4) Ліниве завантаження: Swiper, Fancybox, Font Awesome, карта
   5)
   6) Обрахунок туру
   ========================================= */

/* ---------- 1. Бургер-меню ---------- */
(() => {
  const header = document.querySelector('.header');
  const panel = header && header.querySelector('.nav-mobile');
  if (!header || !panel) return;

  let burger = header.querySelector('.burger');
  panel.id = panel.id || 'mobile-menu';

  if (!burger) {
    const inner = header.querySelector('.header__inner');
    if (!inner) return;
    burger = document.createElement('button');
    burger.type = 'button';
    burger.className = 'burger';
    burger.innerHTML = '<span class="burger__icon" aria-hidden="true"></span>';
    inner.append(burger);
  }

  burger.setAttribute('aria-label', 'Відкрити меню');
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-controls', panel.id);
  header.classList.add('header--js');

  const setOpen = (open) => {
    panel.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
  };

  burger.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!panel.classList.contains('is-open'));
  });

  panel.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) {
      setOpen(false);
      burger.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (!header.contains(e.target)) setOpen(false);
  });

  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
})();

/* ---------- 2–3. Форма бронювання і модальне вікно ---------- */
(() => {
  'use strict';

  const bookingForm = document.querySelector('#booking .form');
  if (!bookingForm) return;

  // Вимикаємо стандартні підказки браузера, щоб працювали наші повідомлення
  bookingForm.noValidate = true;

  /* ----- Регулярні вирази ----- */
  // Базова перевірка структури пошти та дозволених доменних зон (TLD)
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.(com|ua|net|org|edu|gov|io|me|info|biz|co|pl|de|uk|eu|us|ca|fr|it|es|cz|sk)$/;
  // Український номер: +380 і рівно 9 цифр
  const phoneRegex = /^\+380\d{9}$/;
  // Часті одруківки в популярних поштових сервісах
  const emailTypos = ['gmal.com', 'gmial.com', 'gmaill.com', 'gmail.con', 'ukr.nte', 'i.au'];

  /* ----- Опис полів і правил ----- */
  const fieldConfigs = [
   {
  id: 'booking-name',
  errorId: 'name-error',
  validate: (el) => {
    const val = el.value.trim();

    // Дозволені українські та англійські літери,
    // пробіл, дефіс і апостроф
    const usernameRegex = /^[A-Za-zА-Яа-яІіЇїЄєҐґ\s'’\-]+$/;

    if (!val) {
      return 'Введіть ваше ім’я';
    }

    if (val.length < 2) {
      return 'Ім’я повинно містити мінімум 2 символи.';
    }

    if (!usernameRegex.test(val)) {
      return 'Лише літери, пробіл, дефіс або апостроф.';
    }

    return '';
  }
},

    {
      id: 'booking-email',
      errorId: 'email-error',
      validate: (el) => {
        const val = el.value.trim().toLowerCase();
        if (!val) return 'Введіть електронну пошту';
        if (!emailRegex.test(val)) {
          return 'Неправильний формат або неіснуючий домен пошти (напр. name@gmail.com)';
        }
        if (emailTypos.includes(val.split('@')[1])) {
          return 'Можливо, ви зробили помилку в назві поштового сервісу';
        }
        return '';
      }
    },
    {
      id: 'booking-phone',
      errorId: 'phone-error',
      validate: (el) => {
        const val = el.value.trim();
        if (!val) return 'Введіть номер телефону';
        if (!phoneRegex.test(val)) return 'Неправильний формат. Введіть +380 та 9 цифр';
        return '';
      }
    },
    {
      id: 'booking-message',
      errorId: 'message-error',
      validate: (el) => {
        const val = el.value.trim();
        if (!val) return 'Напишіть, який маршрут вас цікавить';
        if (val.length < 4) return 'Повідомлення повинно містити мінімум 4 символа.';
        return '';
      }
    },
    {
      id: 'booking-consent',
      errorId: 'consent-error',
      validate: (el) => (el.checked ? '' : 'Необхідно погодитися на обробку персональних даних')
    }
  ];

  /* ----- Збираємо поля; відсутні в HTML пропускаємо, а не ламаємо скрипт ----- */
  const fields = [];
  fieldConfigs.forEach((config) => {
    const input = document.getElementById(config.id);
    if (!input) {
      console.warn(`Форма бронювання: не знайдено елемент #${config.id}`);
      return;
    }
    const error =
      document.getElementById(config.errorId) ||
      (input.closest('div') && input.closest('div').querySelector('.field__error'));

    if (error && error.id) input.setAttribute('aria-describedby', error.id);

    fields.push({ input, error, validate: config.validate, touched: false });
  });

  /* ----- Перевірка одного поля ----- */
  function checkField(field) {
    const message = field.validate(field.input);

    if (field.error) field.error.textContent = message;

    field.input.classList.toggle('is-invalid', Boolean(message));
    field.input.classList.toggle('is-valid', !message);
    field.input.setAttribute('aria-invalid', message ? 'true' : 'false');

    return !message;
  }

  function resetStates() {
    fields.forEach((field) => {
      field.touched = false;
      field.input.classList.remove('is-invalid', 'is-valid');
      field.input.removeAttribute('aria-invalid');
      if (field.error) field.error.textContent = '';
    });
  }

  /* ----- Перевірка під час введення, після виходу з поля і для чекбокса ----- */
  fields.forEach((field) => {
    const isCheckbox = field.input.type === 'checkbox';

    if (!isCheckbox) {
      field.input.addEventListener('input', () => {
        // Не показуємо помилку до першої взаємодії
        if (field.touched || field.input.classList.contains('is-invalid')) {
          checkField(field);
        }
      });
    }

    field.input.addEventListener('blur', () => {
      field.touched = true;
      checkField(field);
    });

    if (isCheckbox) {
      field.input.addEventListener('change', () => {
        field.touched = true;
        checkField(field);
      });
    }
  });

  /* ----- Авторозширення поля повідомлення до 180px ----- */
  const messageTextarea = document.getElementById('booking-message');
  if (messageTextarea) {
    messageTextarea.addEventListener('input', () => {
      messageTextarea.style.height = 'auto';
      messageTextarea.style.height = Math.min(messageTextarea.scrollHeight, 180) + 'px';
    });
  }

  /* ----- Модальне вікно успішної відправки ----- */
  const successBanner = document.getElementById('form-success');
  const modalCloseBtn = successBanner ? successBanner.querySelector('.modal__close') : null;
  const modalOverlay = successBanner ? successBanner.querySelector('.modal__overlay') : null;
  let previousFocus = null;

  function closeSuccessModal() {
    if (!successBanner || successBanner.hidden) return;
    successBanner.hidden = true;
    if (previousFocus) previousFocus.focus();
  }

  if (successBanner) {
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeSuccessModal);
    if (modalOverlay) modalOverlay.addEventListener('click', closeSuccessModal);

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !successBanner.hidden) closeSuccessModal();
    });
  }

  /* ----- Відправка форми ----- */
  const submitBtn = bookingForm.querySelector('button[type="submit"]');

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Перевіряємо всі поля по черзі й ставимо фокус на першому з помилкою
    for (const field of fields) {
      if (!checkField(field)) {
        if (successBanner) successBanner.hidden = true;
        field.input.focus();
        return;
      }
    }

    // Дані заявки, готові до відправки на сервер
    const data = Object.fromEntries(new FormData(bookingForm));

    const originalBtnText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Надсилання заявки...';
    }
    if (successBanner) successBanner.hidden = true;

    setTimeout(() => {
      bookingForm.reset();
      resetStates();
      if (messageTextarea) messageTextarea.style.height = '';
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }

      if (successBanner) {
        previousFocus = document.activeElement;
        successBanner.hidden = false;
        if (modalCloseBtn) modalCloseBtn.focus();
      }
    }, 800);
  });
})();








/* =====================================================
   ЛІНИВЕ ЗАВАНТАЖЕННЯ БІБЛІОТЕК
   - Swiper: коли слайдер відгуків наближається до екрана
   - Fancybox: при першому наведенні / дотику / кліку на фото туру
   - Font Awesome: коли наближається «Про нас» або футер
   - Карта Google: після кліку на «Показати карту»
   Завдяки цьому при відкритті сторінки не вантажаться
   ~300 KB зайвого JS і CSS.
   ===================================================== */

(() => {
  'use strict';

  const CDN = {
    swiperCss: 'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css',
    swiperJs: 'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js',
    fancyCss: 'https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.css',
    fancyJs: 'https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.umd.js',
    faCss: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css'
  };

  const loaded = {};

  function loadStyle(href) {
    if (!loaded[href]) {
      loaded[href] = new Promise((resolve) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        link.onload = resolve;
        link.onerror = resolve; // сторінка має працювати, навіть якщо стилі не завантажились
        document.head.append(link);
      });
    }
    return loaded[href];
  }

  function loadScript(src) {
    if (!loaded[src]) {
      loaded[src] = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = () => reject(new Error('Не вдалося завантажити ' + src));
        document.head.append(script);
      });
    }
    return loaded[src];
  }

// Викликає callback лише після першої взаємодії користувача (скрол/клік/дотик),
  // щоб важкі CDN-бібліотеки не блокували початкове завантаження сторінки
  function whenNear(selector, callback, margin) {
    const targets = document.querySelectorAll(selector);
    if (!targets.length) return;

    let triggered = false;
    const run = () => {
      if (triggered) return;
      triggered = true;
      ['scroll', 'touchstart', 'mousemove', 'keydown'].forEach((evt) =>
        window.removeEventListener(evt, run)
      );

      if (!('IntersectionObserver' in window)) {
        callback();
        return;
      }

      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          callback();
        }
      }, { rootMargin: margin || '200px 0px' });

      targets.forEach((target) => observer.observe(target));
    };

    ['scroll', 'touchstart', 'mousemove', 'keydown'].forEach((evt) =>
      window.addEventListener(evt, run, { once: true, passive: true })
    );
  }

  /* ---------- Font Awesome ---------- */
  whenNear('#about, .footer', () => loadStyle(CDN.faCss), '600px 0px');

  /* ---------- Swiper — слайдер відгуків ---------- */
  whenNear('.reviews-slider', () => {
    const reviewsSlider = document.querySelector('.reviews-slider');
    if (!reviewsSlider) return;

    Promise.all([loadStyle(CDN.swiperCss), loadScript(CDN.swiperJs)])
      .then(() => {
        if (typeof Swiper === 'undefined') return;

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const swiper = new Swiper(reviewsSlider, {
          loop: true,

          slidesPerView: 1,
          spaceBetween: 20,

          speed: 800,

          autoplay: reduceMotion ? false : {
            delay: 3000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          },

          navigation: {
            nextEl: '.reviews-button--next',
            prevEl: '.reviews-button--prev',
          },

          pagination: {
            el: '.reviews-pagination',
            clickable: true,
          },

          breakpoints: {
            768: {
              slidesPerView: 2,
              spaceBetween: 20,
            },

            1024: {
              slidesPerView: 3,
              spaceBetween: 25,
            },
          },
        });

        // Автопрокрутка працює лише поки слайдер видно на екрані
        if (!reduceMotion && 'IntersectionObserver' in window) {
          new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
              swiper.autoplay.start();
            } else {
              swiper.autoplay.stop();
            }
          }).observe(reviewsSlider);
        }
      })
      .catch((error) => console.warn(error.message));
  }, '400px 0px');

  /* ---------- Fancybox 5 — галереї фотографій турів ---------- */
  let fancyboxReady = false;
  let fancyboxPromise = null;

  function loadFancybox() {
    if (!fancyboxPromise) {
      fancyboxPromise = Promise.all([loadStyle(CDN.fancyCss), loadScript(CDN.fancyJs)])
        .then(() => {
          if (typeof Fancybox === 'undefined') {
            throw new Error('Fancybox не завантажився. Перевір підключення бібліотеки.');
          }

          Fancybox.bind('[data-fancybox]', {
            animated: true,
            showClass: 'f-fadeIn',
            hideClass: 'f-fadeOut',

            Images: {
              zoom: true,
            },

            Thumbs: {
              autoStart: true,
            },

            Toolbar: {
              display: {
                left: ['infobar'],
                middle: [],
                right: ['iterateZoom', 'slideshow', 'thumbs', 'close'],
              },
            },
          });

          fancyboxReady = true;
        });
    }
    return fancyboxPromise;
  }

  // Починаємо вантажити, щойно користувач наводить або торкається фото
  const preloadFancybox = (event) => {
    if (event.target.closest && event.target.closest('[data-fancybox]')) {
      loadFancybox().catch((error) => console.warn(error.message));
    }
  };
  document.addEventListener('pointerover', preloadFancybox, { passive: true });
  document.addEventListener('touchstart', preloadFancybox, { passive: true });

  // Якщо клікнули раніше, ніж бібліотека завантажилась — чекаємо й відкриваємо галерею
  document.addEventListener('click', (event) => {
    const link = event.target.closest && event.target.closest('[data-fancybox]');
    if (!link || fancyboxReady) return;

    event.preventDefault();
    loadFancybox()
      .then(() => link.click())
      .catch(() => { window.location.href = link.href; });
  });

  /* ---------- Карта: завантажується після кліку ---------- */
  const mapBox = document.querySelector('[data-map]');

  if (mapBox) {
    const facade = mapBox.querySelector('.map__facade');
    const frame = mapBox.querySelector('iframe[data-src]');

    if (facade && frame) {
      facade.addEventListener('click', (event) => {
        event.preventDefault();
        frame.src = frame.dataset.src;
        frame.hidden = false;
        facade.remove();
        frame.focus();
      });
    }
  }
})();



/* =====================================================
   6 - ОБРАХУНОК ВАРТОСТІ ТУРУ
   ===================================================== */

(() => {
  'use strict';

  // Поля введення
  const tourInput = document.getElementById('booking-tour');
  const participantsInput = document.getElementById('booking-participants');
  const daysInput = document.getElementById('booking-days');
  const guideInput = document.getElementById('booking-guide');
  const equipmentInput = document.getElementById('booking-equipment');
  const transferInput = document.getElementById('booking-transfer');

  // Поля для повідомлень про помилки
  const tourError = document.getElementById('tour-error');
  const participantsError = document.getElementById('participants-error');
  const daysError = document.getElementById('days-error');
  const calculatorError = document.getElementById('calculator-error');

  // Поля для відображення результатів
  const tourResult = document.getElementById('tour-result');
  const participantsResult = document.getElementById('participants-result');
  const daysResult = document.getElementById('days-result');
  const baseResult = document.getElementById('base-result');
  const guidesResult = document.getElementById('guides-result');
  const guidesCostResult = document.getElementById('guides-cost-result');
  const equipmentResult = document.getElementById('equipment-result');
  const transferResult = document.getElementById('transfer-result');
  const discountResult = document.getElementById('discount-result');
  const totalResult = document.getElementById('total-result');

  // Перевіряємо наявність усіх необхідних елементів
  const requiredElements = [
    tourInput,
    participantsInput,
    daysInput,
    guideInput,
    equipmentInput,
    transferInput,
    tourError,
    participantsError,
    daysError,
    tourResult,
    participantsResult,
    daysResult,
    baseResult,
    guidesResult,
    guidesCostResult,
    equipmentResult,
    transferResult,
    discountResult,
    totalResult
  ];

  if (requiredElements.some(element => !element)) {
    console.warn('Калькулятор: не знайдено необхідні HTML-елементи.');
    return;
  }

  // Ціни
  const GUIDE_PRICE_PER_DAY = 500;
  const EQUIPMENT_PRICE_PER_PERSON = 250;
  const TRANSFER_PRICE = 2000;

  // Форматування вартості
  const formatPrice = (value) =>
    `${new Intl.NumberFormat('uk-UA').format(value)} грн`;

  // Очищення результатів
  function clearResults() {
    const outputs = [
      tourResult,
      participantsResult,
      daysResult,
      baseResult,
      guidesResult,
      guidesCostResult,
      equipmentResult,
      transferResult,
      discountResult,
      totalResult
    ];

    outputs.forEach(element => {
      element.textContent = '—';
    });
  }

  // Перевірка та розрахунок
  function calculateTour() {
    const selectedTour = tourInput.selectedOptions[0];
    const tourPrice = Number(selectedTour.dataset.price);
    const participantsValue = participantsInput.value.trim();
    const daysValue = daysInput.value.trim();

    const participants = Number(participantsValue);
    const days = Number(daysValue);

    let isValid = true;

    // Перевірка вибору туру
    if (!tourInput.value || !Number.isFinite(tourPrice) || tourPrice <= 0) {
      tourError.textContent = 'Оберіть тур зі списку.';
      tourInput.setAttribute('aria-invalid', 'true');
      isValid = false;
    } else {
      tourError.textContent = '';
      tourInput.setAttribute('aria-invalid', 'false');
    }

    // Перевірка учасників
    if (
      participantsValue === '' ||
      !Number.isInteger(participants) ||
      participants < 1 ||
      participants > 10
    ) {
      participantsError.textContent = participantsValue === ''
        ? 'Введіть кількість учасників від 1 до 10.'
        : 'Введіть від 1 до 10.';

      participantsInput.setAttribute('aria-invalid', 'true');
      isValid = false;
    } else {
      participantsError.textContent = '';
      participantsInput.setAttribute('aria-invalid', 'false');
    }

    // Перевірка кількості днів
    if (
      daysValue === '' ||
      !Number.isInteger(days) ||
      days < 1 ||
      days > 5
    ) {
      daysError.textContent = daysValue === ''
        ? 'Введіть кількість днів від 1 до 5.'
        : 'Введіть кількість днів від 1 до 5.';

      daysInput.setAttribute('aria-invalid', 'true');
      isValid = false;
    } else {
      daysError.textContent = '';
      daysInput.setAttribute('aria-invalid', 'false');
    }

    // Якщо хоча б одне поле некоректне — не рахуємо
    if (!isValid) {
      if (calculatorError) {
        calculatorError.textContent = '';
      }

      clearResults();
      return;
    }

    if (calculatorError) {
      calculatorError.textContent = '';
    }

    // 1. Кількість гідів
    const guides = guideInput.checked
      ? (participants <= 5 ? 1 : 2)
      : 0;

    // 2. Групова знижка
    let discountRate = 0;

    if (participants >= 4 && participants <= 5) {
      discountRate = 0.10;
    } else if (participants >= 6) {
      discountRate = 0.15;
    }

    // 3. Базова вартість
    const baseCost = tourPrice * participants;

    // 4. Сума знижки
    const discountAmount = baseCost * discountRate;

    // 5. Вартість гідів
    const guidesCost = guides * days * GUIDE_PRICE_PER_DAY;

    // 6. Прокат спорядження
    const equipmentCost = equipmentInput.checked
      ? participants * EQUIPMENT_PRICE_PER_PERSON
      : 0;

    // 7. Трансфер
    const transferCost = transferInput.checked
      ? TRANSFER_PRICE
      : 0;

    // 8. Загальна вартість
    const totalCost =
      baseCost -
      discountAmount +
      guidesCost +
      equipmentCost +
      transferCost;

    // Захист від некоректних числових результатів
    if (!Number.isFinite(totalCost) || totalCost < 0) {
      if (calculatorError) {
        calculatorError.textContent =
          'Не вдалося виконати розрахунок. Перевірте введені дані.';
      }

      clearResults();
      return;
    }

    // 9. Виведення результатів
    tourResult.textContent = selectedTour.textContent;
    participantsResult.textContent = participants;
    daysResult.textContent = days;

    baseResult.textContent =
      `${formatPrice(tourPrice)} × ${participants} = ${formatPrice(baseCost)}`;

    guidesResult.textContent = guides || 'Не обрано';
    guidesCostResult.textContent = formatPrice(guidesCost);

    equipmentResult.textContent = equipmentInput.checked ? '✓' : '—';
    transferResult.textContent = transferInput.checked ? '✓' : '—';

    discountResult.textContent = `${discountRate * 100}%`;

    totalResult.textContent = formatPrice(totalCost);
  }

 

  // Перерахунок при виборі додаткових послуг
  tourInput.addEventListener('change', calculateTour);
  guideInput.addEventListener('change', calculateTour);
  equipmentInput.addEventListener('change', calculateTour);
  transferInput.addEventListener('change', calculateTour);

  // Вибір туру з картки одразу оновлює калькулятор
  document.querySelectorAll('[data-tour]').forEach(tourLink => {
    tourLink.addEventListener('click', () => {
      tourInput.value = tourLink.dataset.tour;
      calculateTour();
    });
  });

  // Перерахунок після скидання форми
  const bookingForm = participantsInput.closest('form');

  if (bookingForm) {
    bookingForm.addEventListener('reset', () => {
      setTimeout(calculateTour, 0);
    });
  }

// Обмеження введення та перерахунок
participantsInput.addEventListener('input', () => {
  if (participantsInput.value.length > 2) {
    participantsInput.value = participantsInput.value.slice(0, 2);
  }

  calculateTour();
});

daysInput.addEventListener('input', () => {
  if (daysInput.value.length > 1) {
    daysInput.value = daysInput.value.slice(0, 1);
  }

  calculateTour();
});



  // Початковий стан
  clearResults();
})();