package com.aiautomation.contentautomator.service;

import com.aiautomation.contentautomator.config.RabbitMQConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Map;

@Service
public class RabbitMQSender {

    private static final Logger logger = LoggerFactory.getLogger(RabbitMQSender.class);

    @Autowired
    private RabbitTemplate rabbitTemplate;

    public void sendEmailJob(Map<String, Object> emailPayload) {
        logger.info("Queuing email transmission request via RabbitMQ: {}", emailPayload.get("recipientEmail"));
        rabbitTemplate.convertAndSend(RabbitMQConfig.DIRECT_EXCHANGE, "emailRoute", emailPayload);
    }

    public void sendWhatsAppJob(Map<String, Object> whatsappPayload) {
        logger.info("Queuing WhatsApp transmission request via RabbitMQ: {}", whatsappPayload.get("recipientPhone"));
        rabbitTemplate.convertAndSend(RabbitMQConfig.DIRECT_EXCHANGE, "whatsappRoute", whatsappPayload);
    }
}
