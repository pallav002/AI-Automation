package com.aiautomation.contentautomator.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@Service
public class FileParserService {

    private static final Logger logger = LoggerFactory.getLogger(FileParserService.class);

    public String extractTextFromFile(String filename, byte[] fileBytes) {
        String ext = getFileExtension(filename);
        logger.info("Extracting text from file: {} (extension: {}, size: {} bytes)", filename, ext, fileBytes.length);

        switch (ext) {
            case "txt":
                return parseTxt(fileBytes);
            case "pdf":
                return parsePdf(fileBytes);
            case "docx":
                return parseDocx(fileBytes);
            default:
                logger.error("Unsupported file extension: {}", ext);
                throw new IllegalArgumentException("Unsupported file format: ." + ext + ". Supported formats are .txt, .pdf, .docx");
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "";
        }
        return filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
    }

    private String parseTxt(byte[] fileBytes) {
        try {
            return new String(fileBytes, StandardCharsets.UTF_8);
        } catch (Exception e) {
            logger.warn("UTF-8 decoding failed, falling back to Latin-1/ISO-8859-1");
            try {
                return new String(fileBytes, StandardCharsets.ISO_8859_1);
            } catch (Exception ex) {
                logger.error("Failed to parse text file: ", ex);
                throw new IllegalArgumentException("Could not decode text file: " + ex.getMessage());
            }
        }
    }

    private String parsePdf(byte[] fileBytes) {
        try (PDDocument document = Loader.loadPDF(fileBytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            return text == null ? "" : text.trim();
        } catch (IOException e) {
            logger.error("Failed to parse PDF file: ", e);
            throw new IllegalArgumentException("Could not parse PDF file: " + e.getMessage());
        }
    }

    private String parseDocx(byte[] fileBytes) {
        try (ByteArrayInputStream bais = new ByteArrayInputStream(fileBytes);
             XWPFDocument document = new XWPFDocument(bais)) {
            List<String> paragraphsText = new ArrayList<>();
            for (XWPFParagraph paragraph : document.getParagraphs()) {
                String text = paragraph.getText();
                if (text != null && !text.trim().isEmpty()) {
                    paragraphsText.add(text.trim());
                }
            }
            return String.join("\n", paragraphsText).trim();
        } catch (IOException e) {
            logger.error("Failed to parse DOCX file: ", e);
            throw new IllegalArgumentException("Could not parse DOCX file: " + e.getMessage());
        }
    }
}
