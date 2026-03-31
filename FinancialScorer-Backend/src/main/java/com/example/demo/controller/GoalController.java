package com.example.demo.controller;

import com.example.demo.model.FinancialGoal;
import com.example.demo.repository.FinancialGoalRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
public class GoalController {

    @Autowired
    private FinancialGoalRepository goalRepository;

    @GetMapping("/{userId}")
    public ResponseEntity<List<FinancialGoal>> getGoals(@PathVariable Long userId) {
        return ResponseEntity.ok(goalRepository.findByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<FinancialGoal> createGoal(@RequestBody FinancialGoal goal) {
        return ResponseEntity.ok(goalRepository.save(goal));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoal(@PathVariable Long id) {
        goalRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
