package com.aiautomation.contentautomator.repository;

import com.aiautomation.contentautomator.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    boolean existsByUsername(String username);
    List<User> findByTenantIdOrderByIdAsc(String tenantId);
    long countByTenantId(String tenantId);
    void deleteByTenantId(String tenantId);
}
