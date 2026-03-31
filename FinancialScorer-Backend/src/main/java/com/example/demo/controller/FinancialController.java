package com.example.demo.controller;

import com.example.demo.model.FinancialData;
import com.example.demo.repository.FinancialDataRepository;
import com.example.demo.service.AIScoringService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/finance")
public class FinancialController {

    @Autowired
    private FinancialDataRepository financialDataRepository;

    @Autowired
    private AIScoringService aiScoringService;

    @PostMapping("/calculate")
    public ResponseEntity<FinancialData> calculateScore(@RequestBody FinancialData data) {
        FinancialData scoredData = aiScoringService.analyzeAndScore(data);
        FinancialData savedData = financialDataRepository.save(scoredData);
        return ResponseEntity.ok(savedData);
    }

    @GetMapping("/history/{userId}")
    public ResponseEntity<List<FinancialData>> getHistory(@PathVariable Long userId) {
        return ResponseEntity.ok(financialDataRepository.findByUserIdOrderByCreatedAtDesc(userId));
    }
}
