package com.minibakeshop.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "customers")
public class Customer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 120)
    private String name;
    @Column(nullable = false, length = 20)
    private String mobile;
    @Column(nullable = false, length = 500)
    private String address;

    protected Customer() {}
    public Customer(String name, String mobile, String address) { this.name = name; this.mobile = mobile; this.address = address; }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getMobile() { return mobile; }
    public String getAddress() { return address; }
}
