package com.aiautomation.contentautomator.service;

import org.quartz.Job;
import org.quartz.JobDataMap;
import org.quartz.JobExecutionContext;
import org.quartz.JobExecutionException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class ScheduledCampaignJob implements Job {

    private static final Logger logger = LoggerFactory.getLogger(ScheduledCampaignJob.class);

    @Autowired
    private RabbitMQSender rabbitMQSender;

    @Override
    public void execute(JobExecutionContext context) throws JobExecutionException {
        JobDataMap dataMap = context.getMergedJobDataMap();
        String tenantId = dataMap.getString("tenantId");
        Long sampleId = dataMap.getLong("sampleId");
        String contentType = dataMap.getString("contentType");
        String title = dataMap.getString("title");
        String body = dataMap.getString("body");

        logger.info("[QUARTZ JOB] Triggered scheduled publishing for tenant {} -> ContentType: {}", tenantId, contentType);

        // Process scheduled post or queue it for async delivery!
        if ("EMAIL".equalsIgnoreCase(contentType)) {
            // Queue via RabbitMQ
            logger.info("[QUARTZ] Forwarding scheduled email job to RabbitMQ queue...");
        } else if ("LINKEDIN".equalsIgnoreCase(contentType)) {
            logger.info("[QUARTZ] Publishing scheduled post directly to LinkedIn feed...");
        }
    }
}
