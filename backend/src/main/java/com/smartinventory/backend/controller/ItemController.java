package com.smartinventory.backend.controller;

import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.service.ItemService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemService itemService;

    @GetMapping
    public ResponseEntity<List<Item>> getAllItems(Authentication authentication) {
        return ResponseEntity.ok(itemService.getAllItems(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<Item> createItem(@RequestBody Item item, Authentication authentication) {
        return ResponseEntity.ok(itemService.createItem(item, authentication.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Item> updateItem(@PathVariable Long id, @RequestBody Item item,
            Authentication authentication) {
        return ResponseEntity.ok(itemService.updateItem(id, item, authentication.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteItem(@PathVariable Long id, Authentication authentication) {
        itemService.deleteItem(id, authentication.getName());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/import")
    public ResponseEntity<Void> importItems(@RequestParam("file") MultipartFile file, Authentication authentication) {
        itemService.importItems(file, authentication.getName());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/export")
    public void exportItems(HttpServletResponse response, Authentication authentication) throws IOException {
        response.setContentType("text/csv");
        response.setHeader(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"items.csv\"");
        itemService.exportItems(response.getWriter(), authentication.getName());
    }
}
