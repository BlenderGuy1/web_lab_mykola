
/* =========================================
   validation.js
   Клієнтська валідація форми
   ========================================= */

(() => {
  "use strict";

  // Отримуємо форму
// Отримуємо форму
const feedbackForm = document.getElementById("booking");

// Отримуємо поля форми
const usernameInput = document.getElementById("booking-name");
const emailInput = document.getElementById("booking-email");
const phoneInput = document.getElementById("booking-phone");
const messageInput = document.getElementById("booking-message");
const agreementInput = document.getElementById("booking-consent");

  // RegEx для email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // RegEx для українського номера телефону
  // +380 і рівно 9 цифр
  const phoneRegex = /^\+380\d{9}$/;


  /* =========================================
     Показ повідомлення про помилку
     ========================================= */

  function showError(input, message) {
    input.classList.remove("border-green-500");
    input.classList.add("border-red-500");

    const container = input.closest("div");
    const errorElement = container?.querySelector(".field__error");

    if (errorElement) {
      errorElement.textContent = message;
    }
  }


  /* =========================================
     Показ успішного стану
     ========================================= */

  function showSuccess(input) {
    input.classList.remove("border-red-500");
    input.classList.add("border-green-500");

    const container = input.closest("div");
    const errorElement = container?.querySelector(".field__error");

    if (errorElement) {
      errorElement.textContent = "";
    }
  }


  /* =========================================
     Перевірка імені
     ========================================= */

  function validateUsername() {
    const username = usernameInput.value.trim();

    if (username.length < 2) {
      showError(
        usernameInput,
        "Ім'я повинно містити мінімум 2 символи."
      );

      return false;
    }

    showSuccess(usernameInput);
    return true;
  }


  /* =========================================
     Перевірка email
     ========================================= */

  function validateEmail() {
    const email = emailInput.value.trim();

    if (!emailRegex.test(email)) {
      showError(
        emailInput,
        "Введіть коректну email-адресу."
      );

      return false;
    }

    showSuccess(emailInput);
    return true;
  }


  /* =========================================
     Перевірка номера телефону
     ========================================= */

  function validatePhone() {
    const phone = phoneInput.value.trim();

    if (!phoneRegex.test(phone)) {
      showError(
        phoneInput,
        "Введіть номер у форматі +380XXXXXXXXX."
      );

      return false;
    }

    showSuccess(phoneInput);
    return true;
  }


  /* =========================================
     Перевірка повідомлення
     ========================================= */

  function validateMessage() {
    const message = messageInput.value.trim();

    if (message.length < 10) {
      showError(
        messageInput,
        "Повідомлення повинно містити мінімум 10 символів."
      );

      return false;
    }

    showSuccess(messageInput);
    return true;
  }


  /* =========================================
     Перевірка згоди
     ========================================= */

  function validateAgreement() {
    if (!agreementInput.checked) {
      showError(
        agreementInput,
        "Потрібно погодитися з політикою конфіденційності."
      );

      return false;
    }

    showSuccess(agreementInput);
    return true;
  }


  /* =========================================
     Перевірка всієї форми
     ========================================= */

 function validateForm() {
  if (!validateUsername()) {
    usernameInput.focus();
    return false;
  }

  if (!validateEmail()) {
    emailInput.focus();
    return false;
  }

  if (!validatePhone()) {
    phoneInput.focus();
    return false;
  }

  if (!validateMessage()) {
    messageInput.focus();
    return false;
  }

  if (!validateAgreement()) {
    agreementInput.focus();
    return false;
  }

  return true;
}


  /* =========================================
     Обробка надсилання форми
     ========================================= */

  if (
    feedbackForm &&
    usernameInput &&
    emailInput &&
    phoneInput &&
    messageInput &&
    agreementInput
  ) {
    feedbackForm.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!validateForm()) {
        return;
      }

      alert(
        "Дякуємо! Ваше повідомлення успішно перевірено."
      );
    });
  } else {
    console.error(
      "Помилка: перевір ID форми та її HTML-полів."
    );
  }

})();
