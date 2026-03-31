package com.example.demo.service;

import com.example.demo.model.FinancialData;
import org.springframework.stereotype.Service;

@Service
public class AIScoringService {

    public FinancialData analyzeAndScore(FinancialData data) {
        double salary = data.getSalary();
        double expenses = data.getExpenses();
        double savings = data.getSavings();
        double debts = data.getDebts();

        // Avoid division by zero
        if (salary <= 0) {
            data.setScore(0);
            data.setAiSuggestions("Please provide a valid salary to get an accurate score.");
            return data;
        }

        double savingsRate = (savings / salary) * 100;
        double expenseRate = (expenses / salary) * 100;
        double debtToIncome = (debts / salary) * 100;

        int score = 100;

        StringBuilder aiSuggestions = new StringBuilder();
        aiSuggestions.append("AI Financial Advisor Analysis:\n");

        // Savings analysis
        if (savingsRate >= 20) {
            aiSuggestions.append("- Excellent savings rate! You are saving ").append(String.format("%.1f", savingsRate)).append("% of your income.\n");
        } else if (savingsRate >= 10) {
            score -= 10;
            aiSuggestions.append("- Your savings rate is ").append(String.format("%.1f", savingsRate)).append("%. Try to increase it to at least 20% for better financial security.\n");
        } else {
            score -= 25;
            aiSuggestions.append("- Critical: Your savings rate is very low (").append(String.format("%.1f", savingsRate)).append("%). Cut down non-essential expenses immediately to build an emergency fund.\n");
        }

        // Debt analysis
        if (debtToIncome == 0) {
            aiSuggestions.append("- Great job staying debt-free! This gives you immense financial freedom.\n");
        } else if (debtToIncome < 30) {
            score -= 10;
            aiSuggestions.append("- Your debt-to-income ratio is manageable (").append(String.format("%.1f", debtToIncome)).append("%). Focus on paying off high-interest debts first.\n");
        } else {
            score -= 30;
            aiSuggestions.append("- Warning: High debt-to-income ratio (").append(String.format("%.1f", debtToIncome)).append("%). Consider debt consolidation and prioritize debt repayment over extra savings.\n");
        }

        // Expense analysis
        if (expenseRate > 80) {
            score -= 20;
            aiSuggestions.append("- High spending! You are spending ").append(String.format("%.1f", expenseRate)).append("% of your income. Create a strict budget and follow the 50/30/20 rule.\n");
        } else if (expenseRate > 60) {
            score -= 5;
            aiSuggestions.append("- Your expenses are moderate. Review your monthly subscriptions to see where you can save a bit more.\n");
        }

        // Final score rounding
        if (score < 0) score = 0;
        if (score > 100) score = 100;

        data.setScore(score);
        
        // Final encouraging note
        if (score >= 80) {
            aiSuggestions.append("\nOverall Verdict: You have an excellent financial discipline. Keep investing your surplus!");
        } else if (score >= 50) {
            aiSuggestions.append("\nOverall Verdict: You're doing okay, but there's room for improvement. Stick to the suggestions above.");
        } else {
            aiSuggestions.append("\nOverall Verdict: Your finances need immediate attention. Start by eliminating debt and creating an emergency fund.");
        }
        
        data.setAiSuggestions(aiSuggestions.toString());

        return data;
    }
}
