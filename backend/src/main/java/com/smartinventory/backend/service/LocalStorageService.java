package com.smartinventory.backend.service;

import net.coobird.thumbnailator.Thumbnails;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/**
 * Local filesystem implementation of StorageService
 * Stores files in a local directory with thumbnail generation
 */
@Service
public class LocalStorageService implements StorageService {

    @Value("${storage.local.path:./uploads}")
    private String uploadPath;

    @Value("${storage.local.thumbnail-path:./uploads/thumbnails}")
    private String thumbnailPath;

    @Value("${storage.local.base-url:http://localhost:8080/uploads}")
    private String baseUrl;

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    private static final String[] ALLOWED_EXTENSIONS = { ".jpg", ".jpeg", ".png", ".gif", ".webp" };

    @Override
    public String store(MultipartFile file) throws IOException {
        validateFile(file);

        // Create upload directory if it doesn't exist
        Path uploadDir = Paths.get(uploadPath);
        if (!Files.exists(uploadDir)) {
            Files.createDirectories(uploadDir);
        }

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String extension = getFileExtension(originalFilename);
        String filename = UUID.randomUUID().toString() + extension;

        // Save file
        Path filePath = uploadDir.resolve(filename);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        return baseUrl + "/" + filename;
    }

    @Override
    public String createThumbnail(MultipartFile file) throws IOException {
        validateFile(file);

        // Create thumbnail directory if it doesn't exist
        Path thumbnailDir = Paths.get(thumbnailPath);
        if (!Files.exists(thumbnailDir)) {
            Files.createDirectories(thumbnailDir);
        }

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String extension = getFileExtension(originalFilename);
        String filename = "thumb_" + UUID.randomUUID().toString() + extension;

        // Create thumbnail (200x200)
        Path thumbnailFilePath = thumbnailDir.resolve(filename);
        Thumbnails.of(file.getInputStream())
                .size(200, 200)
                .keepAspectRatio(true)
                .toFile(thumbnailFilePath.toFile());

        return baseUrl + "/thumbnails/" + filename;
    }

    @Override
    public void delete(String fileUrl) throws IOException {
        if (fileUrl == null || !fileUrl.startsWith(baseUrl)) {
            return;
        }

        String filename = fileUrl.substring(baseUrl.length() + 1);
        Path filePath = Paths.get(uploadPath, filename);

        if (Files.exists(filePath)) {
            Files.delete(filePath);
        }
    }

    @Override
    public boolean exists(String fileUrl) {
        if (fileUrl == null || !fileUrl.startsWith(baseUrl)) {
            return false;
        }

        String filename = fileUrl.substring(baseUrl.length() + 1);
        Path filePath = Paths.get(uploadPath, filename);
        return Files.exists(filePath);
    }

    @Override
    public String getFullPath(String fileUrl) {
        if (fileUrl == null || !fileUrl.startsWith(baseUrl)) {
            return null;
        }

        String filename = fileUrl.substring(baseUrl.length() + 1);
        return Paths.get(uploadPath, filename).toString();
    }

    private void validateFile(MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new IOException("File is empty");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IOException("File size exceeds maximum allowed size of 10MB");
        }

        String filename = file.getOriginalFilename();
        if (filename == null) {
            throw new IOException("Invalid filename");
        }

        String extension = getFileExtension(filename).toLowerCase();
        boolean isAllowed = false;
        for (String allowedExt : ALLOWED_EXTENSIONS) {
            if (extension.equals(allowedExt)) {
                isAllowed = true;
                break;
            }
        }

        if (!isAllowed) {
            throw new IOException("File type not allowed. Allowed types: jpg, jpeg, png, gif, webp");
        }
    }

    private String getFileExtension(String filename) {
        int lastDot = filename.lastIndexOf('.');
        return (lastDot == -1) ? "" : filename.substring(lastDot);
    }
}
