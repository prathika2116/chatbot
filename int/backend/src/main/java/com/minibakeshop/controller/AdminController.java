package com.minibakeshop.controller;

import com.minibakeshop.dto.*;
import com.minibakeshop.entity.ShopOrder;
import com.minibakeshop.service.ShopService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final ShopService shop;
    public AdminController(ShopService shop) { this.shop = shop; }
    @GetMapping("/products") public List<ApiResponses.ProductView> products() { return shop.allProducts(); }
    @PostMapping("/products") public ApiResponses.ProductView createProduct(@Valid @RequestBody ProductRequest request) { return shop.saveProduct(null, request); }
    @PutMapping("/products/{id}") public ApiResponses.ProductView updateProduct(@PathVariable Long id, @Valid @RequestBody ProductRequest request) { return shop.saveProduct(id, request); }
    @GetMapping("/orders") public List<ApiResponses.OrderView> orders() { return shop.allOrders(); }
    @GetMapping("/orders/{id}") public ApiResponses.OrderView order(@PathVariable Long id) { return shop.order(id); }
    @PatchMapping("/orders/{id}/status") public ApiResponses.OrderView status(@PathVariable Long id, @Valid @RequestBody StatusRequest request) { return shop.updateStatus(id, request.status()); }
}
