// Classe principal do aplicativo
class FinanceApp {
    constructor() {
        this.currentUser = null;
        this.data = this.loadData();
        this.currentPage = 'login';
        this.initializeApp();
    }

    // Inicialização do aplicativo
    initializeApp() {
        this.setupEventListeners();
        this.checkAuthentication();
        this.setTodayDate();
    }

    // Configuração de event listeners
    setupEventListeners() {
        // Navegação entre login e registro
        document.getElementById('showRegister').addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('register');
        });

        document.getElementById('showLogin').addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('login');
        });

        // Formulários de autenticação
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('registerForm').addEventListener('submit', (e) => this.handleRegister(e));

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => this.handleLogout());

        // Formulário de transação
        document.getElementById('transactionForm').addEventListener('submit', (e) => this.handleTransaction(e));

        // Modal de conta
        document.getElementById('addAccountBtn').addEventListener('click', () => this.showAddAccountModal());
        document.getElementById('closeAccountModal').addEventListener('click', () => this.hideAddAccountModal());
        document.getElementById('cancelAccountBtn').addEventListener('click', () => this.hideAddAccountModal());
        document.getElementById('addAccountForm').addEventListener('submit', (e) => this.handleAddAccount(e));

        // Filtros
        document.getElementById('filterType').addEventListener('change', () => this.filterTransactions());
        document.getElementById('filterCategory').addEventListener('change', () => this.filterTransactions());
        document.getElementById('filterAccount').addEventListener('change', () => this.filterTransactions());
        document.getElementById('filterDateFrom').addEventListener('change', () => this.filterTransactions());
        document.getElementById('filterDateTo').addEventListener('change', () => this.filterTransactions());
        document.getElementById('clearFiltersBtn').addEventListener('click', () => this.clearFilters());

        // Exportar CSV
        document.getElementById('exportCsvBtn').addEventListener('click', () => this.exportToCSV());

        // Modal de orçamento
        document.getElementById('addBudgetBtn').addEventListener('click', () => this.showAddBudgetModal());
        document.getElementById('closeBudgetModal').addEventListener('click', () => this.hideAddBudgetModal());
        document.getElementById('cancelBudgetBtn').addEventListener('click', () => this.hideAddBudgetModal());
        document.getElementById('addBudgetForm').addEventListener('submit', (e) => this.handleAddBudget(e));

        // Relatórios personalizados
        document.getElementById('generateReportBtn').addEventListener('click', () => this.generateCustomReport());

        // Fechar modais clicando fora
        window.addEventListener('click', (e) => {
            const accountModal = document.getElementById('addAccountModal');
            const budgetModal = document.getElementById('addBudgetModal');
            if (e.target === accountModal) {
                this.hideAddAccountModal();
            }
            if (e.target === budgetModal) {
                this.hideAddBudgetModal();
            }
        });
    }

    // Gerenciamento de dados
    loadData() {
        const defaultData = {
            users: [],
            accounts: [],
            transactions: [],
            budgets: []
        };
        
        const savedData = localStorage.getItem('financeAppData');
        return savedData ? JSON.parse(savedData) : defaultData;
    }

    saveData() {
        localStorage.setItem('financeAppData', JSON.stringify(this.data));
    }

    // Função auxiliar para hash de senhas
    hashPassword(password) {
        // Hash simples para o MVP (SHA-256 seria ideal mas requireira async/await)
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Converte para inteiro de 32 bits
        }
        return hash.toString();
    }

    // Autenticação
    checkAuthentication() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showPage('dashboard');
            this.loadDashboard();
        } else {
            this.showPage('login');
        }
    }

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const hashedPassword = this.hashPassword(password);

        const user = this.data.users.find(u => u.email === email && u.password === hashedPassword);
        
        if (user) {
            this.currentUser = { email: user.email };
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            this.showPage('dashboard');
            this.loadDashboard();
            this.showAlert('Login realizado com sucesso!', 'success');
        } else {
            this.showAlert('E-mail ou senha inválidos.', 'error');
        }
    }

    handleRegister(e) {
        e.preventDefault();
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (password !== confirmPassword) {
            this.showAlert('As senhas não coincidem.', 'error');
            return;
        }

        if (this.data.users.find(u => u.email === email)) {
            this.showAlert('Este e-mail já está cadastrado.', 'error');
            return;
        }

        const hashedPassword = this.hashPassword(password);
        const newUser = { email, password: hashedPassword };
        this.data.users.push(newUser);
        this.saveData();

        // Criar contas padrão para o novo usuário
        this.createDefaultAccounts(email);

        this.showAlert('Conta criada com sucesso!', 'success');
        this.showPage('login');
        
        // Limpar formulário
        document.getElementById('registerForm').reset();
    }

    handleLogout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showPage('login');
        this.showAlert('Logout realizado com sucesso!', 'success');
    }

    createDefaultAccounts(userEmail) {
        const defaultAccounts = [
            { name: 'Carteira', type: 'caixa', balance: 0, user: userEmail },
            { name: 'Conta Corrente', type: 'banco', balance: 0, user: userEmail },
            { name: 'Cartão de Crédito', type: 'cartao', balance: 0, user: userEmail }
        ];

        this.data.accounts.push(...defaultAccounts);
        this.saveData();
    }

    // Navegação
    showPage(pageName) {
        document.querySelectorAll('.page-container').forEach(page => {
            page.classList.add('hidden');
        });

        const pageMap = {
            'login': 'loginPage',
            'register': 'registerPage',
            'dashboard': 'dashboardPage'
        };

        document.getElementById(pageMap[pageName]).classList.remove('hidden');
        this.currentPage = pageName;
    }

    setTodayDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('transactionDate').value = today;
    }

    // Dashboard
    loadDashboard() {
        if (!this.currentUser) return;

        document.getElementById('userEmail').textContent = this.currentUser.email;
        this.loadAccounts();
        this.loadTransactions();
        this.populateAccountSelects();
        this.loadMonthlyAnalysis();
        this.loadCharts();
        this.loadBudgets();
    }

    loadAccounts() {
        const userAccounts = this.data.accounts.filter(acc => acc.user === this.currentUser.email);
        const accountsGrid = document.getElementById('accountsGrid');
        
        accountsGrid.innerHTML = '';

        userAccounts.forEach(account => {
            const accountCard = this.createAccountCard(account);
            accountsGrid.appendChild(accountCard);
        });
    }

    createAccountCard(account) {
        const div = document.createElement('div');
        div.className = 'account-card';
        
        const balance = this.calculateAccountBalance(account);
        const isNegative = balance < 0;
        
        div.innerHTML = `
            <h3>${account.name}</h3>
            <div class="account-type">${this.getAccountTypeLabel(account.type)}</div>
            <div class="account-balance ${isNegative ? 'negative' : ''}">
                R$ ${this.formatCurrency(balance)}
            </div>
        `;
        
        return div;
    }

    calculateAccountBalance(account) {
        const transactions = this.data.transactions.filter(t => 
            t.user === this.currentUser.email && 
            t.account === account.name
        );

        let balance = account.balance || 0;
        
        transactions.forEach(transaction => {
            if (transaction.type === 'entrada') {
                balance += parseFloat(transaction.value);
            } else {
                balance -= parseFloat(transaction.value);
            }
        });

        return balance;
    }

    getAccountTypeLabel(type) {
        const labels = {
            'caixa': 'Caixa',
            'banco': 'Banco',
            'cartao': 'Cartão'
        };
        return labels[type] || type;
    }

    // Gerenciamento de contas
    showAddAccountModal() {
        document.getElementById('addAccountModal').classList.remove('hidden');
    }

    hideAddAccountModal() {
        document.getElementById('addAccountModal').classList.add('hidden');
        document.getElementById('addAccountForm').reset();
    }

    handleAddAccount(e) {
        e.preventDefault();
        
        const name = document.getElementById('accountName').value;
        const type = document.getElementById('accountType').value;
        const balance = parseFloat(document.getElementById('accountBalance').value);

        // Verificar se já existe uma conta com esse nome
        const existingAccount = this.data.accounts.find(acc => 
            acc.user === this.currentUser.email && acc.name === name
        );

        if (existingAccount) {
            this.showAlert('Já existe uma conta com este nome.', 'error');
            return;
        }

        const newAccount = {
            name,
            type,
            balance,
            user: this.currentUser.email
        };

        this.data.accounts.push(newAccount);
        this.saveData();
        
        this.hideAddAccountModal();
        this.loadAccounts();
        this.populateAccountSelects();
        this.showAlert('Conta adicionada com sucesso!', 'success');
    }

    populateAccountSelects() {
        const userAccounts = this.data.accounts.filter(acc => acc.user === this.currentUser.email);
        
        const selects = [
            document.getElementById('transactionAccount'),
            document.getElementById('filterAccount')
        ];

        selects.forEach(select => {
            const isFilter = select.id === 'filterAccount';
            const currentValue = select.value;
            
            select.innerHTML = isFilter ? '<option value="">Todas</option>' : '<option value="">Selecione</option>';
            
            userAccounts.forEach(account => {
                const option = document.createElement('option');
                option.value = account.name;
                option.textContent = account.name;
                select.appendChild(option);
            });

            if (currentValue) {
                select.value = currentValue;
            }
        });
    }

    // Transações
    handleTransaction(e) {
        e.preventDefault();
        
        const value = parseFloat(document.getElementById('transactionValue').value);
        const type = document.getElementById('transactionType').value;
        const category = document.getElementById('transactionCategory').value;
        const account = document.getElementById('transactionAccount').value;
        const date = document.getElementById('transactionDate').value;
        const description = document.getElementById('transactionDescription').value || 'Sem descrição';
        const tags = document.getElementById('transactionTags').value || '';

        const transaction = {
            id: Date.now().toString(),
            value,
            type,
            category,
            account,
            date,
            description,
            tags,
            user: this.currentUser.email,
            timestamp: new Date().toISOString()
        };

        this.data.transactions.push(transaction);
        this.saveData();
        
        document.getElementById('transactionForm').reset();
        this.setTodayDate();
        
        this.loadAccounts();
        this.loadTransactions();
        this.loadMonthlyAnalysis();
        this.loadCharts();
        this.loadBudgets();
        this.showAlert('Transação registrada com sucesso!', 'success');
    }

    loadTransactions() {
        const userTransactions = this.data.transactions
            .filter(t => t.user === this.currentUser.email)
            .sort((a, b) => new Date(b.date) - new Date(a.date));

        this.renderTransactions(userTransactions);
    }

    renderTransactions(transactions) {
        const tbody = document.getElementById('transactionsTableBody');
        tbody.innerHTML = '';

        if (transactions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #666;">Nenhuma transação encontrada</td></tr>';
            return;
        }

        transactions.forEach(transaction => {
            const row = this.createTransactionRow(transaction);
            tbody.appendChild(row);
        });
    }

    createTransactionRow(transaction) {
        const row = document.createElement('tr');
        
        const formattedDate = new Date(transaction.date).toLocaleDateString('pt-BR');
        const formattedValue = this.formatCurrency(transaction.value);
        
        row.innerHTML = `
            <td>${formattedDate}</td>
            <td>${transaction.description}</td>
            <td>${this.getCategoryLabel(transaction.category)}</td>
            <td>${transaction.account}</td>
            <td><span class="transaction-type ${transaction.type}">${transaction.type}</span></td>
            <td><span class="transaction-value ${transaction.type}">R$ ${formattedValue}</span></td>
            <td>
                <button class="btn-delete" onclick="app.deleteTransaction('${transaction.id}')">
                    Excluir
                </button>
            </td>
        `;
        
        return row;
    }

    deleteTransaction(transactionId) {
        if (confirm('Tem certeza que deseja excluir esta transação?')) {
            this.data.transactions = this.data.transactions.filter(t => t.id !== transactionId);
            this.saveData();
            this.loadAccounts();
            this.loadTransactions();
            this.showAlert('Transação excluída com sucesso!', 'success');
        }
    }

    getCategoryLabel(category) {
        const labels = {
            'alimentacao': 'Alimentação',
            'transporte': 'Transporte',
            'lazer': 'Lazer',
            'saude': 'Saúde',
            'educacao': 'Educação',
            'casa': 'Casa',
            'trabalho': 'Trabalho',
            'investimento': 'Investimento',
            'outros': 'Outros'
        };
        return labels[category] || category;
    }

    // Filtros
    filterTransactions() {
        const type = document.getElementById('filterType').value;
        const category = document.getElementById('filterCategory').value;
        const account = document.getElementById('filterAccount').value;
        const dateFrom = document.getElementById('filterDateFrom').value;
        const dateTo = document.getElementById('filterDateTo').value;

        let userTransactions = this.data.transactions
            .filter(t => t.user === this.currentUser.email);

        if (type) {
            userTransactions = userTransactions.filter(t => t.type === type);
        }

        if (category) {
            userTransactions = userTransactions.filter(t => t.category === category);
        }

        if (account) {
            userTransactions = userTransactions.filter(t => t.account === account);
        }

        if (dateFrom) {
            userTransactions = userTransactions.filter(t => t.date >= dateFrom);
        }

        if (dateTo) {
            userTransactions = userTransactions.filter(t => t.date <= dateTo);
        }

        userTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        this.renderTransactions(userTransactions);
    }

    clearFilters() {
        document.getElementById('filterType').value = '';
        document.getElementById('filterCategory').value = '';
        document.getElementById('filterAccount').value = '';
        document.getElementById('filterDateFrom').value = '';
        document.getElementById('filterDateTo').value = '';
        this.loadTransactions();
    }

    // Exportação CSV
    exportToCSV() {
        const userTransactions = this.data.transactions
            .filter(t => t.user === this.currentUser.email)
            .sort((a, b) => new Date(a.date) - new Date(b.date));

        if (userTransactions.length === 0) {
            this.showAlert('Não há transações para exportar.', 'info');
            return;
        }

        const headers = ['Data', 'Descrição', 'Categoria', 'Conta', 'Tipo', 'Valor'];
        const csvContent = [
            headers.join(','),
            ...userTransactions.map(t => [
                t.date,
                `"${t.description}"`,
                this.getCategoryLabel(t.category),
                t.account,
                t.type,
                t.value
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `transacoes_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            this.showAlert('Dados exportados com sucesso!', 'success');
        } else {
            this.showAlert('Erro ao exportar dados.', 'error');
        }
    }

    // Utilitários
    formatCurrency(value) {
        return Math.abs(value).toFixed(2).replace('.', ',');
    }

    showAlert(message, type = 'info') {
        // Remove alertas existentes
        const existingAlerts = document.querySelectorAll('.alert');
        existingAlerts.forEach(alert => alert.remove());

        const alertDiv = document.createElement('div');
        alertDiv.className = `alert ${type}`;
        alertDiv.textContent = message;

        // Adiciona o alerta no topo da página atual
        if (this.currentPage === 'login' || this.currentPage === 'register') {
            const loginCard = document.querySelector('.login-card form');
            loginCard.parentNode.insertBefore(alertDiv, loginCard);
        } else {
            const dashboardContainer = document.querySelector('.dashboard-container');
            dashboardContainer.insertBefore(alertDiv, dashboardContainer.firstChild);
        }

        // Remove automaticamente após 5 segundos
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }

    // === ANÁLISE MENSAL ===
    loadMonthlyAnalysis() {
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();

        const monthlyTransactions = this.data.transactions.filter(t => {
            if (t.user !== this.currentUser.email) return false;
            const transactionDate = new Date(t.date);
            return transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear;
        });

        let totalIncome = 0;
        let totalExpenses = 0;

        monthlyTransactions.forEach(transaction => {
            if (transaction.type === 'entrada') {
                totalIncome += parseFloat(transaction.value);
            } else {
                totalExpenses += parseFloat(transaction.value);
            }
        });

        const balance = totalIncome - totalExpenses;

        document.getElementById('monthlyIncome').textContent = `R$ ${this.formatCurrency(totalIncome)}`;
        document.getElementById('monthlyExpenses').textContent = `R$ ${this.formatCurrency(totalExpenses)}`;
        
        const balanceElement = document.getElementById('monthlyBalance');
        balanceElement.textContent = `R$ ${this.formatCurrency(Math.abs(balance))}`;
        balanceElement.className = `analysis-value ${balance >= 0 ? 'positive' : 'negative'}`;
    }

    // === GRÁFICOS ===
    loadCharts() {
        this.loadCategoryChart();
        this.loadBalanceChart();
    }

    loadCategoryChart() {
        const userTransactions = this.data.transactions.filter(t => 
            t.user === this.currentUser.email && t.type === 'saida'
        );

        const categoryData = {};
        userTransactions.forEach(transaction => {
            const category = this.getCategoryLabel(transaction.category);
            categoryData[category] = (categoryData[category] || 0) + parseFloat(transaction.value);
        });

        const ctx = document.getElementById('categoryChart').getContext('2d');
        
        // Destruir gráfico existente se houver
        if (this.categoryChart) {
            this.categoryChart.destroy();
        }

        this.categoryChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(categoryData),
                datasets: [{
                    data: Object.values(categoryData),
                    backgroundColor: [
                        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
                        '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    loadBalanceChart() {
        const userTransactions = this.data.transactions
            .filter(t => t.user === this.currentUser.email)
            .sort((a, b) => new Date(a.date) - new Date(b.date));

        const balanceData = [];
        const labels = [];
        let runningBalance = 0;

        // Agregar por mês
        const monthlyData = {};
        userTransactions.forEach(transaction => {
            const date = new Date(transaction.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = 0;
            }
            
            if (transaction.type === 'entrada') {
                monthlyData[monthKey] += parseFloat(transaction.value);
            } else {
                monthlyData[monthKey] -= parseFloat(transaction.value);
            }
        });

        // Criar dados para o gráfico
        Object.keys(monthlyData).sort().forEach(monthKey => {
            runningBalance += monthlyData[monthKey];
            labels.push(monthKey);
            balanceData.push(runningBalance);
        });

        const ctx = document.getElementById('balanceChart').getContext('2d');
        
        // Destruir gráfico existente se houver
        if (this.balanceChart) {
            this.balanceChart.destroy();
        }

        this.balanceChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Saldo (R$)',
                    data: balanceData,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // === RELATÓRIOS PERSONALIZADOS ===
    generateCustomReport() {
        const startDate = document.getElementById('reportStartDate').value;
        const endDate = document.getElementById('reportEndDate').value;

        if (!startDate || !endDate) {
            this.showAlert('Por favor, selecione o período para o relatório.', 'error');
            return;
        }

        const filteredTransactions = this.data.transactions.filter(t => {
            if (t.user !== this.currentUser.email) return false;
            return t.date >= startDate && t.date <= endDate;
        });

        let totalIncome = 0;
        let totalExpenses = 0;

        filteredTransactions.forEach(transaction => {
            if (transaction.type === 'entrada') {
                totalIncome += parseFloat(transaction.value);
            } else {
                totalExpenses += parseFloat(transaction.value);
            }
        });

        const balance = totalIncome - totalExpenses;

        document.getElementById('reportIncome').textContent = `R$ ${this.formatCurrency(totalIncome)}`;
        document.getElementById('reportExpenses').textContent = `R$ ${this.formatCurrency(totalExpenses)}`;
        
        const reportBalanceElement = document.getElementById('reportBalance');
        reportBalanceElement.textContent = `R$ ${this.formatCurrency(Math.abs(balance))}`;
        reportBalanceElement.className = balance >= 0 ? 'positive' : 'negative';

        document.getElementById('customReportResults').classList.remove('hidden');
        this.showAlert('Relatório gerado com sucesso!', 'success');
    }

    // === SISTEMA DE ORÇAMENTOS ===
    showAddBudgetModal() {
        document.getElementById('addBudgetModal').classList.remove('hidden');
    }

    hideAddBudgetModal() {
        document.getElementById('addBudgetModal').classList.add('hidden');
        document.getElementById('addBudgetForm').reset();
    }

    handleAddBudget(e) {
        e.preventDefault();
        
        const category = document.getElementById('budgetCategory').value;
        const limit = parseFloat(document.getElementById('budgetLimit').value);

        // Verificar se já existe orçamento para esta categoria
        const existingBudget = this.data.budgets.find(budget => 
            budget.user === this.currentUser.email && budget.category === category
        );

        if (existingBudget) {
            this.showAlert('Já existe um orçamento para esta categoria.', 'error');
            return;
        }

        const newBudget = {
            id: Date.now().toString(),
            category,
            limit,
            user: this.currentUser.email,
            createdAt: new Date().toISOString()
        };

        this.data.budgets.push(newBudget);
        this.saveData();
        
        this.hideAddBudgetModal();
        this.loadBudgets();
        this.showAlert('Orçamento definido com sucesso!', 'success');
    }

    loadBudgets() {
        const userBudgets = this.data.budgets.filter(budget => budget.user === this.currentUser.email);
        const budgetsGrid = document.getElementById('budgetsGrid');
        
        budgetsGrid.innerHTML = '';

        if (userBudgets.length === 0) {
            budgetsGrid.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1 / -1;">Nenhum orçamento definido. Clique em "Definir Orçamento" para começar.</p>';
            return;
        }

        userBudgets.forEach(budget => {
            const budgetCard = this.createBudgetCard(budget);
            budgetsGrid.appendChild(budgetCard);
        });
    }

    createBudgetCard(budget) {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        // Calcular gastos da categoria no mês atual
        const monthlyExpenses = this.data.transactions
            .filter(t => {
                if (t.user !== this.currentUser.email || t.type !== 'saida' || t.category !== budget.category) return false;
                const transactionDate = new Date(t.date);
                return transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear;
            })
            .reduce((total, transaction) => total + parseFloat(transaction.value), 0);

        const percentage = (monthlyExpenses / budget.limit) * 100;
        let cardClass = '';
        let spentClass = 'normal';
        let progressClass = '';

        if (percentage >= 100) {
            cardClass = 'danger';
            spentClass = 'danger';
            progressClass = 'danger';
        } else if (percentage >= 80) {
            cardClass = 'warning';
            spentClass = 'warning';
            progressClass = 'warning';
        }

        const div = document.createElement('div');
        div.className = `budget-card ${cardClass}`;
        
        div.innerHTML = `
            <div class="budget-actions">
                <button class="btn-budget-delete" onclick="app.deleteBudget('${budget.id}')">
                    Excluir
                </button>
            </div>
            <h4>${this.getCategoryLabel(budget.category)}</h4>
            <div class="budget-info">
                <span class="budget-limit">Limite: R$ ${this.formatCurrency(budget.limit)}</span>
                <span class="budget-spent ${spentClass}">Gasto: R$ ${this.formatCurrency(monthlyExpenses)}</span>
            </div>
            <div class="budget-progress">
                <div class="budget-progress-bar ${progressClass}" style="width: ${Math.min(percentage, 100)}%"></div>
            </div>
            <div class="budget-percentage">${percentage.toFixed(1)}% do orçamento utilizado</div>
        `;
        
        return div;
    }

    deleteBudget(budgetId) {
        if (confirm('Tem certeza que deseja excluir este orçamento?')) {
            this.data.budgets = this.data.budgets.filter(budget => budget.id !== budgetId);
            this.saveData();
            this.loadBudgets();
            this.showAlert('Orçamento excluído com sucesso!', 'success');
        }
    }
}

// Inicializar aplicativo quando a página carregar
let app;

document.addEventListener('DOMContentLoaded', () => {
    app = new FinanceApp();
});