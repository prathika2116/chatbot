package com.minibakeshop.controller;

import com.minibakeshop.dto.ApiResponses;
import com.minibakeshop.service.ShopService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ShopService shop;
    public ProductController(ShopService shop) { this.shop = shop; }
    @GetMapping public List<ApiResponses.ProductView> list() { return shop.publicProducts(); }
    @GetMapping("/{id}") public ApiResponses.ProductView get(@PathVariable Long id) { return shop.publicProduct(id); }
}
