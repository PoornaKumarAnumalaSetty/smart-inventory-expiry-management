package com.smartinventory.backend.service;

import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

/**
 * Interface for file storage operations
 * Supports multiple implementations (local, S3, etc.)
 */
public interface StorageService {

    /**
     * Store a file and return its URL
     */
    String store(MultipartFile file) throws IOException;

    /**
     * Create and store a thumbnail of an image
     */
    String createThumbnail(MultipartFile file) throws IOException;

    /**
     * Delete a file by its URL
     */
    void delete(String fileUrl) throws IOException;

    /**
     * Check if a file exists
     */
    boolean exists(String fileUrl);

    /**
     * Get the full path for a file URL
     */
    String getFullPath(String fileUrl);
}
