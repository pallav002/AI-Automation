package com.aiautomation.contentautomator.controller;

import com.aiautomation.contentautomator.dto.BlogSummaryDto;
import com.aiautomation.contentautomator.dto.GenerationHistoryDto;
import com.aiautomation.contentautomator.entity.BlogArticle;
import com.aiautomation.contentautomator.entity.ContentGeneration;
import com.aiautomation.contentautomator.entity.LinkedInSession;
import com.aiautomation.contentautomator.entity.MarketingEmail;
import com.aiautomation.contentautomator.repository.BlogArticleRepository;
import com.aiautomation.contentautomator.repository.ContentGenerationRepository;
import com.aiautomation.contentautomator.repository.LinkedInSessionRepository;
import com.aiautomation.contentautomator.repository.MarketingEmailRepository;
import com.aiautomation.contentautomator.security.UserPrincipal;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class HistoryController {

    private static final Logger logger = LoggerFactory.getLogger(HistoryController.class);

    @Autowired
    private ContentGenerationRepository generationRepository;

    @Autowired
    private BlogArticleRepository blogArticleRepository;

    @Autowired
    private MarketingEmailRepository marketingEmailRepository;

    @Autowired
    private LinkedInSessionRepository linkedInSessionRepository;

    @GetMapping("/api/history")
    @Transactional
    public ResponseEntity<List<GenerationHistoryDto>> getHistory() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).build();
        }

        Long userId = principal.getId();
        String tenantId = principal.getTenantId();
        logger.info("Fetching generation history for userId={}, tenantId={}", userId, tenantId);

        List<ContentGeneration> generations = generationRepository
                .findByUserIdAndTenantIdOrderByCreatedAtDesc(userId, tenantId);

        String linkedInName = linkedInSessionRepository.findByTenantId(tenantId)
                .stream().findFirst()
                .map(s -> s.getLinkedInName() != null ? s.getLinkedInName() : s.getProfileId())
                .orElse("Not connected");

        List<GenerationHistoryDto> result = generations.stream().map(gen -> {
            List<BlogArticle> blogs = blogArticleRepository.findByGenerationIdOrderByIdAsc(gen.getId());
            MarketingEmail email = gen.getEmail();

            List<BlogSummaryDto> blogDtos = new ArrayList<>();
            int liPosted = 0;
            for (int i = 0; i < Math.min(2, blogs.size()); i++) {
                BlogArticle b = blogs.get(i);
                blogDtos.add(new BlogSummaryDto(b.getId(), b.getTitle(), b.getContent(), b.isPostedToLinkedIn()));
                if (b.isPostedToLinkedIn()) liPosted++;
            }

            return new GenerationHistoryDto(
                    gen.getId(),
                    gen.getTopic(),
                    gen.getCreatedAt(),
                    gen.getRecipientEmail(),
                    linkedInName,
                    liPosted,
                    email != null && email.isEmailSent(),
                    email != null ? email.getSubject() : null,
                    blogDtos
            );
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @GetMapping("/api/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).build();
        }

        Long userId = principal.getId();
        String tenantId = principal.getTenantId();

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime monthStart = now.with(TemporalAdjusters.firstDayOfMonth()).withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime weekStart = now.minusDays(now.getDayOfWeek().getValue() - 1L).withHour(0).withMinute(0).withSecond(0).withNano(0);

        long totalCampaigns = generationRepository.countByUserIdAndTenantId(userId, tenantId);
        long thisMonthCampaigns = generationRepository.countByUserIdAndTenantIdAndCreatedAtBetween(userId, tenantId, monthStart, now);
        long thisWeekCampaigns = generationRepository.countByUserIdAndTenantIdAndCreatedAtBetween(userId, tenantId, weekStart, now);
        long totalLinkedInPosted = blogArticleRepository.countByGenerationUserIdAndPostedToLinkedInTrue(userId);
        long totalEmailsSent = marketingEmailRepository.countByGenerationUserIdAndEmailSentTrue(userId);

        Optional<LinkedInSession> session = linkedInSessionRepository.findByTenantId(tenantId).stream().findFirst();
        String linkedInName = session
                .map(s -> s.getLinkedInName() != null ? s.getLinkedInName() : s.getProfileId())
                .orElse(null);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCampaigns", totalCampaigns);
        stats.put("thisMonthCampaigns", thisMonthCampaigns);
        stats.put("thisWeekCampaigns", thisWeekCampaigns);
        stats.put("totalLinkedInPosted", totalLinkedInPosted);
        stats.put("totalEmailsSent", totalEmailsSent);
        stats.put("linkedInName", linkedInName);
        stats.put("linkedInConnected", session.isPresent());

        return ResponseEntity.ok(stats);
    }
}
