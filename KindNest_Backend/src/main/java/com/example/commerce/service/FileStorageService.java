package com.example.commerce.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path uploadDirectory;

    public FileStorageService(
            @Value("${kindnest.storage.upload-directory:uploads}")
            String uploadDirectory
    ) throws IOException {

        this.uploadDirectory = Paths
                .get(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        Files.createDirectories(this.uploadDirectory);
    }

    public StoredFile store(MultipartFile file)
            throws IOException {

        // -----------------------------------------
        // 1. Validate file
        // -----------------------------------------

        if (file == null || file.isEmpty()) {

            throw new IllegalArgumentException(
                    "Uploaded file cannot be empty"
            );
        }

        // -----------------------------------------
        // 2. Get original file name
        // -----------------------------------------

        String originalFileName = StringUtils.cleanPath(
                file.getOriginalFilename() == null
                        ? "unknown-file"
                        : file.getOriginalFilename()
        );

        // -----------------------------------------
        // 3. Get file extension
        // -----------------------------------------

        String extension = "";

        int lastDotIndex =
                originalFileName.lastIndexOf(".");

        if (lastDotIndex >= 0) {

            extension = originalFileName
                    .substring(lastDotIndex)
                    .toLowerCase();
        }

        // -----------------------------------------
        // 4. Generate unique stored file name
        // -----------------------------------------

        String storedFileName =
                UUID.randomUUID() + extension;

        // -----------------------------------------
        // 5. Create target path
        // -----------------------------------------

        Path targetPath = uploadDirectory
                .resolve(storedFileName)
                .normalize();

        // -----------------------------------------
        // 6. Copy file to storage
        // -----------------------------------------

        Files.copy(
                file.getInputStream(),
                targetPath,
                StandardCopyOption.REPLACE_EXISTING
        );

        // -----------------------------------------
        // 7. Get content type
        // -----------------------------------------

        String contentType = file.getContentType();

        if (contentType == null) {

            contentType = "application/octet-stream";
        }

        // -----------------------------------------
        // 8. Calculate SHA-256 hash
        // -----------------------------------------

        String fileHash = calculateSHA256(targetPath);

        // -----------------------------------------
        // 9. Return all file information
        // -----------------------------------------

        return new StoredFile(
                originalFileName,
                storedFileName,
                targetPath,
                contentType,
                file.getSize(),
                fileHash
        );
    }

    // =================================================
    // Calculate SHA-256 hash
    // =================================================

    private String calculateSHA256(Path filePath)
            throws IOException {

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            try (InputStream inputStream =
                         Files.newInputStream(filePath)) {

                byte[] buffer = new byte[8192];

                int bytesRead;

                while ((bytesRead =
                        inputStream.read(buffer)) != -1) {

                    digest.update(
                            buffer,
                            0,
                            bytesRead
                    );
                }
            }

            return HexFormat.of().formatHex(
                    digest.digest()
            );

        } catch (NoSuchAlgorithmException e) {

            throw new IllegalStateException(
                    "SHA-256 algorithm is not available",
                    e
            );
        }
    }

    // =================================================
    // StoredFile
    // =================================================

    public static class StoredFile {

        private final String originalFileName;

        private final String storedFileName;

        private final Path path;

        private final String contentType;

        private final long size;

        private final String hash;

        public StoredFile(
                String originalFileName,
                String storedFileName,
                Path path,
                String contentType,
                long size,
                String hash
        ) {

            this.originalFileName = originalFileName;
            this.storedFileName = storedFileName;
            this.path = path;
            this.contentType = contentType;
            this.size = size;
            this.hash = hash;
        }

        public String getOriginalFileName() {

            return originalFileName;
        }

        public String getStoredFileName() {

            return storedFileName;
        }

        public Path getPath() {

            return path;
        }

        public String getContentType() {

            return contentType;
        }

        public long getSize() {

            return size;
        }

        public String getHash() {

            return hash;
        }
    }

    public void delete(String storedFileName) throws IOException {

        if (storedFileName == null || storedFileName.isBlank()) {
            return;
        }

        Path targetPath = uploadDirectory
                .resolve(storedFileName)
                .normalize();

        Files.deleteIfExists(targetPath);
    }

}