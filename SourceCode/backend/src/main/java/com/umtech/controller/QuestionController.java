package com.umtech.controller;

import com.umtech.dto.QuestionDto;
import com.umtech.dto.QuestionRequest;
import com.umtech.security.AuthenticatedUser;
import com.umtech.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Product Q&A. Reading questions is public (GET /api/products/**);
 * asking needs a registered user (SecurityConfig: /api/** requires CUSTOMER or ADMIN).
 */
@RestController
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @GetMapping("/api/products/{productId}/questions")
    public List<QuestionDto> forProduct(@PathVariable Long productId) {
        return questionService.findForProduct(productId);
    }

    @PostMapping("/api/products/{productId}/questions")
    @ResponseStatus(HttpStatus.CREATED)
    public QuestionDto ask(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable Long productId,
                           @Valid @RequestBody QuestionRequest request) {
        return questionService.ask(user, productId, request);
    }

    @GetMapping("/api/questions/mine")
    public List<QuestionDto> mine(@AuthenticationPrincipal AuthenticatedUser user) {
        return questionService.findMine(user);
    }
}
