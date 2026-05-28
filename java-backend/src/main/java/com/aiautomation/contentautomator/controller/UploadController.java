package com.aiautomation.contentautomator.controller;

import com.aiautomation.contentautomator.service.FileParserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class UploadController {

    private static final Logger logger = LoggerFactory.getLogger(UploadController.class);
    private static final long MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

    @Autowired
    private FileParserService fileParserService;

    @PostMapping("/upload-file")
    public ResponseEntity<Map<String, Object>> uploadFile(@RequestParam("file") MultipartFile file) {
        String filename = file.getOriginalFilename();
        logger.info("Receiving file upload target: '{}'", filename);

        if (file.isEmpty()) {
            logger.error("Rejected upload '{}': file content is empty.", filename);
            Map<String, Object> err = new HashMap<>();
            err.put("detail", "The uploaded file appears to be empty.");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(err);
        }

        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            logger.error("Rejected upload '{}': size {} exceeds 5MB threshold.", filename, file.getSize());
            Map<String, Object> err = new HashMap<>();
            err.put("detail", "File upload exceeds the maximum allowable limit of 5MB.");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(err);
        }

        try {
            byte[] bytes = file.getBytes();
            String parsedText = fileParserService.extractTextFromFile(filename, bytes);
            logger.info("Successfully extracted {} characters from '{}'", parsedText.length(), filename);

            Map<String, Object> res = new HashMap<>();
            res.put("filename", filename);
            res.put("text", parsedText);
            return ResponseEntity.ok(res);

        } catch (IllegalArgumentException e) {
            logger.warn("File validation error while processing upload: {}", e.getMessage());
            Map<String, Object> err = new HashMap<>();
            err.put("detail", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(err);
        } catch (Exception e) {
            logger.error("Internal server error parsing file '{}': {}", filename, e.getMessage(), e);
            Map<String, Object> err = new HashMap<>();
            err.put("detail", "Failed to process file: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(err);
        }
    }
}
