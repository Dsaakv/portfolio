document.addEventListener('DOMContentLoaded', () => {
    // --- State Variables ---
    const langBtns = document.querySelectorAll('.lang-btn');
    let currentLang = localStorage.getItem('preferred-lang') || 'no';

    // Set initial language default based on browser if not in localStorage
    if (!localStorage.getItem('preferred-lang')) {
        const browserLang = navigator.language || navigator.userLanguage;
        if (browserLang && (browserLang.startsWith('no') || browserLang.startsWith('nb') || browserLang.startsWith('nn'))) {
            currentLang = 'no';
        } else {
            currentLang = 'no'; // Defaulting to Norwegian
        }
    }

    // --- Theme State & Toggle Logic ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = themeToggleBtn ? themeToggleBtn.querySelector('i') : null;
    
    // Get stored theme or default to system preference
    let currentTheme = localStorage.getItem('preferred-theme');
    if (!currentTheme) {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        currentTheme = prefersDark ? 'dark' : 'light';
    }

    function applyTheme(theme) {
        // Add class to html/body to animate colors smoothly
        document.documentElement.classList.add('theme-transition');
        
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            if (themeIcon) {
                themeIcon.className = 'fa-regular fa-sun';
            }
        } else {
            document.documentElement.removeAttribute('data-theme');
            if (themeIcon) {
                themeIcon.className = 'fa-regular fa-moon';
            }
        }
        
        // Update accessibility label & translations dynamically
        if (themeToggleBtn) {
            themeToggleBtn.setAttribute(
                'aria-label', 
                currentLang === 'no' ? 
                    (theme === 'dark' ? 'Bytt til lyst tema' : 'Bytt til mørkt tema') :
                    (theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme')
            );
        }

        localStorage.setItem('preferred-theme', theme);
        currentTheme = theme;

        // Clean up transition class
        setTimeout(() => {
            document.documentElement.classList.remove('theme-transition');
        }, 300);
    }

    // Initialize Theme
    applyTheme(currentTheme);

    // Event listener for theme toggle
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            applyTheme(newTheme);
        });
    }

    // --- Task Widget State & Logic ---
    const taskForm = document.getElementById('widget-task-form');
    const taskInput = document.getElementById('widget-task-input');
    const taskCategory = document.getElementById('widget-task-category');
    const taskList = document.getElementById('widget-task-list');
    const progressCount = document.querySelector('.progress-count');
    const progressBar = document.querySelector('.progress-bar');

    let tasks = JSON.parse(localStorage.getItem('portfolio-tasks'));
    if (!tasks) {
        tasks = [
            { id: 1, textNo: "Lære CSS Grid", textEn: "Learn CSS Grid", category: "frontend", completed: true },
            { id: 2, textNo: "Sette opp Spring Boot API", textEn: "Set up Spring Boot API", category: "backend", completed: false },
            { id: 3, textNo: "Lese pensum i datateknologi", textEn: "Read datatechnology syllabus", category: "study", completed: false }
        ];
    }

    function saveTasks() {
        localStorage.setItem('portfolio-tasks', JSON.stringify(tasks));
    }

    function renderTasks() {
        if (!taskList) return;
        taskList.innerHTML = '';
        let completedCount = 0;

        tasks.forEach(task => {
            if (task.completed) completedCount++;

            const li = document.createElement('li');
            li.className = `widget-task-item ${task.completed ? 'completed' : ''}`;
            
            const text = currentLang === 'no' ? task.textNo : task.textEn;
            const categoryText = currentLang === 'no' ? 
                (task.category === 'frontend' ? 'Frontend' : task.category === 'backend' ? 'Backend' : 'Studie') :
                (task.category === 'frontend' ? 'Frontend' : task.category === 'backend' ? 'Backend' : 'Study');

            li.innerHTML = `
                <div class="widget-task-content">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
                    <span class="task-text">${text}</span>
                    <span class="task-badge badge-${task.category}">${categoryText}</span>
                </div>
                <button class="btn-task-delete" data-id="${task.id}" aria-label="Slett"><i class="fa-regular fa-trash-can"></i></button>
            `;
            taskList.appendChild(li);
        });

        // Update progress
        progressCount.textContent = `${completedCount}/${tasks.length}`;
        const percentage = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;
        progressBar.style.width = `${percentage}%`;

        // Bind events dynamically
        taskList.querySelectorAll('.task-checkbox').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const id = parseInt(e.target.getAttribute('data-id'));
                const task = tasks.find(t => t.id === id);
                if (task) {
                    task.completed = e.target.checked;
                    saveTasks();
                    renderTasks();
                }
            });
        });

        taskList.querySelectorAll('.btn-task-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                tasks = tasks.filter(t => t.id !== id);
                saveTasks();
                renderTasks();
            });
        });
    }

    // --- Guestbook Widget State & Logic ---
    const guestbookForm = document.getElementById('widget-guestbook-form');
    const guestbookNameInput = document.getElementById('guestbook-name-input');
    const guestbookMsgInput = document.getElementById('guestbook-msg-input');
    const guestbookGrid = document.getElementById('guestbook-messages-grid');

    let guestbookMessages = JSON.parse(localStorage.getItem('portfolio-guestbook-messages')) || [];
    // Array tracking the message IDs created *specifically by this client*
    let myMessageIds = JSON.parse(localStorage.getItem('portfolio-my-message-ids')) || [];

    // Purge only the specific original mock messages (by ID) from browser cache if present
    if (guestbookMessages.some(m => m.id === 1 || m.id === 2)) {
        guestbookMessages = guestbookMessages.filter(m => m.id !== 1 && m.id !== 2);
        localStorage.setItem('portfolio-guestbook-messages', JSON.stringify(guestbookMessages));
    }

    function saveGuestbookMessages() {
        localStorage.setItem('portfolio-guestbook-messages', JSON.stringify(guestbookMessages));
    }

    function renderGuestbookMessages() {
        if (!guestbookGrid) return;
        guestbookGrid.innerHTML = '';

        if (guestbookMessages.length === 0) {
            const emptyMsg = document.createElement('div');
            emptyMsg.className = 'guestbook-empty';
            emptyMsg.setAttribute('data-no', 'Ingen meldinger i databasen ennå. Bli den første til å skrive en!');
            emptyMsg.setAttribute('data-en', 'No messages in the database yet. Be the first to write one!');
            emptyMsg.innerHTML = currentLang === 'no' ? 
                'Ingen meldinger i databasen ennå. Bli den første til å skrive en!' : 
                'No messages in the database yet. Be the first to write one!';
            guestbookGrid.appendChild(emptyMsg);
            return;
        }

        guestbookMessages.forEach(msg => {
            const item = document.createElement('div');
            item.className = 'guestbook-item';
            
            // Only show delete button if this specific browser created the message
            const isAuthor = myMessageIds.includes(msg.id);
            const deleteBtnHtml = isAuthor ? 
                `<button class="btn-msg-delete" data-id="${msg.id}" aria-label="Slett"><i class="fa-regular fa-trash-can"></i></button>` : 
                '';

            item.innerHTML = `
                <div class="guestbook-item-header">
                    <span class="guestbook-sender">${msg.name}</span>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span class="guestbook-time">${msg.time}</span>
                        ${deleteBtnHtml}
                    </div>
                </div>
                <p class="guestbook-text">${msg.message}</p>
            `;
            guestbookGrid.appendChild(item);
        });

        // Scroll to the bottom of the message log
        guestbookGrid.scrollTop = guestbookGrid.scrollHeight;

        // Bind delete events dynamically
        guestbookGrid.querySelectorAll('.btn-msg-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                guestbookMessages = guestbookMessages.filter(m => m.id !== id);
                myMessageIds = myMessageIds.filter(mid => mid !== id);
                
                saveGuestbookMessages();
                localStorage.setItem('portfolio-my-message-ids', JSON.stringify(myMessageIds));
                renderGuestbookMessages();
            });
        });
    }

    // --- Translation Logic ---
    function translatePage(lang) {
        document.querySelectorAll('[data-en]').forEach(el => {
            const translation = el.getAttribute(`data-${lang}`);
            if (translation !== null) {
                el.innerHTML = translation;
            }
        });

        // Update document title dynamically
        if (lang === 'no') {
            document.title = "Dennis Aakvik | Portefølje";
        } else {
            document.title = "Dennis Aakvik | Portfolio";
        }

        // Update active class on selector buttons
        langBtns.forEach(btn => {
            if (btn.getAttribute('data-lang') === lang) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Set HTML lang attribute
        document.documentElement.setAttribute('lang', lang === 'no' ? 'no' : 'en');
        
        // Update theme toggle accessibility label
        if (themeToggleBtn) {
            themeToggleBtn.setAttribute(
                'aria-label', 
                lang === 'no' ? 
                    (currentTheme === 'dark' ? 'Bytt til lyst tema' : 'Bytt til mørkt tema') :
                    (currentTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme')
            );
        }
        
        // Save choice
        localStorage.setItem('preferred-lang', lang);
        currentLang = lang;

        // Sync lists
        renderTasks();
        renderGuestbookMessages();
        renderTransactions();
    }

    // Bind event listeners to language switcher buttons
    langBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const selectedLang = btn.getAttribute('data-lang');
            if (selectedLang !== currentLang) {
                translatePage(selectedLang);
            }
        });
    });

    // --- Mobile Menu Toggle ---
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNav = document.querySelector('.mobile-nav');
    const mobileMenuIcon = mobileMenuBtn.querySelector('i');

    function toggleMobileMenu() {
        mobileNav.classList.toggle('active');
        if (mobileNav.classList.contains('active')) {
            mobileMenuIcon.className = 'fa-solid fa-xmark';
        } else {
            mobileMenuIcon.className = 'fa-solid fa-bars-staggered';
        }
    }

    mobileMenuBtn.addEventListener('click', toggleMobileMenu);

    const mobileLinks = mobileNav.querySelectorAll('a');
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileNav.classList.remove('active');
            mobileMenuIcon.className = 'fa-solid fa-bars-staggered';
        });
    });

    // --- Form Submissions ---
    if (taskForm) {
        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = taskInput.value.trim();
            if (!text) return;

            const newTask = {
                id: Date.now(),
                textNo: text,
                textEn: text,
                category: taskCategory.value,
                completed: false
            };

            tasks.push(newTask);
            saveTasks();
            renderTasks();
            taskInput.value = '';
        });
    }

    if (guestbookForm) {
        guestbookForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = guestbookNameInput.value.trim();
            const message = guestbookMsgInput.value.trim();
            if (!name || !message) return;

            const now = new Date();
            const timeString = now.toLocaleString(currentLang === 'no' ? 'no-NO' : 'en-US', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            const newMsg = {
                id: Date.now(),
                name: name,
                message: message,
                time: timeString
            };

            // Future integration with Spring Boot:
            // fetch('/api/messages', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(newMsg)
            // }).then(...)

            guestbookMessages.push(newMsg);
            myMessageIds.push(newMsg.id); // Mark this message as created by this user

            saveGuestbookMessages();
            localStorage.setItem('portfolio-my-message-ids', JSON.stringify(myMessageIds));
            renderGuestbookMessages();
            
            guestbookNameInput.value = '';
            guestbookMsgInput.value = '';
        });
    }

    // --- Personal Expense & Budget Widget State & Logic ---
    const financeForm = document.getElementById('widget-finance-form');
    const financeDescInput = document.getElementById('finance-desc-input');
    const financeAmountInput = document.getElementById('finance-amount-input');
    const financeTypeSelect = document.getElementById('finance-type-select');
    const financeCategorySelect = document.getElementById('finance-category-select');
    const transactionList = document.getElementById('widget-transaction-list');
    
    const balanceVal = document.getElementById('finance-balance');
    const incomeVal = document.getElementById('finance-income');
    const expenseVal = document.getElementById('finance-expense');
    const financeProgressPct = document.querySelector('.finance-progress-pct');
    const financeProgressBar = document.querySelector('.finance-progress-bar');

    let transactions = JSON.parse(localStorage.getItem('portfolio-transactions'));
    if (!transactions) {
        transactions = [
            { id: 1, descNo: "Stipend", descEn: "Student Loan", amount: 9500, type: "income", category: "salary" },
            { id: 2, descNo: "Husleie", descEn: "Rent", amount: 5200, type: "expense", category: "living" },
            { id: 3, descNo: "Matvarer", descEn: "Groceries", amount: 1200, type: "expense", category: "food" }
        ];
    }

    function saveTransactions() {
        localStorage.setItem('portfolio-transactions', JSON.stringify(transactions));
    }

    function renderTransactions() {
        if (!transactionList) return;
        transactionList.innerHTML = '';

        let totalIncome = 0;
        let totalExpense = 0;

        transactions.forEach(t => {
            if (t.type === 'income') {
                totalIncome += t.amount;
            } else {
                totalExpense += t.amount;
            }

            const li = document.createElement('li');
            li.className = 'transaction-item';
            
            const descText = currentLang === 'no' ? t.descNo : t.descEn;
            const categoryText = currentLang === 'no' ? 
                (t.category === 'salary' ? 'Lønn' : t.category === 'food' ? 'Mat' : t.category === 'living' ? 'Bolig' : 'Fritid') :
                (t.category === 'salary' ? 'Salary' : t.category === 'food' ? 'Food' : t.category === 'living' ? 'Living' : 'Fun');

            const isIncome = t.type === 'income';
            const sign = isIncome ? '+' : '-';
            const amountClass = isIncome ? 'plus' : 'minus';
            const badgeClass = isIncome ? 'badge-income' : 'badge-expense';

            li.innerHTML = `
                <div class="transaction-content">
                    <span class="transaction-badge ${badgeClass}">${categoryText}</span>
                    <span class="transaction-text">${descText}</span>
                </div>
                <span class="transaction-amount ${amountClass}">${sign}${t.amount} kr</span>
                <button class="btn-task-delete" data-id="${t.id}" aria-label="Slett"><i class="fa-regular fa-trash-can"></i></button>
            `;
            transactionList.appendChild(li);
        });

        // Update balances
        const netBalance = totalIncome - totalExpense;
        const balanceSign = netBalance < 0 ? '-' : '';
        const balanceAbs = Math.abs(netBalance);

        if (balanceVal) balanceVal.textContent = `${balanceSign}${balanceAbs} kr`;
        if (incomeVal) incomeVal.textContent = `+${totalIncome} kr`;
        if (expenseVal) expenseVal.textContent = `-${totalExpense} kr`;

        // Update progress bar
        const pct = totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : (totalExpense > 0 ? 100 : 0);
        if (financeProgressPct) financeProgressPct.textContent = `${pct}%`;
        
        if (financeProgressBar) {
            const cappedPct = Math.min(pct, 100);
            financeProgressBar.style.width = `${cappedPct}%`;
            
            // Warning style if over budget
            if (pct > 100) {
                financeProgressBar.style.backgroundColor = '#d32f2f';
            } else {
                financeProgressBar.style.backgroundColor = 'var(--accent)';
            }
        }

        // Bind delete events
        transactionList.querySelectorAll('.btn-task-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                transactions = transactions.filter(t => t.id !== id);
                saveTransactions();
                renderTransactions();
            });
        });
    }

    if (financeForm) {
        financeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const desc = financeDescInput.value.trim();
            const amount = parseFloat(financeAmountInput.value);
            const type = financeTypeSelect.value;
            const category = financeCategorySelect.value;

            if (!desc || isNaN(amount) || amount <= 0) return;

            const newTransaction = {
                id: Date.now(),
                descNo: desc,
                descEn: desc,
                amount: amount,
                type: type,
                category: category
            };

            transactions.push(newTransaction);
            saveTransactions();
            renderTransactions();

            financeDescInput.value = '';
            financeAmountInput.value = '';
        });
    }

    // --- Initial Run ---
    translatePage(currentLang);
});
