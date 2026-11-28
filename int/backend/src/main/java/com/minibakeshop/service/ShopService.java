package com.minibakeshop.service;

import com.minibakeshop.dto.*;
import com.minibakeshop.entity.*;
import com.minibakeshop.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
public class ShopService {
    private final ProductRepository products;
    private final CustomerRepository customers;
    private final OrderRepository orders;
    public ShopService(ProductRepository products, CustomerRepository customers, OrderRepository orders) {
        this.products = products; this.customers = customers; this.orders = orders;
    }

    @Transactional(readOnly = true)
    public List<ApiResponses.ProductView> publicProducts() { return products.findByAvailableTrueOrderByIdAsc().stream().map(ApiResponses.ProductView::from).toList(); }
    @Transactional(readOnly = true)
    public ApiResponses.ProductView publicProduct(Long id) {
        Product product = products.findById(id).filter(Product::isAvailable).orElseThrow(() -> missing("Product not found"));
        return ApiResponses.ProductView.from(product);
    }
    @Transactional(readOnly = true)
    public List<ApiResponses.ProductView> allProducts() { return products.findAllByOrderByIdAsc().stream().map(ApiResponses.ProductView::from).toList(); }
    @Transactional
    public ApiResponses.ProductView saveProduct(Long id, ProductRequest request) {
        Product product = id == null ? new Product(request.name(), request.description(), request.price(), request.imageUrl(), request.available())
            : products.findById(id).orElseThrow(() -> missing("Product not found"));
        product.setName(request.name()); product.setDescription(request.description()); product.setPrice(request.price());
        product.setImageUrl(request.imageUrl()); product.setAvailable(request.available());
        return ApiResponses.ProductView.from(products.save(product));
    }

    @Transactional
    public ApiResponses.OrderView placeOrder(OrderRequest request) {
        if (request.fulfillment() == ShopOrder.Fulfillment.DELIVERY && (request.address() == null || request.address().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Delivery address is required");
        }
        if (request.preferredDate().isBefore(LocalDate.now())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Preferred date must be today or later");
        // Combine repeated product IDs so each product is checked and priced once.
        Map<Long, Integer> quantities = new LinkedHashMap<>();
        request.items().forEach(item -> quantities.merge(item.productId(), item.quantity(), Integer::sum));
        if (quantities.values().stream().anyMatch(q -> q > 50)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Maximum quantity per product is 50");
        List<Product> catalogItems = products.findAllById(quantities.keySet());
        Map<Long, Product> byId = new HashMap<>(); catalogItems.forEach(p -> byId.put(p.getId(), p));
        BigDecimal total = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();
        for (var entry : quantities.entrySet()) {
            Product product = byId.get(entry.getKey());
            if (product == null) throw missing("A selected product no longer exists");
            if (!product.isAvailable()) throw new ResponseStatusException(HttpStatus.CONFLICT, product.getName() + " is currently unavailable");
            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(entry.getValue())));
            orderItems.add(new OrderItem(product, entry.getValue(), product.getPrice()));
        }
        Customer customer = customers.save(new Customer(request.customerName().trim(), request.mobile().trim(),
            request.address() == null ? "" : request.address().trim()));
        String code = "BAKE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
        ShopOrder order = new ShopOrder(code, customer, request.fulfillment(), request.preferredDate(), total);
        orderItems.forEach(order::addItem);
        return ApiResponses.OrderView.from(orders.save(order));
    }
    @Transactional(readOnly = true)
    public List<ApiResponses.OrderView> allOrders() { return orders.findAllByOrderByCreatedAtDesc().stream().map(ApiResponses.OrderView::from).toList(); }
    @Transactional(readOnly = true)
    public ApiResponses.OrderView order(Long id) { return ApiResponses.OrderView.from(orders.findById(id).orElseThrow(() -> missing("Order not found"))); }
    @Transactional
    public ApiResponses.OrderView updateStatus(Long id, ShopOrder.Status status) {
        ShopOrder order = orders.findById(id).orElseThrow(() -> missing("Order not found"));
        order.setStatus(status); return ApiResponses.OrderView.from(order);
    }
    private ResponseStatusException missing(String message) { return new ResponseStatusException(HttpStatus.NOT_FOUND, message); }
}
