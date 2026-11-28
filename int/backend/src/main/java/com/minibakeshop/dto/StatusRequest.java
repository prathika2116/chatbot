package com.minibakeshop.dto;

import com.minibakeshop.entity.ShopOrder;
import jakarta.validation.constraints.NotNull;

public record StatusRequest(@NotNull ShopOrder.Status status) {}
