package com.minibakeshop.dto;

import com.minibakeshop.entity.ShopOrder;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

public record OrderRequest(
    @NotBlank @Size(max = 120) String customerName,
    @NotBlank @Pattern(regexp = "^[+]?[0-9\\s()-]{7,20}$", message = "Enter a valid mobile number") String mobile,
    @Size(max = 500) String address,
    @NotNull ShopOrder.Fulfillment fulfillment,
    @NotNull @FutureOrPresent LocalDate preferredDate,
    @NotEmpty @Valid List<Item> items
) {
    public record Item(@NotNull Long productId, @Min(1) @Max(50) int quantity) {}
}
