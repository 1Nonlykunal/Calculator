// Midnight Glass Calculator JavaScript
class Calculator {
    constructor() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operation = null;
        this.shouldResetDisplay = false;
        this.history = [];
        this.maxHistoryItems = 5;
        
        this.initializeElements();
        this.initializeEventListeners();
        this.loadHistory();
        this.loadTheme();
    }

    initializeElements() {
        // Display elements
        this.inputDisplay = document.getElementById('inputDisplay');
        this.operationDisplay = document.getElementById('operationDisplay');
        this.display = document.querySelector('.display');
        
        // Button elements
        this.numberButtons = document.querySelectorAll('[data-number]');
        this.operatorButtons = document.querySelectorAll('[data-operator]');
        this.actionButtons = document.querySelectorAll('[data-action]');
        
        // Theme and history elements
        this.themeToggle = document.getElementById('themeToggle');
        this.historyToggle = document.getElementById('historyToggle');
        this.historySidebar = document.getElementById('historySidebar');
        this.historyList = document.getElementById('historyList');
        this.clearHistoryBtn = document.getElementById('clearHistory');
        this.closeHistoryBtn = document.getElementById('closeHistory');
    }

    initializeEventListeners() {
        // Number buttons
        this.numberButtons.forEach(button => {
            button.addEventListener('click', () => {
                const number = button.dataset.number;
                this.handleNumber(number);
            });
        });

        // Operator buttons
        this.operatorButtons.forEach(button => {
            button.addEventListener('click', () => {
                const operator = button.dataset.operator;
                this.handleOperator(operator);
            });
        });

        // Action buttons
        this.actionButtons.forEach(button => {
            button.addEventListener('click', () => {
                const action = button.dataset.action;
                this.handleAction(action);
            });
        });

        // Theme toggle
        this.themeToggle.addEventListener('click', () => {
            this.toggleTheme();
        });

        // History toggle
        this.historyToggle.addEventListener('click', () => {
            this.toggleHistory();
        });

        // Clear history
        this.clearHistoryBtn.addEventListener('click', () => {
            this.clearHistory();
        });

        // Close history
        this.closeHistoryBtn.addEventListener('click', () => {
            this.toggleHistory();
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });

        // History item clicks
        this.historyList.addEventListener('click', (e) => {
            if (e.target.closest('.history-item')) {
                this.loadFromHistory(e.target.closest('.history-item'));
            }
        });
    }

    handleNumber(number) {
        if (this.shouldResetDisplay) {
            this.currentInput = '0';
            this.shouldResetDisplay = false;
        }

        if (number === '.') {
            if (!this.currentInput.includes('.')) {
                this.currentInput += '.';
            }
        } else {
            if (this.currentInput === '0') {
                this.currentInput = number;
            } else if (this.currentInput.length < 12) {
                this.currentInput += number;
            }
        }

        this.updateDisplay();
    }

    handleOperator(operator) {
        if (this.operation !== null && !this.shouldResetDisplay) {
            this.calculate();
        }

        this.previousInput = this.currentInput;
        this.operation = operator;
        this.shouldResetDisplay = true;
        this.updateOperationDisplay();
    }

    handleAction(action) {
        switch (action) {
            case 'clear':
                this.clear();
                break;
            case 'delete':
                this.delete();
                break;
            case 'equals':
                this.calculate();
                break;
            case 'percent':
                this.percentage();
                break;
            case 'toggle-sign':
                this.toggleSign();
                break;
        }
    }

    clear() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operation = null;
        this.shouldResetDisplay = false;
        this.updateDisplay();
        this.updateOperationDisplay();
        this.removeErrorState();
    }

    delete() {
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
        this.updateDisplay();
    }

    calculate() {
        if (this.operation === null || this.previousInput === '') return;

        const prev = parseFloat(this.previousInput);
        const current = parseFloat(this.currentInput);
        let result;

        try {
            switch (this.operation) {
                case '+':
                    result = prev + current;
                    break;
                case '-':
                    result = prev - current;
                    break;
                case '*':
                    result = prev * current;
                    break;
                case '/':
                    if (current === 0) {
                        throw new Error('Division by zero');
                    }
                    result = prev / current;
                    break;
                default:
                    return;
            }

            // Add to history
            const expression = `${this.previousInput} ${this.getOperatorSymbol(this.operation)} ${this.currentInput}`;
            this.addToHistory(expression, result);

            // Handle very large or very small numbers
            if (Math.abs(result) > 999999999999) {
                result = result.toExponential(6);
            } else if (Math.abs(result) < 0.000001 && result !== 0) {
                result = result.toExponential(6);
            } else {
                result = Math.round(result * 100000000) / 100000000;
            }

            this.currentInput = result.toString();
            this.previousInput = '';
            this.operation = null;
            this.shouldResetDisplay = true;
            this.updateDisplay();
            this.updateOperationDisplay();
            this.removeErrorState();

        } catch (error) {
            this.showError('Error');
        }
    }

    percentage() {
        const value = parseFloat(this.currentInput);
        this.currentInput = (value / 100).toString();
        this.updateDisplay();
    }

    toggleSign() {
        const value = parseFloat(this.currentInput);
        this.currentInput = (-value).toString();
        this.updateDisplay();
    }

    handleKeyboard(e) {
        // Prevent default for calculator keys
        if (e.key.match(/[0-9+\-*/.=]|Enter|Escape|Backspace|Delete|%/)) {
            e.preventDefault();
        }

        // Numbers and decimal point
        if (e.key >= '0' && e.key <= '9') {
            this.handleNumber(e.key);
        } else if (e.key === '.') {
            this.handleNumber('.');
        }
        // Operators
        else if (e.key === '+') {
            this.handleOperator('+');
        } else if (e.key === '-') {
            this.handleOperator('-');
        } else if (e.key === '*') {
            this.handleOperator('*');
        } else if (e.key === '/') {
            this.handleOperator('/');
        }
        // Actions
        else if (e.key === 'Enter' || e.key === '=') {
            this.handleAction('equals');
        } else if (e.key === 'Escape') {
            // Close history if open, otherwise clear calculator
            if (this.historySidebar.classList.contains('active')) {
                this.toggleHistory();
            } else {
                this.handleAction('clear');
            }
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            this.handleAction('delete');
        } else if (e.key === '%') {
            this.handleAction('percent');
        }
    }

    updateDisplay() {
        this.inputDisplay.textContent = this.currentInput;
    }

    updateOperationDisplay() {
        if (this.operation && this.previousInput) {
            this.operationDisplay.textContent = `${this.previousInput} ${this.getOperatorSymbol(this.operation)}`;
        } else {
            this.operationDisplay.textContent = '';
        }
    }

    getOperatorSymbol(operator) {
        switch (operator) {
            case '+': return '+';
            case '-': return '-';
            case '*': return '×';
            case '/': return '÷';
            default: return operator;
        }
    }

    showError(message) {
        this.currentInput = message;
        this.updateDisplay();
        this.display.classList.add('error');
        setTimeout(() => {
            this.clear();
        }, 2000);
    }

    removeErrorState() {
        this.display.classList.remove('error');
    }

    // Theme Management
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('calculator-theme', newTheme);
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('calculator-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    // History Management
    toggleHistory() {
        this.historySidebar.classList.toggle('active');
    }

    addToHistory(expression, result) {
        const historyItem = {
            expression,
            result: result.toString(),
            timestamp: new Date().toISOString()
        };

        this.history.unshift(historyItem);
        if (this.history.length > this.maxHistoryItems) {
            this.history.pop();
        }

        this.saveHistory();
        this.renderHistory();
    }

    renderHistory() {
        this.historyList.innerHTML = '';
        
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<div class="no-history">No history yet</div>';
            return;
        }

        this.history.forEach((item, index) => {
            const historyElement = document.createElement('div');
            historyElement.className = 'history-item';
            historyElement.innerHTML = `
                <div class="history-expression">${item.expression}</div>
                <div class="history-result">= ${item.result}</div>
            `;
            this.historyList.appendChild(historyElement);
        });
    }

    loadFromHistory(historyElement) {
        const expression = historyElement.querySelector('.history-expression').textContent;
        const result = historyElement.querySelector('.history-result').textContent.replace('= ', '');
        
        // Parse the expression and set calculator state
        const parts = expression.split(' ');
        if (parts.length === 3) {
            this.previousInput = parts[0];
            this.operation = this.getOperatorFromSymbol(parts[1]);
            this.currentInput = result;
            this.shouldResetDisplay = true;
            this.updateDisplay();
            this.updateOperationDisplay();
        }
        
        this.toggleHistory();
    }

    getOperatorFromSymbol(symbol) {
        switch (symbol) {
            case '+': return '+';
            case '-': return '-';
            case '×': return '*';
            case '÷': return '/';
            default: return null;
        }
    }

    clearHistory() {
        this.history = [];
        this.saveHistory();
        this.renderHistory();
    }

    saveHistory() {
        localStorage.setItem('calculator-history', JSON.stringify(this.history));
    }

    loadHistory() {
        const savedHistory = localStorage.getItem('calculator-history');
        if (savedHistory) {
            this.history = JSON.parse(savedHistory);
            this.renderHistory();
        } else {
            this.renderHistory();
        }
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});
