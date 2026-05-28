package com.aiautomation.contentautomator.service;

import com.aiautomation.contentautomator.entity.EmailConfig;
import com.aiautomation.contentautomator.repository.EmailConfigRepository;
import com.aiautomation.contentautomator.security.TenantContext;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Properties;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Value("${zoho.email}")
    private String zohoEmail;

    @Value("${zoho.password}")
    private String zohoPassword;

    @Value("${zoho.smtp.host}")
    private String smtpHost;

    @Value("${zoho.smtp.port}")
    private int smtpPort;

    @Autowired
    private EmailConfigRepository emailConfigRepository;

    public Map<String, Object> sendEmail(String recipientEmail, String subject, String body) {
        logger.info("Initializing email delivery to {}", recipientEmail);

        // Check for tenant-specific email config first
        String tenantId = TenantContext.getCurrentTenant();
        if (tenantId != null) {
            Optional<EmailConfig> tenantConfig = emailConfigRepository.findByTenantId(tenantId);
            if (tenantConfig.isPresent()) {
                EmailConfig config = tenantConfig.get();
                logger.info("Using tenant-specific email config for tenant: {}", tenantId);
                return sendWithConfig(
                        recipientEmail, subject, body,
                        config.getSmtpHost(), config.getSmtpPort(),
                        config.getSmtpUsername(), config.getSmtpPassword(),
                        config.getSenderEmail()
                );
            }
        }

        // Fall back to global Zoho config from application.properties
        boolean isSmtpReady = zohoEmail != null && !zohoEmail.trim().isEmpty() &&
                zohoPassword != null && !zohoPassword.trim().isEmpty() &&
                !zohoEmail.contains("your_zoho_email");

        if (!isSmtpReady) {
            logger.warn("No SMTP configuration found. Falling back to sandbox simulation.");
            return sandboxResult(subject, recipientEmail);
        }

        return sendWithConfig(recipientEmail, subject, body, smtpHost, smtpPort, zohoEmail, zohoPassword, zohoEmail);
    }

    private Map<String, Object> sendWithConfig(String recipientEmail, String subject, String body,
                                                String host, Integer port, String username, String password,
                                                String senderEmail) {
        if (host == null || port == null || username == null || password == null || senderEmail == null) {
            logger.warn("Incomplete SMTP config. Falling back to sandbox simulation.");
            return sandboxResult(subject, recipientEmail);
        }

        try {
            JavaMailSenderImpl mailSender = new JavaMailSenderImpl();
            mailSender.setHost(host);
            mailSender.setPort(port);
            mailSender.setUsername(username);
            mailSender.setPassword(password);

            Properties props = mailSender.getJavaMailProperties();
            props.put("mail.transport.protocol", "smtp");
            props.put("mail.smtp.auth", "true");
            props.put("mail.smtp.starttls.enable", "true");
            props.put("mail.debug", "false");

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom("AI Content Automation <" + senderEmail + ">");
            helper.setTo(recipientEmail);
            helper.setSubject(subject);

            String htmlContent = buildHtmlEmail(subject, body, host, port);
            helper.setText(htmlContent, true);

            logger.info("Connecting to SMTP Server at {}:{} and sending...", host, port);
            mailSender.send(message);
            logger.info("Email sent successfully to {}", recipientEmail);

            Map<String, Object> result = new HashMap<>();
            result.put("status", "success");
            result.put("message", "Email sent successfully");
            result.put("details", "Successfully delivered to " + recipientEmail + " via " + host);
            return result;

        } catch (Exception e) {
            logger.error("SMTP transmission failed: ", e);
            Map<String, Object> result = new HashMap<>();
            result.put("status", "failed");
            result.put("message", "Email delivery failed");
            result.put("details", "SMTP Exception: " + e.getMessage());
            return result;
        }
    }

    private Map<String, Object> sandboxResult(String subject, String recipientEmail) {
        Map<String, Object> result = new HashMap<>();
        result.put("status", "success");
        result.put("message", "Email sent successfully (Sandbox Mode)");
        result.put("details", "SMTP not configured. Simulated sending of '" + subject + "' to " + recipientEmail);
        return result;
    }

    private String buildHtmlEmail(String subject, String body, String host, int port) {
        return "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>" + subject + "</title></head>"
                + "<body style=\"font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#1f2937;margin:0;padding:40px 20px;background-color:#f3f4f6;\">"
                + "<div style=\"max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;background:#fff;\">"
                + "<div style=\"background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%);padding:30px 20px;text-align:center;\">"
                + "<h1 style=\"color:#fff;margin:0;font-size:24px;font-weight:700;\">AI Content Automation</h1>"
                + "<p style=\"color:#c084fc;margin:5px 0 0;font-size:14px;\">Your automated marketing suite</p></div>"
                + "<div style=\"padding:40px 30px;\"><div style=\"font-size:16px;color:#374151;white-space:pre-line;\">"
                + body
                + "</div></div>"
                + "<div style=\"background:#f9fafb;padding:20px;text-align:center;border-top:1px solid #f3f4f6;font-size:12px;color:#9ca3af;\">"
                + "<p style=\"margin:0;\">Sent via AI Content Automation pipeline (" + host + ":" + port + ")</p></div>"
                + "</div></body></html>";
    }
}
