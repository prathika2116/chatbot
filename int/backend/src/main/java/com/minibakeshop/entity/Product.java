package com.minibakeshop.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

@Entity
@Table(name = "products")
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank @Size(max = 120)
    @Column(nullable = false, length = 120)
    private String name;
    @NotBlank @Size(max = 2000)
    @Column(nullable = false, length = 2000)
    private String description;
    @NotNull @DecimalMin(value = "0.01") @Digits(integer = 8, fraction = 2)
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
    @Size(max = 500)
    @Column(length = 500)
    private String imageUrl;
    @Column(nullable = false)
    private boolean available = true;

    protected Product() {}
    public Product(String name, String description, BigDecimal price, String imageUrl, boolean available) {
        this.name = name; this.description = description; this.price = price; this.imageUrl = imageUrl; this.available = available;
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
}
