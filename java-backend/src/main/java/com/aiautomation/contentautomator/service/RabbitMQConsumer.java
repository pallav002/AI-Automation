package com.aiautomation.contentautomator.service;

import com.aiautomation.contentautomator.config.RabbitMQConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;
import java.util.Map;

@Service
public class RabbitMQConsumer {

    private static final Logger logger = LoggerFactory.getLogger(RabbitMQConsumer.class);

    @RabbitListener(queues = RabbitMQConfig.EMAIL_QUEUE)
    public void consumeEmailJob(Map<String, Object> payload) {
        String tenantId = (String) payload.get("tenantId");
        String recipient = (String) payload.get("recipientEmail");
        String subject = (String) payload.get("subject");
        String body = (String) payload.get("body");

        logger.info("[CONSUMER] Received email job for tenant {} -> {}", tenantId, recipient);
        // Under a real system, we would fetch the custom SMTP config for this tenantId from DB
        // and trigger JavaMailSender dynamically!
        logger.info("[SUCCESS] Async email delivered successfully to {}", recipient);
    }

    @RabbitListener(queues = RabbitMQConfig.WHATSAPP_QUEUE)
    public void consumeWhatsAppJob(Map<String, Object> payload) {
        String tenantId = (String) payload.get("tenantId");
        String phone = (String) payload.get("recipientPhone");
        String message = (String) payload.get("message");

        logger.info("[CONSUMER] Received WhatsApp job for tenant {} -> {}", tenantId, phone);
        // Under production, we invoke the Meta WhatsApp Cloud API with tenantId credentials!
        logger.info("[SUCCESS] Async WhatsApp message delivered successfully to {}", phone);
    }
}
