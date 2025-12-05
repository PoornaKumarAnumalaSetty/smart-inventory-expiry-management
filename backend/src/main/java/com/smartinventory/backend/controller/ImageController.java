package com.smartinventory.backend.controller;

import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.service.ItemService;
import com.smartinventory.backend.service.StorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

/**
 * Controller for handling image uploads
 */
@Slf4j
@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class ImageController {

    private final ItemService itemService;
    private final StorageService storageService;

    @PostMapping("/{id}/image")
    public ResponseEntity<?> uploadImage(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        try {
            // Get the item and verify ownership
            Item item = itemService.getItemById(id, authentication.getName());

            // Delete old images if they exist
            if (item.getImageUrl() != null) {
                try {
                    storageService.delete(item.getImageUrl());
                } catch (Exception e) {
                    log.warn("Failed to delete old image: {}", item.getImageUrl(), e);
                }
            }
            if (item.getThumbnailUrl() != null) {
                try {
                    storageService.delete(item.getThumbnailUrl());
                } catch (Exception e) {
                    log.warn("Failed to delete old thumbnail: {}", item.getThumbnailUrl(), e);
                }
            }

            // Store new image and create thumbnail
            String imageUrl = storageService.store(file);
            String thumbnailUrl = storageService.createThumbnail(file);

            // Update item
            item.setImageUrl(imageUrl);
            item.setThumbnailUrl(thumbnailUrl);
            Item updatedItem = itemService.updateItemImages(id, imageUrl, thumbnailUrl, authentication.getName());

            Map<String, String> response = new HashMap<>();
            response.put("imageUrl", imageUrl);
            response.put("thumbnailUrl", thumbnailUrl);
            response.put("message", "Image uploaded successfully");

            log.info("Image uploaded for item {}: {}", id, imageUrl);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error uploading image for item {}", id, e);
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{id}/image")
    public ResponseEntity<?> deleteImage(
            @PathVariable Long id,
            Authentication authentication) {

        try {
            Item item = itemService.getItemById(id, authentication.getName());

            // Delete images from storage
            if (item.getImageUrl() != null) {
                storageService.delete(item.getImageUrl());
            }
            if (item.getThumbnailUrl() != null) {
                storageService.delete(item.getThumbnailUrl());
            }

            // Update item
            item.setImageUrl(null);
            item.setThumbnailUrl(null);
            itemService.updateItemImages(id, null, null, authentication.getName());

            log.info("Image deleted for item {}", id);
            return ResponseEntity.ok(Map.of("message", "Image deleted successfully"));

        } catch (Exception e) {
            log.error("Error deleting image for item {}", id, e);
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
