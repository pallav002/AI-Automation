package com.aiautomation.contentautomator.service;

import org.quartz.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Date;

@Service
public class QuartzJobService {

    private static final Logger logger = LoggerFactory.getLogger(QuartzJobService.class);

    @Autowired
    private Scheduler scheduler;

    public void schedulePublishingJob(String tenantId, Long sampleId, String contentType, String title, String body, Date triggerTime) {
        String jobKeyStr = "Job_" + contentType + "_" + sampleId;
        String triggerKeyStr = "Trigger_" + contentType + "_" + sampleId;

        logger.info("Scheduling Quartz job {} for tenant {} at {}", jobKeyStr, tenantId, triggerTime);

        JobDetail jobDetail = JobBuilder.newJob(ScheduledCampaignJob.class)
                .withIdentity(jobKeyStr, tenantId)
                .usingJobData("tenantId", tenantId)
                .usingJobData("sampleId", sampleId)
                .usingJobData("contentType", contentType)
                .usingJobData("title", title)
                .usingJobData("body", body)
                .storeDurably()
                .build();

        Trigger trigger = TriggerBuilder.newTrigger()
                .withIdentity(triggerKeyStr, tenantId)
                .startAt(triggerTime)
                .withSchedule(SimpleScheduleBuilder.simpleSchedule().withMisfireHandlingInstructionFireNow())
                .build();

        try {
            if (scheduler.checkExists(jobDetail.getKey())) {
                scheduler.deleteJob(jobDetail.getKey());
            }
            scheduler.scheduleJob(jobDetail, trigger);
            logger.info("Successfully scheduled Quartz job key: {}", jobDetail.getKey());
        } catch (SchedulerException e) {
            logger.error("Failed to schedule Quartz job: ", e);
            throw new RuntimeException("Scheduler failed: " + e.getMessage(), e);
        }
    }
}
