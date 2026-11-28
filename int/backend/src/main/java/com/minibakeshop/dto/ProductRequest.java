package com.minibakeshop.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ProductRequest(
    @NotBlank @Size(max = 120) String name,
    @NotBlank @Size(max = 2000) String description,
    @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal price,
    @Size(max = 500) String imageUrl,
    boolean available
) {}
