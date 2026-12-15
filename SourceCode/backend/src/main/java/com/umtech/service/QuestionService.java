package com.umtech.service;

import com.umtech.dto.AnswerRequest;
import com.umtech.dto.PageResponse;
import com.umtech.dto.QuestionDto;
import com.umtech.dto.QuestionRequest;
import com.umtech.entity.Product;
import com.umtech.entity.ProductQuestion;
import com.umtech.exception.ResourceNotFoundException;
import com.umtech.repository.ProductQuestionRepository;
import com.umtech.repository.ProductRepository;
import com.umtech.repository.UserRepository;
import com.umtech.security.AuthenticatedUser;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/** Customers ask questions about products; admins answer them. */
@Service
public class QuestionService {

    /** Filter for the admin "Messages" tab. */
    public enum Filter { UNANSWERED, ANSWERED, ALL }

    private final ProductQuestionRepository questionRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public QuestionService(ProductQuestionRepository questionRepository, ProductRepository productRepository,
                           UserRepository userRepository) {
        this.questionRepository = questionRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<QuestionDto> findForProduct(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product", productId);
        }
        return questionRepository.findByProductIdOrderByCreatedAtDescIdDesc(productId).stream()
                .map(QuestionDto::from).toList();
    }

    @Transactional
    public QuestionDto ask(AuthenticatedUser auth, Long productId, QuestionRequest request) {
        Product product = productRepository.findById(productId)
                .filter(Product::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        ProductQuestion question = new ProductQuestion();
        question.setProduct(product);
        question.setUser(userRepository.getReferenceById(auth.userId()));
        question.setQuestion(request.question().trim());
        return QuestionDto.from(questionRepository.save(question));
    }

    @Transactional(readOnly = true)
    public List<QuestionDto> findMine(AuthenticatedUser auth) {
        return questionRepository.findByUserIdOrderByCreatedAtDescIdDesc(auth.userId()).stream()
                .map(QuestionDto::from).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<QuestionDto> findForAdmin(Filter filter, int page, int size) {
        // Unanswered: oldest first (first come, first served). Otherwise newest first.
        Sort sort = filter == Filter.UNANSWERED
                ? Sort.by("createdAt", "id")
                : Sort.by(Sort.Direction.DESC, "createdAt", "id");
        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, 100), sort);
        Page<ProductQuestion> result = switch (filter) {
            case UNANSWERED -> questionRepository.findByAnswerIsNull(pageable);
            case ANSWERED -> questionRepository.findByAnswerIsNotNull(pageable);
            case ALL -> questionRepository.findAll(pageable);
        };
        return PageResponse.from(result.map(QuestionDto::from));
    }

    /** Saves the answer. Answering again replaces the earlier answer. */
    @Transactional
    public QuestionDto answer(AuthenticatedUser admin, Long questionId, AnswerRequest request) {
        ProductQuestion question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question", questionId));
        question.setAnswer(request.answer().trim());
        question.setAnsweredBy(userRepository.getReferenceById(admin.userId()));
        question.setAnsweredAt(LocalDateTime.now());
        return QuestionDto.from(question);
    }
}
