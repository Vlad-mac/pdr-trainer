/* Presentation only: preserve all existing sign-in, sign-up and recovery handlers. */
(() => {
    const form = document.getElementById("auth-main-form");
    if (!form) return;
    const loginMode = document.getElementById("auth-mode-login");
    const registerMode = document.getElementById("auth-mode-register");
    const nameField = document.getElementById("auth-name-field");
    const password = document.getElementById("auth-password");
    const loginButton = document.getElementById("auth-login-button");
    const registerButton = document.getElementById("auth-register-button");
    const forgotButton = document.getElementById("auth-forgot-password-button");
    const title = document.getElementById("auth-title");
    const subtitle = document.getElementById("auth-subtitle");
    const note = document.getElementById("auth-mode-note");
    const message = document.getElementById("auth-message");
    function setMode(mode) {
        if (document.querySelector(".auth-card")?.classList.contains("auth-recovery-mode")) return;
        const registering = mode === "register";
        form.dataset.mode = mode;
        loginMode.setAttribute("aria-pressed", String(!registering));
        registerMode.setAttribute("aria-pressed", String(registering));
        nameField.hidden = !registering;
        password.autocomplete = registering ? "new-password" : "current-password";
        password.placeholder = registering ? "Створи пароль" : "Введи свій пароль";
        loginButton.hidden = registering;
        registerButton.hidden = !registering;
        forgotButton.hidden = registering;
        title.textContent = registering ? "Створи акаунт" : "Вхід до акаунта";
        subtitle.textContent = registering ? "Зареєструйся, щоб розпочати підготовку." : "Продовжуй підготовку там, де зупинився.";
        note.textContent = registering ? "Вже маєш акаунт? Обери «Вхід»." : "Вперше тут? Обери «Реєстрація».";
        message.textContent = "";
    }
    loginMode.addEventListener("click", () => setMode("login"));
    registerMode.addEventListener("click", () => setMode("register"));
    form.addEventListener("keydown", event => {
        if (event.key === "Enter" && !event.isComposing && event.target.tagName === "INPUT") {
            event.preventDefault();
            if (form.dataset.mode === "register") registerButton.click();
            else loginButton.click();
        }
    });
})();
