package com.minibakeshop.service;

import com.minibakeshop.dto.OrderRequest;
import com.minibakeshop.entity.Product;
import com.minibakeshop.entity.ShopOrder;
import com.minibakeshop.repository.*;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ShopServiceTest {
    private final ProductRepository products = mock(ProductRepository.class);
    private final CustomerRepository customers = mock(CustomerRepository.class);
    private final OrderRepository orders = mock(OrderRepository.class);
    private final ShopService service = new ShopService(products, customers, orders);

    @Test void orderUsesCatalogPriceAndCalculatesTotalOnServer() throws Exception {
        Product product = new Product("Brownie", "Ragi brownie", new BigDecimal("120.00"), null, true);
        Field id = Product.class.getDeclaredField("id"); id.setAccessible(true); id.set(product, 5L);
        when(products.findAllById(any())).thenReturn(List.of(product));
        when(customers.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(orders.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        var request = new OrderRequest("Asha", "9876543210", null, ShopOrder.Fulfillment.PICKUP,
            LocalDate.now(), List.of(new OrderRequest.Item(5L, 2)));

        var result = service.placeOrder(request);
        assertEquals(new BigDecimal("240.00"), result.total());
        assertEquals(new BigDecimal("120.00"), result.items().get(0).unitPrice());
        assertTrue(result.orderCode().startsWith("BAKE-"));
    }

    @Test void unavailableProductCannotBeOrdered() throws Exception {
        Product product = new Product("Bun", "Cheese bun", new BigDecimal("80.00"), null, false);
        Field id = Product.class.getDeclaredField("id"); id.setAccessible(true); id.set(product, 9L);
        when(products.findAllById(any())).thenReturn(List.of(product));
        var request = new OrderRequest("Asha", "9876543210", null, ShopOrder.Fulfillment.PICKUP,
            LocalDate.now(), List.of(new OrderRequest.Item(9L, 1)));
        assertThrows(ResponseStatusException.class, () -> service.placeOrder(request));
        verify(orders, never()).save(any());
    }
}
