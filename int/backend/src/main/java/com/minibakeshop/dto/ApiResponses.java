package com.minibakeshop.dto;

import com.minibakeshop.entity.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class ApiResponses {
    private ApiResponses() {}
    public record ProductView(Long id, String name, String description, BigDecimal price, String imageUrl, boolean available) {
        public static ProductView from(Product p) { return new ProductView(p.getId(), p.getName(), p.getDescription(), p.getPrice(), p.getImageUrl(), p.isAvailable()); }
    }
    public record CustomerView(String name, String mobile, String address) {
        public static CustomerView from(Customer c) { return new CustomerView(c.getName(), c.getMobile(), c.getAddress()); }
    }
    public record ItemView(Long productId, String productName, int quantity, BigDecimal unitPrice, BigDecimal lineTotal) {
        public static ItemView from(OrderItem i) { return new ItemView(i.getProduct().getId(), i.getProductName(), i.getQuantity(), i.getUnitPrice(), i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity()))); }
    }
    public record OrderView(Long id, String orderCode, CustomerView customer, List<ItemView> items, ShopOrder.Status status,
                            ShopOrder.Fulfillment fulfillment, LocalDate preferredDate, BigDecimal total, LocalDateTime createdAt) {
        public static OrderView from(ShopOrder o) {
            return new OrderView(o.getId(), o.getOrderCode(), CustomerView.from(o.getCustomer()), o.getItems().stream().map(ItemView::from).toList(),
                o.getStatus(), o.getFulfillment(), o.getPreferredDate(), o.getTotal(), o.getCreatedAt());
        }
    }
}
