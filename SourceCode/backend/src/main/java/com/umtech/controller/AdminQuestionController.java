package com.umtech.controller;

import com.umtech.dto.AnswerRequest;
import com.umtech.dto.PageResponse;
import com.umtech.dto.QuestionDto;
import com.umtech.security.AuthenticatedUser;
import com.umtech.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Admin panel tab "Messages": answer customer questions. */
@RestController
@RequestMapping("/api/admin/questions")
@PreAuthorize("hasRole('ADMIN')")
public class AdminQuestionController {

    private final QuestionService questionService;

    public AdminQuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    /** GET /api/admin/questions?filter=UNANSWERED|ANSWERED|ALL */
    @GetMapping
    public PageResponse<QuestionDto> list(@RequestParam(defaultValue = "UNANSWERED") QuestionService.Filter filter,
                                          @RequestParam(defaultValue = "0") int page,
                                          @RequestParam(defaultValue = "20") int size) {
        return questionService.findForAdmin(filter, page, size);
    }

    @PutMapping("/{id}/answer")
    public QuestionDto answer(@AuthenticationPrincipal AuthenticatedUser admin, @PathVariable Long id,
                              @Valid @RequestBody AnswerRequest request) {
        return questionService.answer(admin, id, request);
    }
}
