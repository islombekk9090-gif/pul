"use strict";

const currencyNames = {
  UZS: "so‘m",
  USD: "AQSH dollari",
  EUR: "yevro",
  RUB: "rubl"
};

const amountInput = document.querySelector("#amount");
const fromCurrency = document.querySelector("#from-currency");
const toCurrency = document.querySelector("#to-currency");
const conversionResult = document.querySelector("#conversion-result");
const conversionDetail = document.querySelector("#conversion-detail");
const incomeInput = document.querySelector("#income");
const expenseList = document.querySelector("#expense-list");
const expenseCount = document.querySelector("#expense-count");
const totalExpenses = document.querySelector("#total-expenses");
const balanceOutput = document.querySelector("#balance");
const balanceLabel = document.querySelector("#balance-label");
const budgetMessage = document.querySelector("#budget-message");
const rateInputs = {
  USD: document.querySelector("#rate-usd"),
  EUR: document.querySelector("#rate-eur"),
  RUB: document.querySelector("#rate-rub")
};
const adminRateInputs = {
  USD: document.querySelector("#admin-rate-usd"),
  EUR: document.querySelector("#admin-rate-eur"),
  RUB: document.querySelector("#admin-rate-rub")
};

const adminUsername = "islom_4404";
const adminPassword = "islom_777";
const sampleUsers = ["Malika A.", "Azizbek B.", "Dilnoza N.", "Sardor R.", "Zilola M."];
const sampleChartValues = [18, 26, 22, 34, 29, 37, 31];
const ratesStorageKey = "pul-converter-rates";
const visitsStorageKey = "pul-local-visits";
const todayVisitsDateKey = "pul-today-visits-date";
const todayVisitsCountKey = "pul-today-visits-count";

const currencyFormatters = {
  UZS: new Intl.NumberFormat("uz-UZ", { maximumFractionDigits: 0 }),
  USD: new Intl.NumberFormat("uz-UZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  EUR: new Intl.NumberFormat("uz-UZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  RUB: new Intl.NumberFormat("uz-UZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
};

const uzsFormatter = currencyFormatters.UZS;

function getRates() {
  return {
    UZS: 1,
    USD: Number(rateInputs.USD.value),
    EUR: Number(rateInputs.EUR.value),
    RUB: Number(rateInputs.RUB.value)
  };
}

function formatCurrency(value, currency) {
  return `${currencyFormatters[currency].format(value)} ${currency}`;
}

function updateConversion() {
  const amount = Number(amountInput.value);
  const rates = getRates();
  const source = fromCurrency.value;
  const target = toCurrency.value;

  if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(rates[source]) || rates[source] <= 0 || !Number.isFinite(rates[target]) || rates[target] <= 0) {
    conversionResult.textContent = "Miqdor yoki kursni tekshiring";
    conversionDetail.textContent = "";
    return;
  }

  const result = amount * rates[source] / rates[target];
  conversionResult.textContent = `${currencyFormatters[target].format(result)} ${currencyNames[target]}`;
  conversionDetail.textContent = `1 ${source} = ${currencyFormatters[target].format(rates[source] / rates[target])} ${target}`;
}

function formatUzs(value) {
  return `${uzsFormatter.format(value)} UZS`;
}

function updateBudget() {
  const income = Number(incomeInput.value) || 0;
  const expenses = [...expenseList.querySelectorAll(".expense-amount")]
    .reduce((sum, input) => sum + (Number(input.value) || 0), 0);
  const balance = income - expenses;
  const expenseItems = expenseList.querySelectorAll(".expense-item");

  expenseCount.textContent = `${expenseItems.length} ta`;
  totalExpenses.textContent = formatUzs(expenses);
  balanceOutput.textContent = formatUzs(Math.abs(balance));
  balanceLabel.textContent = balance < 0 ? "Yetishmayotgan mablag‘" : "Qoladigan mablag‘";
  balanceOutput.parentElement.classList.toggle("is-negative", balance < 0);
  budgetMessage.classList.toggle("is-negative", balance < 0);

  if (income === 0 && expenses === 0) {
    budgetMessage.textContent = "Daromad va xarajatlarni kiriting — hisob avtomatik yangilanadi.";
  } else if (balance < 0) {
    budgetMessage.textContent = "Xarajatlar daromaddan oshib ketdi. Rejangizni qayta ko‘rib chiqing.";
  } else {
    budgetMessage.textContent = "Yaxshi! Xarajatlaringiz daromadingiz doirasida.";
  }
}

function addExpense() {
  const item = document.createElement("div");
  item.className = "expense-item";

  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.placeholder = "Xarajat nomi";
  nameInput.setAttribute("aria-label", "Xarajat nomi");

  const amount = document.createElement("input");
  amount.className = "expense-amount";
  amount.type = "number";
  amount.min = "0";
  amount.step = "any";
  amount.inputMode = "decimal";
  amount.placeholder = "Summa";
  amount.setAttribute("aria-label", "Xarajat summasi, UZS");
  amount.addEventListener("input", updateBudget);

  const remove = document.createElement("button");
  remove.className = "remove-expense";
  remove.type = "button";
  remove.textContent = "×";
  remove.setAttribute("aria-label", "Xarajatni o‘chirish");
  remove.addEventListener("click", () => {
    item.remove();
    updateBudget();
  });

  item.append(nameInput, amount, remove);
  expenseList.append(item);
  updateBudget();
  nameInput.focus();
}

function readSavedRates() {
  const saved = localStorage.getItem(ratesStorageKey);
  if (!saved) return;

  const rates = JSON.parse(saved);
  for (const currency of ["USD", "EUR", "RUB"]) {
    const rate = Number(rates[currency]);
    if (Number.isFinite(rate) && rate > 0) {
      rateInputs[currency].value = String(rate);
      adminRateInputs[currency].value = String(rate);
    }
  }
}

function openAdmin() {
  document.querySelector("#public-app").hidden = true;
  document.querySelector("#admin-screen").hidden = false;
  document.querySelector("#admin-login").hidden = false;
  document.querySelector("#admin-dashboard").hidden = true;
  document.querySelector("#login-error").hidden = true;
  document.querySelector("#admin-username").value = "";
  document.querySelector("#admin-password").value = "";
  document.querySelector("#admin-username").focus();
}

function closeAdmin() {
  document.querySelector("#admin-screen").hidden = true;
  document.querySelector("#public-app").hidden = false;
}

function drawAdminStats() {
  const visits = Number(localStorage.getItem(visitsStorageKey)) || 1;
  const todayVisits = localStorage.getItem(todayVisitsDateKey) === getLocalDate()
    ? Number(localStorage.getItem(todayVisitsCountKey)) || 0
    : 0;
  document.querySelector("#local-visits").textContent = String(visits);
  document.querySelector("#today-visits").textContent = String(todayVisits);
  document.querySelector("#sample-user-count").textContent = String(sampleUsers.length);

  const labels = ["Du", "Se", "Cho", "Pay", "Ju", "Sha", "Ya"];
  const bars = document.querySelector("#chart-bars");
  bars.replaceChildren();

  for (let index = 0; index < sampleChartValues.length; index += 1) {
    const column = document.createElement("div");
    column.className = "chart-column";
    const bar = document.createElement("span");
    bar.className = "chart-bar";
    bar.style.height = `${(sampleChartValues[index] / 40) * 100}%`;
    const label = document.createElement("span");
    label.className = "chart-day";
    label.textContent = labels[index];
    column.append(bar, label);
    bars.append(column);
  }
}

function getLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function fillAdminRates() {
  for (const currency of ["USD", "EUR", "RUB"]) {
    adminRateInputs[currency].value = rateInputs[currency].value;
  }
}

document.querySelector("#open-admin").addEventListener("click", openAdmin);
document.querySelector("#cancel-admin").addEventListener("click", closeAdmin);
document.querySelector("#admin-logout").addEventListener("click", closeAdmin);

document.querySelector("#admin-login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const username = document.querySelector("#admin-username").value;
  const password = document.querySelector("#admin-password").value;

  if (username !== adminUsername || password !== adminPassword) {
    document.querySelector("#login-error").hidden = false;
    return;
  }

  document.querySelector("#admin-login").hidden = true;
  document.querySelector("#admin-dashboard").hidden = false;
  drawAdminStats();
  fillAdminRates();
});

