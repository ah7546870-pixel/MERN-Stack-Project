const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');

/**
 * Generates rule-based financial insights for a user.
 * Designed so an AI provider (configured via AI_API_KEY) can augment these later.
 */
const generateFinancialInsights = async (userId) => {
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

  const [currentTransactions, prevTransactions, budgets, goals] = await Promise.all([
    Transaction.find({ user: userId, date: { $gte: currentMonthStart, $lte: now } }),
    Transaction.find({ user: userId, date: { $gte: prevMonthStart, $lte: prevMonthEnd } }),
    Budget.find({ user: userId, month: now.getMonth() + 1, year: now.getFullYear() }),
    SavingsGoal.find({ user: userId, status: 'active' }),
  ]);

  const insights = [];

  // 1. Income vs Expense & Savings Rate
  const currIncome = currentTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const currExpense = currentTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  if (currIncome > 0) {
    const savingsRate = Math.round(((currIncome - currExpense) / currIncome) * 100);
    if (savingsRate >= 20) {
      insights.push({
        id: 'savings-rate-good',
        type: 'positive',
        title: 'Strong Savings Rate',
        message: `You saved ${savingsRate}% of your income this month. Keep up the momentum!`,
      });
    } else if (savingsRate > 0) {
      insights.push({
        id: 'savings-rate-moderate',
        type: 'info',
        title: 'Savings Opportunity',
        message: `You saved ${savingsRate}% of your income this month. Aiming for 20%+ can accelerate your goals.`,
      });
    } else {
      insights.push({
        id: 'savings-rate-negative',
        type: 'warning',
        title: 'Expenses Exceed Income',
        message: 'Your expenses have exceeded your income this month. Review non-essential categories.',
      });
    }
  }

  // 2. Category-wise spending increase vs previous month
  const currByCategory = {};
  const prevByCategory = {};

  currentTransactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      currByCategory[t.category] = (currByCategory[t.category] || 0) + t.amount;
    });

  prevTransactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      prevByCategory[t.category] = (prevByCategory[t.category] || 0) + t.amount;
    });

  let highestIncreaseCat = null;
  let highestIncreasePct = 0;

  Object.keys(currByCategory).forEach((cat) => {
    const prevVal = prevByCategory[cat] || 0;
    if (prevVal > 0) {
      const pctChange = Math.round(((currByCategory[cat] - prevVal) / prevVal) * 100);
      if (pctChange >= 15 && pctChange > highestIncreasePct) {
        highestIncreasePct = pctChange;
        highestIncreaseCat = cat;
      }
    }
  });

  if (highestIncreaseCat) {
    insights.push({
      id: `increase-${highestIncreaseCat}`,
      type: 'warning',
      title: `${highestIncreaseCat} Spending Up`,
      message: `Your ${highestIncreaseCat.toLowerCase()} expenses increased by ${highestIncreasePct}% compared to last month.`,
    });
  }

  // 3. Budget utilization warnings
  budgets.forEach((budget) => {
    const spent = budget.isOverall
      ? currExpense
      : currByCategory[budget.category] || 0;
    const pct = Math.round((spent / budget.amount) * 100);

    if (pct >= 100) {
      insights.push({
        id: `budget-exceeded-${budget.category}`,
        type: 'danger',
        title: `${budget.category} Budget Exceeded`,
        message: `You have used ${pct}% of your monthly ${budget.category.toLowerCase()} budget.`,
      });
    } else if (pct >= 80) {
      insights.push({
        id: `budget-warning-${budget.category}`,
        type: 'warning',
        title: `${budget.category} Budget Alert`,
        message: `You have used ${pct}% of your monthly ${budget.category.toLowerCase()} budget.`,
      });
    }
  });

  // 4. Top spending category recommendation
  const sortedCategories = Object.entries(currByCategory).sort((a, b) => b[1] - a[1]);
  if (sortedCategories.length > 0 && insights.length < 4) {
    const [topCat] = sortedCategories[0];
    insights.push({
      id: 'top-category-tip',
      type: 'tip',
      title: 'Spending Recommendation',
      message: `${topCat} is your highest expense category this month. Reducing discretionary ${topCat.toLowerCase()} costs could boost your savings.`,
    });
  }

  // 5. Active savings goal nudge
  if (goals.length > 0 && insights.length < 5) {
    const nextGoal = goals[0];
    const remaining = Math.max(0, nextGoal.targetAmount - nextGoal.currentAmount);
    if (remaining > 0) {
      const pct = Math.round((nextGoal.currentAmount / nextGoal.targetAmount) * 100);
      insights.push({
        id: `goal-${nextGoal._id}`,
        type: 'info',
        title: `Goal Progress: ${nextGoal.name}`,
        message: `You're ${pct}% of the way to "${nextGoal.name}".`,
      });
    }
  }

  if (insights.length === 0) {
    insights.push({
      id: 'getting-started',
      type: 'info',
      title: 'Welcome to FinWise Insights',
      message: 'Add income, expenses, and monthly budgets to unlock personalized spending insights.',
    });
  }

  return insights.slice(0, 5);
};

module.exports = { generateFinancialInsights };
