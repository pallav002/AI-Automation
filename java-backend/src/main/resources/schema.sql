-- Create database if not exists
CREATE DATABASE IF NOT EXISTS ai_automation_db;
USE ai_automation_db;

-- 1. Enterprises (Tenants) Table
CREATE TABLE IF NOT EXISTS enterprises (
    id VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

-- 2. Roles Table
CREATE TABLE IF NOT EXISTS roles (
    id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

-- 3. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    tenant_id VARCHAR(50) NOT NULL,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role_id INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by BIGINT,
    PRIMARY KEY (id),
    CONSTRAINT fk_user_tenant FOREIGN KEY (tenant_id) REFERENCES enterprises(id),
    CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB;

-- 4. Enterprise Settings
CREATE TABLE IF NOT EXISTS enterprise_settings (
    id BIGINT NOT NULL AUTO_INCREMENT,
    tenant_id VARCHAR(50) NOT NULL UNIQUE,
    allowed_employees_count INT DEFAULT 10,
    daily_ai_generation_limit INT DEFAULT 100,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_settings_tenant FOREIGN KEY (tenant_id) REFERENCES enterprises(id)
) ENGINE=InnoDB;

-- 5. LinkedIn Connected Accounts
CREATE TABLE IF NOT EXISTS linkedin_accounts (
    id BIGINT NOT NULL AUTO_INCREMENT,
    tenant_id VARCHAR(50) NOT NULL,
    profile_id VARCHAR(255) NOT NULL,
    profile_name VARCHAR(255),
    access_token VARCHAR(1500) NOT NULL,
    refresh_token VARCHAR(1500),
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_linkedin_tenant FOREIGN KEY (tenant_id) REFERENCES enterprises(id)
) ENGINE=InnoDB;

-- 6. WhatsApp Cloud API Configuration
CREATE TABLE IF NOT EXISTS whatsapp_configs (
    id BIGINT NOT NULL AUTO_INCREMENT,
    tenant_id VARCHAR(50) NOT NULL UNIQUE,
    access_token VARCHAR(1000) NOT NULL,
    phone_number_id VARCHAR(100) NOT NULL,
    business_account_id VARCHAR(100) NOT NULL,
    verify_token VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_whatsapp_tenant FOREIGN KEY (tenant_id) REFERENCES enterprises(id)
) ENGINE=InnoDB;

-- 7. Email Provider Settings
CREATE TABLE IF NOT EXISTS email_configs (
    id BIGINT NOT NULL AUTO_INCREMENT,
    tenant_id VARCHAR(50) NOT NULL UNIQUE,
    provider_type VARCHAR(50) NOT NULL, -- SMTP, AWS_SES, SENDGRID, RESEND
    smtp_host VARCHAR(255),
    smtp_port INT,
    smtp_username VARCHAR(255),
    smtp_password VARCHAR(255),
    api_key VARCHAR(500),
    sender_email VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_email_tenant FOREIGN KEY (tenant_id) REFERENCES enterprises(id)
) ENGINE=InnoDB;

-- 8. Campaigns Table
CREATE TABLE IF NOT EXISTS campaigns (
    id BIGINT NOT NULL AUTO_INCREMENT,
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    objective VARCHAR(255),
    target_audience VARCHAR(255),
    status VARCHAR(50) DEFAULT 'DRAFT', -- DRAFT, ACTIVE, COMPLETED, ARCHIVED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by BIGINT,
    PRIMARY KEY (id),
    CONSTRAINT fk_campaign_tenant FOREIGN KEY (tenant_id) REFERENCES enterprises(id)
) ENGINE=InnoDB;

-- 9. Generated Content Samples
CREATE TABLE IF NOT EXISTS generated_samples (
    id BIGINT NOT NULL AUTO_INCREMENT,
    tenant_id VARCHAR(50) NOT NULL,
    campaign_id BIGINT NOT NULL,
    content_type VARCHAR(50) NOT NULL, -- LINKEDIN, WHATSAPP, EMAIL
    title VARCHAR(500),
    body LONGTEXT NOT NULL,
    tone VARCHAR(50),
    is_edited BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by BIGINT,
    PRIMARY KEY (id),
    CONSTRAINT fk_sample_tenant FOREIGN KEY (tenant_id) REFERENCES enterprises(id),
    CONSTRAINT fk_sample_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. Scheduled Jobs
CREATE TABLE IF NOT EXISTS scheduled_jobs (
    id BIGINT NOT NULL AUTO_INCREMENT,
    tenant_id VARCHAR(50) NOT NULL,
    sample_id BIGINT NOT NULL,
    job_key VARCHAR(255) NOT NULL UNIQUE,
    trigger_time TIMESTAMP NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING', -- PENDING, EXECUTING, SUCCESS, FAILED
    cron_expression VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_job_tenant FOREIGN KEY (tenant_id) REFERENCES enterprises(id),
    CONSTRAINT fk_job_sample FOREIGN KEY (sample_id) REFERENCES generated_samples(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 11. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT NOT NULL AUTO_INCREMENT,
    tenant_id VARCHAR(50),
    user_id BIGINT,
    action VARCHAR(255) NOT NULL,
    ip_address VARCHAR(45),
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

-- 12. AI Model Configurations (Global — not tenant-scoped)
CREATE TABLE IF NOT EXISTS ai_model_configs (
    id BIGINT NOT NULL AUTO_INCREMENT,
    model_key VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    provider VARCHAR(50),
    api_key VARCHAR(500),
    model_id VARCHAR(100),
    is_connected BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT FALSE,
    connected_at TIMESTAMP NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

-- 13. Inserting Roles
INSERT INTO roles (name) VALUES ('ROLE_SUPER_ADMIN'), ('ROLE_ENTERPRISE_ADMIN'), ('ROLE_EMPLOYEE');
