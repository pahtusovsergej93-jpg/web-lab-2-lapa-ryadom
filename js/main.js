const menuButton = document.querySelector(".burger");
const navigation = document.querySelector("#main-nav");
const mobile = window.matchMedia("(max-width: 767px)");

function setMenu(open, returnFocus = false) {
  navigation.hidden = mobile.matches && !open;
  menuButton.hidden = !mobile.matches;
  menuButton.setAttribute("aria-expanded", String(mobile.matches && open));
  if (returnFocus) menuButton.focus();
}

setMenu(false);
mobile.addEventListener("change", () => setMenu(false));
menuButton.addEventListener("click", () => setMenu(navigation.hidden));
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("pointerdown", (event) => {
  if (!navigation.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false, true);
  }
});

const filter = document.querySelector(".filter");
if (filter) {
  const buttons = filter.querySelectorAll("[data-filter]");
  const groups = document.querySelectorAll("[data-category]");
  const filterStatus = document.querySelector("#filter-status");
  filter.hidden = false;

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;
      for (const option of buttons) option.setAttribute("aria-pressed", String(option === button));
      for (const group of groups) group.hidden = category !== "all" && group.dataset.category !== category;
      filterStatus.textContent = category === "all"
        ? "Показаны все девять услуг."
        : `Показаны три услуги. Категория — ${button.textContent}.`;
    });
  }
}

const booking = document.querySelector("[data-demo='booking']");
if (booking) {
  const { subject, service, doctor } = booking.elements;
  const serviceField = document.querySelector("#service-field");
  const doctorField = document.querySelector("#doctor-field");
  const parameters = new URLSearchParams(window.location.search);
  const availableOption = (select, value) =>
    Boolean(value) && Array.from(select.options).some(option => option.value === value);

  function updateBookingFields() {
    const appointment = subject.value === "appointment";
    serviceField.hidden = !appointment;
    doctorField.hidden = !appointment;
    service.required = appointment;
    service.disabled = !appointment;
    doctor.disabled = !appointment;
  }

  if (availableOption(service, parameters.get("service"))) {
    subject.value = "appointment";
    service.value = parameters.get("service");
  }
  if (availableOption(doctor, parameters.get("doctor"))) {
    subject.value = "appointment";
    doctor.value = parameters.get("doctor");
  }
  subject.addEventListener("change", updateBookingFields);
  updateBookingFields();
}

const registration = document.querySelector("[data-demo='registration']");
if (registration) {
  const password = registration.elements.password;
  const confirmation = registration.elements.password_confirm;
  const error = document.querySelector("#password-error");

  function validateConfirmation() {
    const mismatch = confirmation.value !== "" && confirmation.value !== password.value;
    const message = mismatch ? "Пароли должны совпадать." : "";
    confirmation.setCustomValidity(message);
    error.textContent = message;
    confirmation.setAttribute("aria-invalid", String(mismatch));
  }

  password.addEventListener("input", validateConfirmation);
  confirmation.addEventListener("input", validateConfirmation);
  registration.addEventListener("reset", () => {
    confirmation.setCustomValidity("");
    error.textContent = "";
    confirmation.removeAttribute("aria-invalid");
  });
}

const successMessages = {
  booking: "Поля заполнены верно. Демонстрационная заявка проверена.",
  registration: "Регистрация прошла проверку. Это демонстрационная форма.",
  login: "Поля входа прошли проверку. Это демонстрационная форма.",
};

for (const form of document.querySelectorAll("[data-demo]")) {
  const button = form.querySelector("button[type='submit']");
  const status = form.querySelector(".form__status");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;

    const label = button.textContent;
    status.textContent = "Проверяем поля…";
    button.textContent = "Проверяем…";
    button.disabled = true;
    button.classList.add("button_loading");

    window.setTimeout(() => {
      form.reset();
      if (form === booking) booking.elements.subject.dispatchEvent(new Event("change"));
      button.classList.remove("button_loading");
      button.disabled = false;
      button.textContent = label;
      status.textContent = successMessages[form.dataset.demo];
    }, 450);
  });
}
