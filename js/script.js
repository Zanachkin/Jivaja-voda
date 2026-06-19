// ============================================
// ВРАЩЕНИЕ ЛОГОТИПА на hover (360°)
// Не чаще одного оборота в 10 сек после завершения предыдущего.
// ============================================
(() => {
  const logos = document.querySelectorAll('.header__logo, .footer__logo');
  if (logos.length === 0) return;

  const COOLDOWN_MS = 10_000;

  logos.forEach((logo) => {
    let isRotating = false;
    let lastEnded = 0;

    logo.addEventListener('mouseenter', () => {
      if (isRotating) return;
      if (Date.now() - lastEnded < COOLDOWN_MS) return;

      isRotating = true;
      logo.classList.add('is-rotating');

      logo.addEventListener('animationend', () => {
        logo.classList.remove('is-rotating');
        lastEnded = Date.now();
        isRotating = false;
      }, { once: true });
    });
  });
})();

// ============================================
// БУРГЕР-МЕНЮ (MD/SM)
// ============================================
const burgerBtn = document.getElementById('burger-btn');
const mobileMenu = document.getElementById('mobile-menu');

// Меню и бургер-крестик — одна кнопка (toggle). Закрытие морфит крестик обратно в бургер.
const setMenu = (open) => {
  if (!mobileMenu) return;
  mobileMenu.classList.toggle('is-open', open);
  document.body.style.overflow = open ? 'hidden' : '';
  if (burgerBtn) {
    burgerBtn.classList.toggle('is-active', open);
    burgerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    burgerBtn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }
};

if (burgerBtn) {
  burgerBtn.addEventListener('click', () => {
    setMenu(!mobileMenu.classList.contains('is-open'));
  });
}

// Любой клик по ссылке/кнопке/соцсети внутри меню — закрываем
if (mobileMenu) {
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });
}

// Esc закрывает меню
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
});

// ============================================
// FAQ-аккордеон: открыт всегда один пункт
// ============================================
const faqItems = document.querySelectorAll('.faq__item');

faqItems.forEach((item) => {
  const header = item.querySelector('.faq__header');
  header.addEventListener('click', () => {
    const isOpen = item.classList.contains('faq__item--open');

    faqItems.forEach((other) => other.classList.remove('faq__item--open'));

    if (!isOpen) {
      item.classList.add('faq__item--open');
    }
  });
});

// ============================================
// Форма записи — отправка в Telegram + email (sendLead.php)
// При недоступности PHP — fallback на mailto.
// ============================================
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  const formMsg = document.getElementById('form-msg');
  const setMsg = (text, ok) => {
    if (!formMsg) return;
    formMsg.textContent = text;
    formMsg.classList.toggle('is-err', !ok);
  };

  // Запасной путь: открыть почтовый клиент, если сайт не смог отправить сам
  const mailtoFallback = (name, phone) => {
    const body = 'Заявка с сайта «Живая вода»\n\nИмя: ' + (name || '—') + '\nТелефон: ' + phone;
    window.location.href = 'mailto:asket1304@mail.ru?subject=' +
      encodeURIComponent('Запись на занятие — ' + (name || phone)) +
      '&body=' + encodeURIComponent(body);
  };

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(contactForm);
    const name = (formData.get('name') || '').toString().trim();
    const phone = (formData.get('phone') || '').toString().trim();

    if (!name || !phone) {
      setMsg('Пожалуйста, заполните оба поля.', false);
      return;
    }

    const fd = new FormData();
    fd.append('source', 'Запись на пробное занятие');
    fd.append('name', name);
    fd.append('phone', phone);

    setMsg('Отправляем заявку…', true);
    fetch('sendLead.php', { method: 'POST', body: fd })
      .then((r) => { if (!r.ok) throw new Error('bad'); return r.text(); })
      .then(() => {
        setMsg(`Спасибо, ${name}! Мы свяжемся с вами по номеру ${phone}.`, true);
        contactForm.reset();
      })
      .catch(() => {
        setMsg('Не удалось отправить через сайт — открываем почтовый клиент…', false);
        mailtoFallback(name, phone);
      });
  });
}

