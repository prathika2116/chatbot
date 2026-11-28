package com.minibakeshop.config;

import com.minibakeshop.entity.Product;
import com.minibakeshop.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.math.BigDecimal;
import java.util.List;

@Configuration
public class SampleDataConfig {
    @Bean CommandLineRunner seedProducts(ProductRepository products) {
        return args -> {
            if (products.count() == 0) products.saveAll(List.of(
                new Product("Vanilla Nuts Cake", "Soft vanilla sponge layered with toasted nuts and a delicate buttercream finish. Baked fresh to order.", new BigDecimal("650.00"), "/products/vanilla-nuts.svg", true),
                new Product("Ragi Nut Brownie", "Rich, fudgy chocolate brownie made without maida, with wholesome ragi and crunchy nuts.", new BigDecimal("120.00"), "/products/ragi-brownie.svg", true),
                new Product("Korean Cheese Bun", "Pillowy golden bun with a warm, savory cheese center. Best enjoyed fresh from the oven.", new BigDecimal("80.00"), "/products/cheese-bun.svg", true)
            ));
        };
    }
}
