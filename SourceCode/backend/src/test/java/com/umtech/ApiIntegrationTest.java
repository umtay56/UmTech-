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
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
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

    // ------------------------------------------------------------------ listings (product groups)

    private static final long GALAXY_A54 = 63;

    @Test
    void catalogShowsOneCardPerListing() throws Exception {
        // three case listings, each made for every device
        mvc.perform(get("/api/catalog").param("categoryId", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(3))
                .andExpect(jsonPath("$.content[?(@.name == 'Clear Case')].optionCount", contains(207)))
                .andExpect(jsonPath("$.content[?(@.name == 'Clear Case')].fromPrice", contains(true)));

        // on one device's page the same card opens that device's case
        mvc.perform(get("/api/catalog").param("categoryId", "10").param("deviceId", String.valueOf(GALAXY_A54)))
                .andExpect(jsonPath("$.content[*].name", hasItem("Clear Case for Galaxy A54")))
                .andExpect(jsonPath("$.content[*].optionCount", everyItem(is(1))));

        // the colors of one back cover are one card
        mvc.perform(get("/api/catalog").param("deviceId", String.valueOf(GALAXY_A54)).param("categoryId", "3"))
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].name").value("Galaxy A54 Back Cover"))
                .andExpect(jsonPath("$.content[0].optionCount").value(greaterThan(1)));

        // spare parts only: screen, battery, back cover and frame for the A54
        mvc.perform(get("/api/catalog").param("deviceId", String.valueOf(GALAXY_A54))
                        .param("productType", "SPARE_PART"))
                .andExpect(jsonPath("$.content[*].categoryName",
                        containsInAnyOrder("Screens", "Batteries", "Back Covers", "Frames")));
    }

    @Test
    void searchMatchesEveryWordInAnyOrder() throws Exception {
        mvc.perform(get("/api/catalog").param("q", "battery a54"))
                .andExpect(jsonPath("$.content[*].name", hasItem("Galaxy A54 Battery")));
        mvc.perform(get("/api/catalog").param("q", "A54 BATTERY"))
                .andExpect(jsonPath("$.content[*].name", hasItem("Galaxy A54 Battery")));
    }

    @Test
    void productPageListsTheOtherOptionsOfItsListing() throws Exception {
        Product a54Case = productBySku("UT-CLR-063");
        mvc.perform(get("/api/products/" + a54Case.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.groupName").value("Clear Case"))
                .andExpect(jsonPath("$.optionType").value("DEVICE"))
                .andExpect(jsonPath("$.optionName").value("Galaxy A54"))
                .andExpect(jsonPath("$.options", hasSize(207)));

        // a hidden option is no longer offered
        mvc.perform(patch("/api/admin/products/" + productBySku("UT-CLR-064").getId() + "/active").with(as(admin))
                .contentType(MediaType.APPLICATION_JSON).content("{\"active\": false}"));
        mvc.perform(get("/api/products/" + a54Case.getId()))
                .andExpect(jsonPath("$.options", hasSize(206)));
    }

    @Test
    void adminAddsANewOptionToAnExistingListing() throws Exception {
        String listings = mvc.perform(get("/api/admin/products/listings").param("q", "Galaxy A54 Back Cover")
                        .with(as(admin)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        Integer groupId = JsonPath.read(listings, "$[0].id");
        Product existing = productBySku("GH82-30702A");
        int before = JsonPath.<List<Object>>read(mvc.perform(get("/api/products/" + existing.getId()))
                .andReturn().getResponse().getContentAsString(), "$.options").size();

        String newProduct = """
                {"sku": "TEST-A54-LIME", "name": "Galaxy A54 Back Cover - Lime", "categoryId": 3,
                 "price": 799.90, "stockQuantity": 3, "compatibleDeviceIds": [63],
                 "groupId": %d, "optionName": %s}
                """;
        // the option name is required when joining a listing
        mvc.perform(post("/api/admin/products").with(as(admin)).contentType(MediaType.APPLICATION_JSON)
                        .content(newProduct.formatted(groupId, "null")))
                .andExpect(status().isBadRequest());

        mvc.perform(post("/api/admin/products").with(as(admin)).contentType(MediaType.APPLICATION_JSON)
                        .content(newProduct.formatted(groupId, "\"Lime\"")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.groupId").value(groupId))
                .andExpect(jsonPath("$.optionName").value("Lime"));

        mvc.perform(get("/api/products/" + existing.getId()))
                .andExpect(jsonPath("$.options", hasSize(before + 1)))
                .andExpect(jsonPath("$.options[*].optionName", hasItem("Lime")));
    }

    @Test
    void catalogFiltersByPriceStockAndOriginAndSorts() throws Exception {
        String cheapFirst = mvc.perform(get("/api/catalog").param("productType", "ACCESSORY")
                        .param("sort", "PRICE_ASC").param("size", "100"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        List<Double> prices = JsonPath.read(cheapFirst, "$.content[*].price");
        assertThat(prices).isSortedAccordingTo(Double::compare);

        mvc.perform(get("/api/catalog").param("minPrice", "1000").param("maxPrice", "2000").param("size", "100"))
                .andExpect(jsonPath("$.content[*].price", everyItem(both(greaterThanOrEqualTo(1000.0))
                        .and(lessThanOrEqualTo(2000.0)))));

        mvc.perform(get("/api/catalog").param("inStock", "true").param("size", "100"))
                .andExpect(jsonPath("$.content[*].inStock", everyItem(is(true))));

        // "Original" shows only Samsung codes, "Compatible" only UmTech (UT-) codes
        for (String origin : List.of("ORIGINAL", "COMPATIBLE")) {
            String body = mvc.perform(get("/api/catalog").param("productType", "SPARE_PART")
                            .param("origin", origin).param("size", "50"))
                    .andReturn().getResponse().getContentAsString();
            List<Integer> ids = JsonPath.read(body, "$.content[*].productId");
            assertThat(ids).isNotEmpty();
            ids.forEach(id -> assertThat(productRepository.findById(id.longValue()).orElseThrow().getSku()
                    .startsWith("UT-")).isEqualTo(origin.equals("COMPATIBLE")));
        }
    }

    // ------------------------------------------------------------------ product photos

    /** Smallest valid PNG header; the server only checks the first bytes. */
    private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0};

    @Test
    void adminSummaryCountsANewOrderAndIsAdminOnly() throws Exception {
        String before = mvc.perform(get("/api/admin/summary").with(as(admin)))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        Integer ordersBefore = JsonPath.read(before, "$.orderCount");
        Integer confirmedBefore = JsonPath.read(before, "$.ordersByStatus.CONFIRMED");
        Integer openBefore = JsonPath.read(before, "$.openOrders");

        Product product = productWithStockAtLeast(1);
        mvc.perform(post("/api/orders").with(as(customer)).contentType(MediaType.APPLICATION_JSON)
                        .content(orderJson(product.getId(), 1)))
                .andExpect(status().isCreated());

        mvc.perform(get("/api/admin/summary").with(as(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderCount").value(ordersBefore + 1))
                .andExpect(jsonPath("$.ordersByStatus.CONFIRMED").value(confirmedBefore + 1)) // paid orders start confirmed
                .andExpect(jsonPath("$.openOrders").value(openBefore + 1))
                .andExpect(jsonPath("$.recentOrders[0].customerEmail").value("customer@test.local"))
                .andExpect(jsonPath("$.lowStockLimit").value(5));
        mvc.perform(get("/api/admin/summary").with(as(customer))).andExpect(status().isForbidden());
    }

    @Test
    void customerSavesAndRemovesFavoritesAndOthersCannotSeeThem() throws Exception {
        Product product = productWithStockAtLeast(1);
        String url = "/api/favorites/" + product.getId();

        mvc.perform(get("/api/favorites")).andExpect(status().isUnauthorized());
        mvc.perform(put(url).with(as(customer))).andExpect(status().isNoContent());
        mvc.perform(put(url).with(as(customer))).andExpect(status().isNoContent()); // twice is harmless

        mvc.perform(get("/api/favorites").with(as(customer)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(product.getId()));
        mvc.perform(get("/api/favorites/ids").with(as(customer)))
                .andExpect(jsonPath("$[0]").value(product.getId()));
        mvc.perform(get("/api/favorites").with(as(otherCustomer)))
                .andExpect(jsonPath("$", hasSize(0)));

        mvc.perform(delete(url).with(as(customer))).andExpect(status().isNoContent());
        mvc.perform(get("/api/favorites").with(as(customer))).andExpect(jsonPath("$", hasSize(0)));
        mvc.perform(put("/api/favorites/999999999").with(as(customer))).andExpect(status().isNotFound());
    }

    @Test
    void adminUploadsAndRemovesAProductPhoto() throws Exception {
        Product product = productBySku("UT-CLR-063");
        String url = "/api/admin/products/" + product.getId() + "/image";
        MockMultipartFile photo = new MockMultipartFile("file", "case.png", "image/png", PNG);

        // customers cannot upload, and a text file renamed to .png is refused
        mvc.perform(multipart(HttpMethod.PUT, url).file(photo).with(as(customer)))
                .andExpect(status().isForbidden());
        mvc.perform(multipart(HttpMethod.PUT, url).with(as(admin))
                        .file(new MockMultipartFile("file", "fake.png", "image/png", "hello".getBytes())))
                .andExpect(status().isBadRequest());

        mvc.perform(multipart(HttpMethod.PUT, url).file(photo).with(as(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.imageUrl", startsWith("/api/products/" + product.getId() + "/image?v=")));
        entityManager.flush();

        // everyone can see the photo
        mvc.perform(get("/api/products/" + product.getId() + "/image"))
                .andExpect(status().isOk())
                .andExpect(result -> assertThat(result.getResponse().getContentType()).isEqualTo("image/png"))
                .andExpect(result -> assertThat(result.getResponse().getContentAsByteArray()).isEqualTo(PNG));

        mvc.perform(delete(url).with(as(admin)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.imageUrl").doesNotExist());
        entityManager.flush();
        mvc.perform(get("/api/products/" + product.getId() + "/image")).andExpect(status().isNotFound());
    }

    // ------------------------------------------------------------------ helpers

    private Product productBySku(String sku) {
        return entityManager.createQuery("select p from Product p where p.sku = :sku", Product.class)
                .setParameter("sku", sku).getSingleResult();
    }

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