// ============================================
// Слайдер отзывов
// Отзывы хранятся в массиве reviews; стрелки листают по кругу.
// TODO: добавить реальные отзывы из Google / Яндекс Карт (клуб «Живая вода», Гомель)
//       — у каждого: name, age, text, photo.
// ============================================
(() => {
  // Тексты — из папки «Отзывы» (лёгкая правка явных опечаток). Возраст пока пустой — нет данных.
  // Виталий и В. З. без фото — временно подставлены чужие (помечено).
  const reviews = [
    {
      name: 'Александр Кубышкин',
      age: '',
      text: 'Я пришёл на занятия слабым хроническим больным и травмированным. До этого перепробовал многое и сам практиковал цигун, но хаотично и бессистемно. С Алексеем Анатольевичем всё иначе: он постоянно открывает глаза — и на новое, и на привычные вещи, которые, как оказалось, я делал неправильно. За это время я фактически заново научился стоять, ходить и бегать. Осанка выровнялась, движения стали точными. А уже через год занятий я стал чемпионом республики по спортивному тайцзицюань, что, оказывается, возможно для любого при регулярных вовлечённых занятиях с учителем. Регулярные тренировки с учителем дают огромный прогресс, и не только в спорте. Философия восточных практик и боевых искусств применима во всех сферах жизни: развивается не только тело, а человек всесторонне. Отдельная благодарность — за классную музыку на занятиях, с ней всё идёт бодрее.',
      photo: 'images/Kubyshkin.png',
    },
    {
      name: 'Олег Курницов',
      age: '',
      text: 'Прекрасное место для обучения! Заботливый и чуткий тренер!',
      photo: 'images/Oleg-Kurnitsov.png',
    },
    {
      name: 'Виталий Ярошевич',
      age: '',
      text: 'Если вы ищете место для глубокого изучения цигун и тайцзицюань, то школа «Живая вода» — это лучший выбор в Гомеле. Главная ценность здесь — это, безусловно, наставник. Алексей Анатольевич — Мастер с большой буквы и настоящий профессионал своего дела. Это легендарный тренер по ушу, дипломированный специалист, который не просто показывает движения, а передаёт саму суть восточных практик. Его глубокие знания и многолетний опыт чувствуются в каждом совете. Очень радует и организационный момент. Зал расположен в самом центре города (ул. Крестьянская, 23, здание 24-й школы), что невероятно удобно: легко добраться из любого района. Расписание также продумано до мелочей — вечерние тренировки в будни позволяют спокойно успеть после работы, а утренние занятия по субботам помогают правильно настроиться на выходные. Если хотите поправить здоровье, обрести внутреннее спокойствие и учиться у легенды — вам точно сюда. Рекомендую на все 100%!',
      photo: 'images/Kubyshkin.png', // нет фото — временно подставлено
    },
    {
      name: 'Алла Голубева',
      age: '',
      text: 'Занимаюсь несколько лет, за этот период выровнялась осанка, решила проблему по гинекологии, выработала в себе дисциплину дополнительно самостоятельно заниматься дома. Первоначально, когда я пришла заниматься, моя цель была научиться правильно дышать. В дополнение выровнялся лордоз, убрала боль в колене, приобрела уверенный шаг во время движения. Во время разминки большое внимание уделяется подвижности суставов. Также тренировка включает растяжку. Тренировки подойдут для любого возраста.',
      photo: 'images/Alla-Golubeva.png',
    },
    {
      name: 'Валентина Зайцева',
      age: '',
      text: 'Очень рада, что открыла для себя мир цигун и тайцзи. Результаты почувствовала довольно быстро. Было многое — танцы, дзюдо, пилатес, шейпинг, йога, зал, — но это совсем другое. Что немаловажно, тренер — профессионал своего дела, а не дилетант, с которым можно получить травмы. Рекомендую всем попробовать.',
      photo: 'images/Alla-Golubeva.png', // нет фото — временно подставлено
    },
  ];

  const prevBtn = document.getElementById('prev-review');
  const nextBtn = document.getElementById('next-review');
  const nameEl = document.querySelector('.review__name');
  const ageEl = document.querySelector('.review__age');
  const textEl = document.querySelector('.review__text');
  const photoEl = document.getElementById('review-photo');
  const headerEl = document.querySelector('.reviews__header');
  const moreBtn = document.getElementById('review-more');
  const moreText = moreBtn ? moreBtn.querySelector('.review__more-text') : null;

  if (!prevBtn || !nextBtn || reviews.length === 0) return;

  let current = 0;
  let expanded = false;

  // Шторка «Читать полностью» — только на LG/MD (>768px).
  // Текст обрезается по высоте фото, чтобы фото не уезжало вниз.
  const mqDesktop = window.matchMedia('(min-width: 769px)');

  const clamp = () => {
    if (!textEl || !photoEl || !moreBtn) return;

    // SM: текст всегда целиком, без шторки
    if (!mqDesktop.matches) {
      textEl.style.maxHeight = '';
      moreBtn.classList.remove('is-visible', 'is-expanded');
      return;
    }

    // Доступная под текст высота = высота фото − header − кнопка − отступы
    const photoH = photoEl.getBoundingClientRect().height;
    const headerH = headerEl ? headerEl.getBoundingClientRect().height : 0;
    moreBtn.classList.add('is-visible'); // временно видима, чтобы измерить её высоту
    const btnH = moreBtn.getBoundingClientRect().height;
    const gap = parseFloat(getComputedStyle(textEl.parentElement).rowGap) || 16;
    const btnMargin = parseFloat(getComputedStyle(moreBtn).marginTop) || 8;
    const avail = photoH - headerH - gap - btnH - btnMargin;

    textEl.style.maxHeight = 'none';
    const full = textEl.scrollHeight;

    if (avail > 40 && full - 1 > avail) {
      moreBtn.classList.add('is-visible');
      if (expanded) {
        textEl.style.maxHeight = 'none';
        moreBtn.classList.add('is-expanded');
        if (moreText) moreText.textContent = 'Свернуть';
      } else {
        textEl.style.maxHeight = avail + 'px';
        moreBtn.classList.remove('is-expanded');
        if (moreText) moreText.textContent = 'Читать полностью';
      }
    } else {
      // текст помещается целиком — кнопка не нужна
      textEl.style.maxHeight = '';
      moreBtn.classList.remove('is-visible', 'is-expanded');
    }
  };

  const render = () => {
    const r = reviews[current];
    if (nameEl) nameEl.textContent = r.name;
    if (ageEl) ageEl.textContent = r.age;
    if (textEl) textEl.textContent = r.text;
    if (photoEl && r.photo) photoEl.src = r.photo;
    expanded = false; // при смене отзыва шторка сбрасывается
    clamp();
  };

  const go = (step) => {
    current = (current + step + reviews.length) % reviews.length;
    render();
  };

  prevBtn.addEventListener('click', () => go(-1));
  nextBtn.addEventListener('click', () => go(1));

  if (moreBtn) {
    moreBtn.addEventListener('click', () => {
      expanded = !expanded;
      clamp();
    });
  }

  // Высота фото на MD зависит от загруженной картинки — пересчёт после load и при ресайзе
  if (photoEl) photoEl.addEventListener('load', clamp);
  window.addEventListener('resize', clamp);

  render();
})();

