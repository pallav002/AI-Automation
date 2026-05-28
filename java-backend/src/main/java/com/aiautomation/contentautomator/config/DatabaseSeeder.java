package com.aiautomation.contentautomator.config;

import com.aiautomation.contentautomator.entity.AiModelConfig;
import com.aiautomation.contentautomator.entity.Enterprise;
import com.aiautomation.contentautomator.entity.Role;
import com.aiautomation.contentautomator.entity.User;
import com.aiautomation.contentautomator.repository.AiModelConfigRepository;
import com.aiautomation.contentautomator.repository.EnterpriseRepository;
import com.aiautomation.contentautomator.repository.RoleRepository;
import com.aiautomation.contentautomator.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Optional;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private EnterpriseRepository enterpriseRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AiModelConfigRepository aiModelConfigRepository;

    @Override
    public void run(String... args) throws Exception {
        System.out.println("====== [DatabaseSeeder] Starting Database Verification ======");

        // 1. Seed Roles
        seedRole("ROLE_SUPER_ADMIN");
        seedRole("ROLE_ENTERPRISE_ADMIN");
        seedRole("ROLE_EMPLOYEE");

        // Fetch populated roles for users
        Role superAdminRole = roleRepository.findByName("ROLE_SUPER_ADMIN").get();
        Role enterpriseAdminRole = roleRepository.findByName("ROLE_ENTERPRISE_ADMIN").get();
        Role employeeRole = roleRepository.findByName("ROLE_EMPLOYEE").get();

        // 2. Seed System / Super Admin Enterprise Context
        if (!enterpriseRepository.existsById("system")) {
            System.out.println("[DatabaseSeeder] Seeding 'system' Enterprise Context...");
            Enterprise systemEnterprise = new Enterprise();
            systemEnterprise.setId("system");
            systemEnterprise.setName("System Administration");
            systemEnterprise.setDomain("system.aiautomation.com");
            enterpriseRepository.save(systemEnterprise);
        }

        // 3. Seed Default Super Admin User
        if (!userRepository.existsByUsername("superadmin")) {
            System.out.println("[DatabaseSeeder] Seeding default 'superadmin' User...");
            User superAdmin = new User();
            superAdmin.setTenantId("system");
            superAdmin.setUsername("superadmin");
            superAdmin.setPassword(passwordEncoder.encode("SuperAdmin@123"));
            superAdmin.setEmail("superadmin@aiautomation.com");
            superAdmin.setRole(superAdminRole);
            superAdmin.setFirstName("Super");
            superAdmin.setLastName("Admin");
            superAdmin.setActive(true);
            userRepository.save(superAdmin);
        } else {
            // Force-sync password to SuperAdmin@123 in case of old hash from previous runs
            userRepository.findByUsername("superadmin").ifPresent(u -> {
                if (!passwordEncoder.matches("SuperAdmin@123", u.getPassword())) {
                    u.setPassword(passwordEncoder.encode("SuperAdmin@123"));
                    userRepository.save(u);
                    System.out.println("[DatabaseSeeder] Synced superadmin password to SuperAdmin@123");
                }
            });
        }

        // 4. Seed Demo Enterprise Context
        if (!enterpriseRepository.existsById("demo-enterprise")) {
            System.out.println("[DatabaseSeeder] Seeding demo enterprise 'demo-enterprise'...");
            Enterprise demoEnterprise = new Enterprise();
            demoEnterprise.setId("demo-enterprise");
            demoEnterprise.setName("Demo Enterprise Corp");
            demoEnterprise.setDomain("demo.com");
            enterpriseRepository.save(demoEnterprise);
        }

        // 5. Seed Demo Enterprise Admin User
        if (!userRepository.existsByUsername("enterpriseadmin")) {
            System.out.println("[DatabaseSeeder] Seeding demo 'enterpriseadmin'...");
            User entAdmin = new User();
            entAdmin.setTenantId("demo-enterprise");
            entAdmin.setUsername("enterpriseadmin");
            entAdmin.setPassword(passwordEncoder.encode("EnterpriseAdmin@123"));
            entAdmin.setEmail("admin@demo.com");
            entAdmin.setRole(enterpriseAdminRole);
            entAdmin.setFirstName("Enterprise");
            entAdmin.setLastName("Admin");
            entAdmin.setActive(true);
            userRepository.save(entAdmin);
        } else {
            userRepository.findByUsername("enterpriseadmin").ifPresent(u -> {
                if (!passwordEncoder.matches("EnterpriseAdmin@123", u.getPassword())) {
                    u.setPassword(passwordEncoder.encode("EnterpriseAdmin@123"));
                    userRepository.save(u);
                    System.out.println("[DatabaseSeeder] Synced enterpriseadmin password to EnterpriseAdmin@123");
                }
            });
        }

        // 6. Seed Demo Employee User
        if (!userRepository.existsByUsername("demoemployee")) {
            System.out.println("[DatabaseSeeder] Seeding demo 'demoemployee'...");
            User employee = new User();
            employee.setTenantId("demo-enterprise");
            employee.setUsername("demoemployee");
            employee.setPassword(passwordEncoder.encode("Employee@123"));
            employee.setEmail("employee@demo.com");
            employee.setRole(employeeRole);
            employee.setFirstName("Demo");
            employee.setLastName("Employee");
            employee.setActive(true);
            userRepository.save(employee);
        } else {
            userRepository.findByUsername("demoemployee").ifPresent(u -> {
                if (!passwordEncoder.matches("Employee@123", u.getPassword())) {
                    u.setPassword(passwordEncoder.encode("Employee@123"));
                    userRepository.save(u);
                    System.out.println("[DatabaseSeeder] Synced demoemployee password to Employee@123");
                }
            });
        }

        // 7. Seed AI Model Configs
        seedAiModel("GEMINI", "Google Gemini 1.5 Flash", "Google", "gemini-1.5-flash",
                geminiApiKey != null && !geminiApiKey.isBlank() && !geminiApiKey.contains("your_gemini") ? geminiApiKey : null,
                true);
        seedAiModel("OPENAI", "OpenAI GPT-4o", "OpenAI", "gpt-4o", null, false);
        seedAiModel("ANTHROPIC", "Anthropic Claude 3.5 Sonnet", "Anthropic", "claude-sonnet-4-6", null, false);

        System.out.println("====== [DatabaseSeeder] Database Seeding/Verification Completed Successfully ======");
    }

    private void seedRole(String name) {
        Optional<Role> roleOpt = roleRepository.findByName(name);
        if (roleOpt.isEmpty()) {
            System.out.println("[DatabaseSeeder] Seeding Role: " + name);
            Role role = new Role();
            role.setName(name);
            roleRepository.save(role);
        }
    }

    private void seedAiModel(String modelKey, String displayName, String provider, String modelId, String apiKey, boolean makeActive) {
        if (aiModelConfigRepository.findByModelKey(modelKey).isEmpty()) {
            System.out.println("[DatabaseSeeder] Seeding AI Model: " + displayName);
            AiModelConfig model = new AiModelConfig();
            model.setModelKey(modelKey);
            model.setDisplayName(displayName);
            model.setProvider(provider);
            model.setModelId(modelId);
            boolean hasKey = apiKey != null && !apiKey.isBlank();
            model.setApiKey(apiKey);
            model.setConnected(hasKey);
            model.setActive(hasKey && makeActive);
            if (hasKey) model.setConnectedAt(LocalDateTime.now());
            aiModelConfigRepository.save(model);
        }
    }
}