for (const input of Object.values(adminRateInputs)) {
  input.addEventListener("input", () => {
    document.querySelector("#rates-status").textContent = "Saqlanmagan";
    document.querySelector("#rates-feedback").textContent = "";
  });
}

document.querySelector("#save-rates").addEventListener("click", () => {
  const rates = {};
  for (const currency of ["USD", "EUR", "RUB"]) {
    const rate = Number(adminRateInputs[currency].value);
    if (!Number.isFinite(rate) || rate <= 0) {
      document.querySelector("#rates-feedback").textContent = "Barcha kurslar noldan katta son bo‘lishi kerak.";
      return;
    }
    rates[currency] = rate;
  }

  localStorage.setItem(ratesStorageKey, JSON.stringify(rates));
  for (const currency of ["USD", "EUR", "RUB"]) {
    rateInputs[currency].value = String(rates[currency]);
  }
  updateConversion();
  document.querySelector("#rates-status").textContent = "Saqlandi";
  document.querySelector("#rates-feedback").textContent = "Kurslar saqlandi va konvertorga qo‘llandi.";
});

document.querySelector("#swap-currencies").addEventListener("click", () => {
  const previousFrom = fromCurrency.value;
  fromCurrency.value = toCurrency.value;
  toCurrency.value = previousFrom;
  updateConversion();
});

document.querySelector("#add-expense").addEventListener("click", addExpense);

for (const input of [amountInput, fromCurrency, toCurrency]) {
  input.addEventListener("input", updateConversion);
  input.addEventListener("change", updateConversion);
}

for (const input of Object.values(rateInputs)) {
  input.addEventListener("input", updateConversion);
}

incomeInput.addEventListener("input", updateBudget);

readSavedRates();
const currentDate = getLocalDate();
if (sessionStorage.getItem("pul-visit-counted") !== currentDate) {
  const visits = Number(localStorage.getItem(visitsStorageKey)) || 0;
  localStorage.setItem(visitsStorageKey, String(visits + 1));
  const todayVisits = localStorage.getItem(todayVisitsDateKey) === currentDate
    ? Number(localStorage.getItem(todayVisitsCountKey)) || 0
    : 0;
  localStorage.setItem(todayVisitsDateKey, currentDate);
  localStorage.setItem(todayVisitsCountKey, String(todayVisits + 1));
  sessionStorage.setItem("pul-visit-counted", currentDate);
}
updateConversion();
updateBudget();