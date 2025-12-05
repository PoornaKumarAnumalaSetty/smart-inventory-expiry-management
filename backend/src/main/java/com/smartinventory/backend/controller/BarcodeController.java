package com.smartinventory.backend.controller;

import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.repository.ItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

/**
 * Controller for barcode lookup functionality
 */
@Slf4j
@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class BarcodeController {

    private final ItemRepository itemRepository;

    @GetMapping("/lookup")
    public ResponseEntity<?> lookupByBarcode(
            @RequestParam String barcode,
            Authentication auth) {

        String userEmail = auth.getName();

        // Find item by barcode for this user
        Optional<Item> item = itemRepository.findByBarcodeAndUserEmail(barcode, userEmail);

        if (item.isPresent()) {
            log.info("Found item with barcode {} for user {}", barcode, userEmail);
            return ResponseEntity.ok(item.get());
        } else {
            log.info("No item found with barcode {} for user {}", barcode, userEmail);
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<Item>> searchItems(
            @RequestParam String query,
            Authentication auth) {

        String userEmail = auth.getName();

        // Search by name, category, or barcode
        List<Item> items = itemRepository.searchByNameOrCategoryOrBarcode(query, userEmail);

        log.info("Found {} items matching query '{}' for user {}", items.size(), query, userEmail);
        return ResponseEntity.ok(items);
    }
}