// ============================================
// ПАРАЛЛАКС иероглифов *-Sym.svg
// Иероглиф двигается быстрее секции на скролле.
// Скорость задаётся через data-parallax-speed (доля от смещения секции).
// Уважаем prefers-reduced-motion. На мобильных (SM ≤768px) отключён —
// иероглифы статичны (плавный скролл, экономия батареи).
// ============================================
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  const symbols = document.querySelectorAll('.parallax-sym');
  if (reduceMotion || isMobile || symbols.length === 0) return;

  let ticking = false;

  const update = () => {
    const viewportH = window.innerHeight;
    symbols.forEach((el) => {
      const section = el.closest('.section');
      if (!section) return;

      const rect = section.getBoundingClientRect();
      // Пропускаем секции, которые сильно вне viewport
      if (rect.bottom < -200 || rect.top > viewportH + 200) return;

      // Когда центр секции совпадает с центром viewport — смещение 0.
      // Уходит вверх — иероглиф уходит вверх ещё быстрее (отрицательный translateY).
      const sectionMid = rect.top + rect.height / 2;
      const viewMid = viewportH / 2;
      const diff = sectionMid - viewMid; // положительное — секция ниже центра, отрицательное — выше

      const speed = parseFloat(el.dataset.parallaxSpeed) || 0.3;
      // Базовое позиционирование иероглифа: top: 50% + translateY(-50%).
      // Добавляем дополнительное смещение, обгоняющее секцию.
      const offset = -diff * speed;

      el.style.transform = `translate3d(0, calc(-50% + ${offset}px), 0)`;
    });
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
})();

