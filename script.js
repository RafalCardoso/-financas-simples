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

        // Fechar modal clicando fora
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('addAccountModal');
            if (e.target === modal) {
                this.hideAddAccountModal();
            }
        });
    }

    // Gerenciamento de dados
    loadData() {
        const defaultData = {
            users: [],
            accounts: [],
            transactions: []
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

        const transaction = {
            id: Date.now().toString(),
            value,
            type,
            category,
            account,
            date,
            description,
            user: this.currentUser.email,
            timestamp: new Date().toISOString()
        };

        this.data.transactions.push(transaction);
        this.saveData();
        
        document.getElementById('transactionForm').reset();
        this.setTodayDate();
        
        this.loadAccounts();
        this.loadTransactions();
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
}

// Inicializar aplicativo quando a página carregar
let app;

document.addEventListener('DOMContentLoaded', () => {
    app = new FinanceApp();
});