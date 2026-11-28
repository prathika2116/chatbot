package com.minibakeshop.controller;

import com.minibakeshop.dto.ApiResponses;
import com.minibakeshop.dto.OrderRequest;
import com.minibakeshop.service.ShopService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final ShopService shop;
    public OrderController(ShopService shop) { this.shop = shop; }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public ApiResponses.OrderView create(@Valid @RequestBody OrderRequest request) { return shop.placeOrder(request); }
}