// ============================================
// ПАРАЛЛАКС ФОНА секций (секция 2, форма, FAQ, футер)
// Фон вынесен на ::before и двигается медленнее скролла. Сдвиг задаётся
// через CSS-переменную --parallax-bg и ограничен запасом хода ±10% высоты
// секции (в style.css ::before выше секции: top:-10% / height:120%).
// Уважаем prefers-reduced-motion. На SM (≤768px) отключён — фон статичен.
// ============================================
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  const sections = document.querySelectorAll('.section--ask, .section--form, .section--faq, .footer');
  if (reduceMotion || isMobile || sections.length === 0) return;

  const SPEED = 0.12; // доля смещения секции — чем больше, тем заметнее параллакс
  const RANGE = 0.10; // запас хода = 10% высоты секции (синхронно с CSS top:-10%/height:120%)
  let ticking = false;

  const update = () => {
    const viewportH = window.innerHeight;
    const viewMid = viewportH / 2;
    sections.forEach((el) => {
      const rect = el.getBoundingClientRect();
      // Пропускаем секции далеко за пределами viewport
      if (rect.bottom < -200 || rect.top > viewportH + 200) return;

      // Когда центр секции совпадает с центром viewport — смещение 0 (фон по центру).
      const sectionMid = rect.top + rect.height / 2;
      const diff = sectionMid - viewMid;

      // Двигаем фон в том же направлении, что и скролл, но медленнее → эффект отставания.
      const maxShift = rect.height * RANGE;
      let offset = diff * SPEED;
      if (offset > maxShift) offset = maxShift;
      else if (offset < -maxShift) offset = -maxShift;

      el.style.setProperty('--parallax-bg', offset.toFixed(1) + 'px');
    });
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
})();

// ============================================
// МОДАЛКА «Связаться»
// Открывается кнопками .js-modal-open. Телефон обязателен, имя — нет.
// Отправка — тот же путь, что у секционной формы (sendLead.php + mailto fallback).
// href="#form" остаётся запасным вариантом, если JS не выполнится.
// ============================================
(() => {
  const modal = document.getElementById('contact-modal');
  if (!modal) return;

  const openers = document.querySelectorAll('.js-modal-open');
  const form = document.getElementById('modal-form');
  const formMsg = document.getElementById('modal-msg');
  let lastFocused = null;

  const open = (e) => {
    if (e) e.preventDefault();
    lastFocused = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const phone = form ? form.querySelector('input[name="phone"]') : null;
    if (phone) phone.focus();
  };

  const close = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  };

  openers.forEach((btn) => btn.addEventListener('click', open));

  // Закрытие: крестик и оверлей ([data-modal-close]), а также Esc
  modal.querySelectorAll('[data-modal-close]').forEach((el) =>
    el.addEventListener('click', close));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
  });

  // Отправка формы модалки
  if (form) {
    const setMsg = (text, ok) => {
      if (!formMsg) return;
      formMsg.textContent = text;
      formMsg.classList.toggle('is-err', !ok);
    };

    const mailtoFallback = (phone) => {
      const body = 'Заявка с сайта «Живая вода»\n\nТелефон: ' + phone;
      window.location.href = 'mailto:asket1304@mail.ru?subject=' +
        encodeURIComponent('Запись на занятие — ' + phone) +
        '&body=' + encodeURIComponent(body);
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const phone = (formData.get('phone') || '').toString().trim();

      if (!phone) {
        setMsg('Пожалуйста, укажите телефон.', false);
        return;
      }

      const fd = new FormData();
      fd.append('source', 'Модалка «Связаться»');
      fd.append('phone', phone);

      setMsg('Отправляем заявку…', true);
      fetch('sendLead.php', { method: 'POST', body: fd })
        .then((r) => { if (!r.ok) throw new Error('bad'); return r.text(); })
        .then(() => {
          setMsg(`Спасибо! Мы свяжемся с вами по номеру ${phone}.`, true);
          form.reset();
        })
        .catch(() => {
          setMsg('Не удалось отправить через сайт — открываем почтовый клиент…', false);
          mailtoFallback(phone);
        });
    });
  }
})();
