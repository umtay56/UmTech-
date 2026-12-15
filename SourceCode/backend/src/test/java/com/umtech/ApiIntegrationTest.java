package com.umtech;

import com.jayway.jsonpath.JsonPath;
import com.umtech.entity.MovementType;
import com.umtech.entity.Product;
import com.umtech.entity.Role;
import com.umtech.entity.User;
import com.umtech.repository.ProductRepository;
import com.umtech.repository.StockMovementRepository;
import com.umtech.repository.UserRepository;
import com.umtech.security.AuthenticatedUser;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end API tests against the local ecommdb database.
 * Each test runs in a transaction that is rolled back, so the database is left unchanged.
 * Users are injected as already-authenticated principals (no real Firebase token needed).
 */
@SpringBootTest
@Transactional
class ApiIntegrationTest {

    @Autowired WebApplicationContext context;
    @Autowired UserRepository userRepository;
    @Autowired ProductRepository productRepository;
    @Autowired StockMovementRepository stockMovementRepository;
    @Autowired EntityManager entityManager;

    MockMvc mvc;
    User customer;
    User otherCustomer;
    User admin;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        customer = saveUser("test-uid-customer", "customer@test.local", "Ahmet Yilmaz", Role.CUSTOMER);
        otherCustomer = saveUser("test-uid-other", "other@test.local", "Ayse Kaya", Role.CUSTOMER);
        admin = userRepository.findAll().stream().filter(u -> u.getRole() == Role.ADMIN).findFirst()
                .orElseThrow(() -> new IllegalStateException("Seed admin is missing"));
    }

    // ------------------------------------------------------------------ security

    @Test
    void anonymousUserCanBrowseButCannotOrder() throws Exception {
        mvc.perform(get("/api/products").param("size", "1")).andExpect(status().isOk());
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void customerCannotOpenAdminEndpoints() throws Exception {
        mvc.perform(get("/api/admin/products").with(as(customer))).andExpect(status().isForbidden());
        mvc.perform(get("/api/admin/questions").with(as(customer))).andExpect(status().isForbidden());
    }

    // ------------------------------------------------------------------ orders

    @Test
    void customerPlacesOrderStockDropsAndOrderAppearsInHistory() throws Exception {
        Product product = productWithStockAtLeast(3);
        int stockBefore = product.getStockQuantity();

        String body = mvc.perform(post("/api/orders").with(as(customer))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(orderJson(product.getId(), 2)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("CONFIRMED"))
                .andExpect(jsonPath("$.paymentStatus").value("PAID"))
                .andExpect(jsonPath("$.items[0].quantity").value(2))
                .andExpect(jsonPath("$.totalAmount").value(product.getPrice().multiply(BigDecimal.TWO).doubleValue()))
                .andReturn().getResponse().getContentAsString();
        String orderNumber = JsonPath.read(body, "$.orderNumber");

        assertThat(reload(product).getStockQuantity()).isEqualTo(stockBefore - 2);
        var lastMovement = stockMovementRepository.findByProductIdOrderByCreatedAtDescIdDesc(product.getId()).get(0);
        assertThat(lastMovement.getMovementType()).isEqualTo(MovementType.ORDER);
        assertThat(lastMovement.getQuantity()).isEqualTo(-2);

        mvc.perform(get("/api/orders").with(as(customer)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].orderNumber").value(orderNumber))
                .andExpect(jsonPath("$[0].createdAt").isNotEmpty());
    }

    @Test
    void orderIsRejectedWhenStockIsTooLow() throws Exception {
        Product product = productRepository.findAll().stream()
                .filter(p -> p.isActive() && p.getStockQuantity() < 50).findFirst().orElseThrow();
        int stockBefore = product.getStockQuantity();

        mvc.perform(post("/api/orders").with(as(customer)).contentType(MediaType.APPLICATION_JSON)
                        .content(orderJson(product.getId(), stockBefore + 1)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(containsString("Not enough stock")));

        assertThat(reload(product).getStockQuantity()).isEqualTo(stockBefore);
    }

    @Test
    void orderValidationErrorsAreReturnedPerField() throws Exception {
        mvc.perform(post("/api/orders").with(as(customer)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\": [], \"shippingAddress\": \"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.items").exists())
                .andExpect(jsonPath("$.fieldErrors.shippingAddress").exists());
    }

    @Test
    void customerCannotSeeSomeoneElsesOrderButAdminCan() throws Exception {
        Product product = productWithStockAtLeast(1);
        String body = mvc.perform(post("/api/orders").with(as(customer)).contentType(MediaType.APPLICATION_JSON)
                        .content(orderJson(product.getId(), 1)))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        Integer orderId = JsonPath.read(body, "$.id");

        mvc.perform(get("/api/orders/" + orderId).with(as(otherCustomer))).andExpect(status().isNotFound());
        mvc.perform(get("/api/orders/" + orderId).with(as(admin))).andExpect(status().isOk());
    }

    @Test
    void adminCancelsOrderAndStockIsRestored() throws Exception {
        Product product = productWithStockAtLeast(2);
        int stockBefore = product.getStockQuantity();
        String body = mvc.perform(post("/api/orders").with(as(customer)).contentType(MediaType.APPLICATION_JSON)
                        .content(orderJson(product.getId(), 2)))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        Integer orderId = JsonPath.read(body, "$.id");

        mvc.perform(patch("/api/admin/orders/" + orderId + "/status").with(as(admin))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\": \"CANCELLED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        assertThat(reload(product).getStockQuantity()).isEqualTo(stockBefore);
    }

    // ------------------------------------------------------------------ questions

    @Test
    void customerAsksQuestionAndAdminAnswersIt() throws Exception {
        Product product = productWithStockAtLeast(0);

        String body = mvc.perform(post("/api/products/" + product.getId() + "/questions").with(as(customer))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\": \"Is this part original Samsung?\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.askedBy").value("Ahmet Y."))
                .andExpect(jsonPath("$.answer").doesNotExist())
                .andReturn().getResponse().getContentAsString();
        Integer questionId = JsonPath.read(body, "$.id");

        mvc.perform(get("/api/admin/questions").param("filter", "UNANSWERED").param("size", "100").with(as(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].id", hasItem(questionId)));

        mvc.perform(put("/api/admin/questions/" + questionId + "/answer").with(as(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"answer\": \"Yes, it is an original Samsung service part.\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answeredAt").isNotEmpty());

        // Public product page shows the answer, no login needed
        mvc.perform(get("/api/products/" + product.getId() + "/questions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].answer").value("Yes, it is an original Samsung service part."));

        mvc.perform(get("/api/questions/mine").with(as(customer)))
                .andExpect(jsonPath("$", hasSize(1)));
    }

    // ------------------------------------------------------------------ admin products and stock

    @Test
    void adminAddsProductAndChangesStock() throws Exception {
        String body = mvc.perform(post("/api/admin/products").with(as(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"sku": "test-sku-001", "name": "Test Charger 25W", "categoryId": 5,
                                 "price": 199.90, "stockQuantity": 10, "compatibleDeviceIds": []}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sku").value("TEST-SKU-001"))
                .andExpect(jsonPath("$.stockQuantity").value(10))
                .andReturn().getResponse().getContentAsString();
        Integer productId = JsonPath.read(body, "$.id");
        String stockUrl = "/api/admin/products/" + productId + "/stock";

        mvc.perform(patch(stockUrl).with(as(admin)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"movementType\": \"STOCK_IN\", \"quantity\": 5}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.newStock").value(15));

        mvc.perform(patch(stockUrl).with(as(admin)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"movementType\": \"STOCK_OUT\", \"quantity\": 20}"))
                .andExpect(status().isBadRequest());

        mvc.perform(patch(stockUrl).with(as(admin)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"movementType\": \"ADJUSTMENT\", \"quantity\": 7, \"reason\": \"Counted\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quantity").value(-8))
                .andExpect(jsonPath("$.newStock").value(7))
                .andExpect(jsonPath("$.performedBy").value(admin.getFullName()));

        mvc.perform(get("/api/admin/products/" + productId + "/stock-movements").with(as(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)));

        // same SKU again -> rejected
        mvc.perform(post("/api/admin/products").with(as(admin)).contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"sku": "TEST-SKU-001", "name": "Duplicate", "categoryId": 5,
                                 "price": 1, "stockQuantity": 0}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(containsString("already exists")));
    }

    @Test
    void adminCanHideProductFromShop() throws Exception {
        Product product = productWithStockAtLeast(0);
        mvc.perform(put("/api/admin/products/" + product.getId()).with(as(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Hidden product", "categoryId": %d, "price": %s, "active": false}
                                """.formatted(product.getCategory().getId(), product.getPrice())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));

        mvc.perform(get("/api/products/" + product.getId())).andExpect(status().isNotFound());
        mvc.perform(get("/api/admin/products/" + product.getId()).with(as(admin))).andExpect(status().isOk());
    }

    @Test
    void adminHidesAndShowsProductWithOneClick() throws Exception {
        Product product = productWithStockAtLeast(0);
        String url = "/api/admin/products/" + product.getId() + "/active";

        mvc.perform(patch(url).with(as(admin)).contentType(MediaType.APPLICATION_JSON).content("{\"active\": false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));
        mvc.perform(get("/api/products/" + product.getId())).andExpect(status().isNotFound());
        mvc.perform(get("/api/admin/products").param("active", "false").param("size", "100").with(as(admin)))
                .andExpect(jsonPath("$.content[*].id", hasItem(product.getId().intValue())));

        mvc.perform(patch(url).with(as(admin)).contentType(MediaType.APPLICATION_JSON).content("{\"active\": true}"))
                .andExpect(status().isOk());
        mvc.perform(get("/api/products/" + product.getId())).andExpect(status().isOk());

        mvc.perform(patch(url).with(as(customer)).contentType(MediaType.APPLICATION_JSON).content("{\"active\": false}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void hiddenProductCannotBeOrderedEvenIfStillInCart() throws Exception {
        Product product = productWithStockAtLeast(1);
        mvc.perform(patch("/api/admin/products/" + product.getId() + "/active").with(as(admin))
                .contentType(MediaType.APPLICATION_JSON).content("{\"active\": false}"));

        mvc.perform(post("/api/orders").with(as(customer)).contentType(MediaType.APPLICATION_JSON)
                        .content(orderJson(product.getId(), 1)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(containsString("no longer sold")));
    }

    // ------------------------------------------------------------------ helpers

    private User saveUser(String uid, String email, String name, Role role) {
        User user = new User();
        user.setFirebaseUid(uid);
        user.setEmail(email);
        user.setFullName(name);
        user.setRole(role);
        return userRepository.save(user);
    }

    /** Acts as this user, exactly like FirebaseAuthenticationFilter would after verifying a token. */
    private static RequestPostProcessor as(User user) {
        AuthenticatedUser principal = new AuthenticatedUser(user.getFirebaseUid(), user.getEmail(),
                user.getFullName(), user.getId(), user.getRole());
        return authentication(new UsernamePasswordAuthenticationToken(principal, null,
                List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()))));
    }

    private Product productWithStockAtLeast(int quantity) {
        return productRepository.findAll().stream()
                .filter(p -> p.isActive() && p.getStockQuantity() >= quantity)
                .findFirst().orElseThrow();
    }

    private Product reload(Product product) {
        entityManager.flush();
        entityManager.clear();
        return productRepository.findById(product.getId()).orElseThrow();
    }

    private static String orderJson(Long productId, int quantity) {
        return """
                {"items": [{"productId": %d, "quantity": %d}],
                 "shippingAddress": "Test Mah. 1, Istanbul"}
                """.formatted(productId, quantity);
    }
}
