document.addEventListener('DOMContentLoaded', () => {
    const foodDatabase = {
        'apple': { calories: 95, protein: 0.5, carbs: 25, fat: 0.3, vitaminC: 14, iron: 1 },
        'banana': { calories: 105, protein: 1.3, carbs: 27, fat: 0.4, vitaminC: 10, iron: 1 },
        'chicken breast': { calories: 165, protein: 31, carbs: 0, fat: 3.6, vitaminC: 0, iron: 5 },
        'broccoli': { calories: 55, protein: 3.7, carbs: 11, fat: 0.6, vitaminC: 135, iron: 4 },
        'milk': { calories: 103, protein: 8, carbs: 12, fat: 2.4, vitaminD: 25, calcium: 28 },
        'spinach': { calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, vitaminC: 28, iron: 15 },
        'egg': { calories: 78, protein: 6, carbs: 0.6, fat: 5, vitaminD: 11, iron: 5 },
        'rice': { calories: 205, protein: 4.3, carbs: 45, fat: 0.4, vitaminC: 0, iron: 2 },
    };

    const dailyRecommendations = {
        calories: 2000,
        protein: 50,
        carbs: 275,
        fat: 70,
        vitaminC: 75,
        vitaminD: 15,
        iron: 18,
        calcium: 1300
    };

    const screens = {
        login: document.getElementById('login-screen'),
        user: document.getElementById('user-dashboard'),
        admin: document.getElementById('admin-dashboard'),
    };

    const logFoodForm = document.getElementById('log-food-form');
    const foodNameInput = document.getElementById('food-name-input');
    const foodQuantityInput = document.getElementById('food-quantity-input');
    const foodOptionsDatalist = document.getElementById('food-options');
    const dailyLogListUl = document.querySelector('#daily-log-list ul');
    const nutrientBarsContainer = document.querySelector('.nutrient-bars');
    const recommendationContent = document.getElementById('recommendation-content');

    let dailyLog = JSON.parse(localStorage.getItem('userDailyLog')) || [];

    const switchScreen = (screenName) => {
        Object.values(screens).forEach(screen => screen.classList.remove('active'));
        screens[screenName].classList.add('active');
    };

    const populateDatalist = () => {
        foodOptionsDatalist.innerHTML = '';
        Object.keys(foodDatabase).forEach(foodName => {
            const option = document.createElement('option');
            option.value = foodName.charAt(0).toUpperCase() + foodName.slice(1);
            foodOptionsDatalist.appendChild(option);
        });
    };
    
    const renderDailyLog = () => {
        dailyLogListUl.innerHTML = '';
        if (dailyLog.length === 0) {
            dailyLogListUl.innerHTML = '<p>No food logged yet today.</p>';
            return;
        }
        dailyLog.forEach(log => {
            const li = document.createElement('li');
            li.textContent = `${log.quantity} x ${log.name}`;
            const infoSpan = document.createElement('span');
            infoSpan.textContent = `${log.nutrients.calories} kcal`;
            li.appendChild(infoSpan);
            dailyLogListUl.appendChild(li);
        });
    };

    const calculateTotals = () => {
        const totals = { calories: 0, protein: 0, carbs: 0, fat: 0, vitaminC: 0, vitaminD: 0, iron: 0, calcium: 0 };
        dailyLog.forEach(log => {
            for (const nutrient in totals) {
                if (log.nutrients[nutrient]) {
                    totals[nutrient] += log.nutrients[nutrient] * log.quantity;
                }
            }
        });
        return totals;
    };

    const renderNutrientSummary = () => {
        const totals = calculateTotals();
        nutrientBarsContainer.innerHTML = '';

        for (const nutrient in dailyRecommendations) {
            const value = totals[nutrient] || 0;
            const goal = dailyRecommendations[nutrient];
            const percentage = Math.min((value / goal) * 100, 100).toFixed(0);

            let statusClass = 'low';
            if (percentage >= 75) statusClass = 'good';
            if (percentage > 110) statusClass = 'high'; // For calories/fat
            
            const barHTML = `
                <div class="nutrient-bar">
                    <div class="nutrient-bar-label">
                        <span>${nutrient.charAt(0).toUpperCase() + nutrient.slice(1)}</span>
                        <span>${value.toFixed(0)} / ${goal}</span>
                    </div>
                    <div class="progress-container">
                        <div class="progress-fill ${statusClass}" style="width: ${percentage}%;">
                            ${percentage}%
                        </div>
                    </div>
                </div>
            `;
            nutrientBarsContainer.innerHTML += barHTML;
        }
    };
    
    const generateRecommendations = () => {
        const totals = calculateTotals();
        let recommendations = '';

        Object.keys(dailyRecommendations).forEach(nutrient => {
            const percentage = (totals[nutrient] / dailyRecommendations[nutrient]) * 100;
            if (percentage < 50) {
                 recommendations += `<p>You're low on <strong>${nutrient}</strong>! Try adding foods rich in it. For example: ${getFoodSuggestion(nutrient)} 🥗</p>`;
            }
        });

        if (recommendations === '') {
            recommendations = "<p>Great job! You're on track with your nutrients today. Keep it up! 💪</p>";
        }
        recommendationContent.innerHTML = recommendations;
    };

    const getFoodSuggestion = (nutrient) => {
        switch(nutrient) {
            case 'iron': return 'spinach or chicken breast';
            case 'vitaminD': return 'milk or eggs';
            case 'calcium': return 'milk or broccoli';
            case 'vitaminC': return 'an apple or broccoli';
            case 'protein': return 'chicken breast or an egg';
            default: return 'a variety of fruits and vegetables';
        }
    };
    
    const handleFoodLog = (e) => {
        e.preventDefault();
        const foodName = foodNameInput.value.trim().toLowerCase();
        const quantity = parseInt(foodQuantityInput.value, 10);

        if (foodDatabase[foodName] && quantity > 0) {
            dailyLog.push({
                name: foodName.charAt(0).toUpperCase() + foodName.slice(1),
                quantity: quantity,
                nutrients: foodDatabase[foodName]
            });
            localStorage.setItem('userDailyLog', JSON.stringify(dailyLog));
            updateDashboard();
            logFoodForm.reset();
            foodNameInput.focus();
        } else {
            alert('Please select a valid food from the list.');
        }
    };
    
    const updateDashboard = () => {
        renderDailyLog();
        renderNutrientSummary();
        generateRecommendations();
    };

    const logout = () => {
        if (confirm('Are you sure you want to logout? Today\'s log will be cleared.')) {
            dailyLog = [];
            localStorage.removeItem('userDailyLog');
            switchScreen('login');
        }
    };

    document.getElementById('login-as-user').addEventListener('click', () => {
        switchScreen('user');
        populateDatalist();
        updateDashboard();
    });
    
    document.getElementById('login-as-admin').addEventListener('click', () => {
        switchScreen('admin');
    });

    document.getElementById('logout-user').addEventListener('click', logout);
    document.getElementById('logout-admin').addEventListener('click', logout);

    logFoodForm.addEventListener('submit', handleFoodLog);
    
    document.getElementById('add-food-form').addEventListener('submit', (e) => {
        e.preventDefault();
        alert('This is a demo. In a real app, this would add the food to the database.');
        e.target.reset();
    });
});