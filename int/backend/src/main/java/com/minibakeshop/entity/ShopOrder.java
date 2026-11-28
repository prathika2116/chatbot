package com.minibakeshop.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "shop_orders", uniqueConstraints = @UniqueConstraint(columnNames = "order_code"))
public class ShopOrder {
    public enum Status { PENDING, CONFIRMED, PREPARING, COMPLETED, CANCELLED }
    public enum Fulfillment { DELIVERY, PICKUP }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "order_code", nullable = false, unique = true, length = 24)
    private String orderCode;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private Status status = Status.PENDING;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private Fulfillment fulfillment;
    @Column(nullable = false)
    private LocalDate preferredDate;
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal total;
    @Column(nullable = false)
    private LocalDateTime createdAt;

    protected ShopOrder() {}
    public ShopOrder(String orderCode, Customer customer, Fulfillment fulfillment, LocalDate preferredDate, BigDecimal total) {
        this.orderCode = orderCode; this.customer = customer; this.fulfillment = fulfillment; this.preferredDate = preferredDate;
        this.total = total; this.createdAt = LocalDateTime.now();
    }
    public void addItem(OrderItem item) { items.add(item); item.setOrder(this); }
    public Long getId() { return id; }
    public String getOrderCode() { return orderCode; }
    public Customer getCustomer() { return customer; }
    public List<OrderItem> getItems() { return items; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public Fulfillment getFulfillment() { return fulfillment; }
    public LocalDate getPreferredDate() { return preferredDate; }
    public BigDecimal getTotal() { return total; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
