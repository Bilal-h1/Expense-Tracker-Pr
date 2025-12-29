const balance = document.getElementById('balance');
const income = document.getElementById('income');
const expense = document.getElementById('expense');
const list = document.getElementById('list');
const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const category = document.getElementById('category');
const monthFilter = document.getElementById('monthFilter');
const currencySelect = document.getElementById('currency');
const themeToggle = document.getElementById('themeToggle');
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currency = localStorage.getItem('currency') || '₹';
let chart;
currencySelect.value = currency;
form.addEventListener('submit', addTransaction);
currencySelect.addEventListener('change', changeCurrency);
themeToggle.addEventListener('click', toggleTheme);
monthFilter.addEventListener('change', filterByMonth);

function addTransaction(e) {
    e.preventDefault();
    const transaction = {
        id: Date.now(),
        text: text.value,
        amount: +amount.value,
        category: category.value,
        date: new Date().toISOString()
    };
    transactions.push(transaction);
    updateLocalStorage();
    init();
    form.reset();
}

function init(data = transactions) {
    list.innerHTML = '';
    data.forEach(addTransactionDOM);
    updateValues(data);
    renderChart();
}

function addTransactionDOM(t) {
    const sign = t.amount < 0 ? '-' : '+';
    const li = document.createElement('li');

    li.innerHTML = `
        ${t.text} (${t.category})
        <span>${sign}${currency}${Math.abs(t.amount)}</span>
        <button onclick="removeTransaction(${t.id})">x</button>
    `;
    list.appendChild(li);
}

function updateValues(data) {
    const amounts = data.map(t => t.amount);
    const total = amounts.reduce((a, b) => a + b, 0);
    const inc = amounts.filter(a => a > 0).reduce((a, b) => a + b, 0);
    const exp = amounts.filter(a => a < 0).reduce((a, b) => a + b, 0);
    balance.innerText = `${currency}${total}`;
    income.innerText = `${currency}${inc}`;
    expense.innerText = `${currency}${Math.abs(exp)}`;
}

function removeTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateLocalStorage();
    init();
}

function filterByMonth() {
    const month = monthFilter.value;
    if (!month) return init();
    const filtered = transactions.filter(t =>
        t.date.startsWith(month)
    );
    init(filtered);
}

function renderChart() {
    const totals = {};
    transactions.forEach(t => {
        if (t.amount < 0) {
            totals[t.category] =
                (totals[t.category] || 0) + Math.abs(t.amount);
        }
    });

    if (chart) chart.destroy();
    chart = new Chart(document.getElementById('expenseChart'), {
        type: 'pie',
        data: {
            labels: Object.keys(totals),
            datasets: [{
                data: Object.values(totals)
            }]
        }
    });
}

function changeCurrency(e) {
    currency = e.target.value;
    localStorage.setItem('currency', currency);
    init();
}

function toggleTheme() {
    document.body.classList.toggle('dark');
    localStorage.setItem(
        'theme',
        document.body.classList.contains('dark')
    );
}

function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}
if (localStorage.getItem('theme') === 'true') {
    document.body.classList.add('dark');
}

init();