package com.aiautomation.contentautomator.controller;

import com.aiautomation.contentautomator.entity.Enterprise;
import com.aiautomation.contentautomator.entity.EnterpriseSettings;
import com.aiautomation.contentautomator.entity.Role;
import com.aiautomation.contentautomator.entity.User;
import com.aiautomation.contentautomator.repository.EnterpriseRepository;
import com.aiautomation.contentautomator.repository.EnterpriseSettingsRepository;
import com.aiautomation.contentautomator.repository.RoleRepository;
import com.aiautomation.contentautomator.repository.UserRepository;
import com.aiautomation.contentautomator.security.JwtTokenProvider;
import com.aiautomation.contentautomator.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private EnterpriseRepository enterpriseRepository;

    @Autowired
    private EnterpriseSettingsRepository enterpriseSettingsRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody Map<String, String> loginRequest) {
        String username = loginRequest.get("username");
        String password = loginRequest.get("password");

        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(username, password)
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);

            UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
            String jwt = tokenProvider.generateToken(authentication, principal.getTenantId());

            String role = principal.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .findFirst().orElse("ROLE_EMPLOYEE");

            Map<String, Object> response = new HashMap<>();
            response.put("token", jwt);
            response.put("username", principal.getUsername());
            response.put("role", role);
            response.put("tenantId", principal.getTenantId());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("message", "Authentication failed: " + e.getMessage());
            errorResponse.put("errorClass", e.getClass().getName());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorResponse);
        }
    }

    @PostMapping("/test-login")
    public ResponseEntity<?> testLogin(@RequestBody Map<String, String> loginRequest) {
        String username = loginRequest.get("username");
        String password = loginRequest.get("password");
        Map<String, Object> debug = new HashMap<>();
        try {
            Optional<User> userOpt = userRepository.findByUsername(username);
            debug.put("userPresent", userOpt.isPresent());
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                debug.put("username", user.getUsername());
                debug.put("tenantId", user.getTenantId());
                debug.put("role", user.getRole() != null ? user.getRole().getName() : "null");
                debug.put("hashedPassword", user.getPassword());
                boolean matches = passwordEncoder.matches(password, user.getPassword());
                debug.put("passwordMatches", matches);
            }
        } catch (Exception e) {
            debug.put("error", e.getMessage());
            debug.put("errorClass", e.getClass().getName());
        }
        return ResponseEntity.ok(debug);
    }

    @PostMapping("/register-tenant")
    public ResponseEntity<?> registerTenant(@RequestBody Map<String, String> registerRequest) {
        String tenantId = registerRequest.get("tenantId");
        String enterpriseName = registerRequest.get("name");
        String domain = registerRequest.get("domain");
        String industry = registerRequest.get("industry");
        String phone = registerRequest.get("phone");
        String gstNo = registerRequest.get("gstNo");
        String address = registerRequest.get("address");
        String username = registerRequest.get("username");
        String password = registerRequest.get("password");
        String email = registerRequest.get("email");

        // Parse initial limits (optional — default to 10 / 100 if not provided)
        int maxEmployees = 10;
        int dailyGenLimit = 100;
        try {
            String me = registerRequest.get("maxEmployees");
            if (me != null && !me.isBlank()) maxEmployees = Math.max(1, Integer.parseInt(me));
        } catch (NumberFormatException ignored) {}
        try {
            String dg = registerRequest.get("dailyGenerationLimit");
            if (dg != null && !dg.isBlank()) dailyGenLimit = Math.max(1, Integer.parseInt(dg));
        } catch (NumberFormatException ignored) {}

        if (enterpriseRepository.existsById(tenantId)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "Tenant ID already exists"));
        }

        if (userRepository.existsByUsername(username)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "Username already exists"));
        }

        // 1. Create Enterprise
        Enterprise enterprise = new Enterprise();
        enterprise.setId(tenantId);
        enterprise.setName(enterpriseName);
        enterprise.setDomain(domain);
        if (industry != null && !industry.isBlank()) enterprise.setIndustry(industry);
        if (phone != null && !phone.isBlank()) enterprise.setPhone(phone);
        if (gstNo != null && !gstNo.isBlank()) enterprise.setGstNo(gstNo);
        if (address != null && !address.isBlank()) enterprise.setAddress(address);
        enterpriseRepository.save(enterprise);

        // 2. Create EnterpriseSettings immediately with SuperAdmin-defined limits
        EnterpriseSettings settings = new EnterpriseSettings();
        settings.setTenantId(tenantId);
        settings.setAllowedEmployeesCount(maxEmployees);
        settings.setDailyAiGenerationLimit(dailyGenLimit);
        enterpriseSettingsRepository.save(settings);

        // 3. Fetch Enterprise Admin Role
        Role adminRole = roleRepository.findByName("ROLE_ENTERPRISE_ADMIN")
                .orElseThrow(() -> new IllegalStateException("Role ROLE_ENTERPRISE_ADMIN not found"));

        // 4. Create Enterprise Admin User
        User user = new User();
        user.setTenantId(tenantId);
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(password));
        user.setEmail(email);
        user.setRole(adminRole);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Enterprise and Admin registered successfully!"));
    }

    @PostMapping("/register-employee")
    public ResponseEntity<?> registerEmployee(@RequestBody Map<String, String> registerRequest) {
        // Authenticate the current User making request
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();

        String username    = registerRequest.get("username");
        String password    = registerRequest.get("password");
        String email       = registerRequest.get("email");
        String firstName   = registerRequest.get("firstName");
        String lastName    = registerRequest.get("lastName");
        String phone       = registerRequest.get("phone");
        String designation = registerRequest.get("designation");

        if (userRepository.existsByUsername(username)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "Username already exists"));
        }

        Role employeeRole = roleRepository.findByName("ROLE_EMPLOYEE")
                .orElseThrow(() -> new IllegalStateException("Role ROLE_EMPLOYEE not found"));

        User user = new User();
        user.setTenantId(principal.getTenantId());
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(password));
        user.setEmail(email);
        if (firstName != null && !firstName.isBlank()) user.setFirstName(firstName);
        if (lastName  != null && !lastName.isBlank())  user.setLastName(lastName);
        if (phone     != null && !phone.isBlank())     user.setPhone(phone);
        if (designation != null && !designation.isBlank()) user.setDesignation(designation);
        user.setRole(employeeRole);
        user.setCreatedBy(principal.getId());
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Employee registered successfully!"));
    }
}
