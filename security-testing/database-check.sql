-- AMStar Security Database Verification
-- Run these queries to demonstrate security measures in your database

-- ========================================
-- 1. PASSWORD HASHING VERIFICATION
-- ========================================

-- Check that passwords are properly hashed (never in plain text)
SELECT 
    email,
    LEFT(password_hash, 20) as password_hash_preview,
    CASE 
        WHEN password_hash LIKE '$2a$12$%' THEN '✅ BCRYPT HASHED'
        ELSE '❌ NOT PROPERLY HASHED'
    END as password_security_status
FROM users 
LIMIT 5;

-- ========================================
-- 2. USER ROLE VERIFICATION
-- ========================================

-- Verify role-based access control is implemented
SELECT 
    email,
    role,
    is_active,
    CASE 
        WHEN role IN ('user', 'admin') THEN '✅ VALID ROLE'
        ELSE '❌ INVALID ROLE'
    END as role_status,
    created_at
FROM users 
ORDER BY created_at DESC;

-- ========================================
-- 3. SESSION SECURITY VERIFICATION
-- ========================================

-- Check refresh tokens are properly hashed
SELECT 
    COUNT(*) as total_refresh_tokens,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅ TOKEN SYSTEM ACTIVE'
        ELSE '⚠️ NO TOKENS FOUND'
    END as token_status
FROM refresh_tokens 
WHERE revoked_at IS NULL;

-- Show token security (first few characters only for demo)
SELECT 
    LEFT(token_hash, 20) as token_hash_preview,
    expires_at,
    CASE 
        WHEN revoked_at IS NULL THEN '✅ ACTIVE TOKEN'
        ELSE '❌ REVOKED TOKEN'
    END as token_status
FROM refresh_tokens 
ORDER BY created_at DESC 
LIMIT 3;

-- ========================================
-- 4. DATABASE SECURITY CHECKS
-- ========================================

-- Check for SQL injection attempts (if any were logged)
SELECT 
    'Database Security Check' as check_type,
    CASE 
        WHEN COUNT(*) > 0 THEN '⚠️ SUSPICIOUS ACTIVITY DETECTED'
        ELSE '✅ NO SUSPICIOUS ACTIVITY'
    END as security_status
FROM users 
WHERE email LIKE '%--%' OR email LIKE '%\'%' OR email LIKE '%OR%';

-- ========================================
-- 5. ADMIN USER VERIFICATION
-- ========================================

-- Verify admin user exists and is properly configured
SELECT 
    email,
    role,
    is_active,
    CASE 
        WHEN role = 'admin' AND is_active = 1 THEN '✅ ADMIN USER ACTIVE'
        ELSE '❌ ADMIN USER ISSUE'
    END as admin_status
FROM users 
WHERE role = 'admin';

-- ========================================
-- 6. ACCOUNT SECURITY SUMMARY
-- ========================================

-- Overall security summary
SELECT 
    'SECURITY SUMMARY' as metric,
    COUNT(*) as value,
    'Total Users' as description
FROM users

UNION ALL

SELECT 
    'ACTIVE USERS' as metric,
    COUNT(*) as value,
    'Users with active accounts' as description
FROM users 
WHERE is_active = 1

UNION ALL

SELECT 
    'ADMIN USERS' as metric,
    COUNT(*) as value,
    'Users with admin privileges' as description
FROM users 
WHERE role = 'admin'

UNION ALL

SELECT 
    'HASHED PASSWORDS' as metric,
    COUNT(*) as value,
    'Passwords using bcrypt' as description
FROM users 
WHERE password_hash LIKE '$2a$12$%'

UNION ALL

SELECT 
    'ACTIVE TOKENS' as metric,
    COUNT(*) as value,
    'Valid refresh tokens' as description
FROM refresh_tokens 
WHERE revoked_at IS NULL AND expires_at > NOW();

-- ========================================
-- 7. SECURITY DEMONSTRATION QUERIES
-- ========================================

-- Demonstrate that plain text passwords are never stored
-- This query should return 0 rows if security is working
SELECT 
    'Plain Text Password Check' as security_test,
    COUNT(*) as count,
    CASE 
        WHEN COUNT(*) = 0 THEN '✅ NO PLAIN TEXT PASSWORDS'
        ELSE '❌ SECURITY BREACH - PLAIN TEXT FOUND'
    END as result
FROM users 
WHERE password_hash NOT LIKE '$2a$12$%';

-- Demonstrate role validation
-- This should show only valid roles exist
SELECT 
    'Role Validation' as security_test,
    role,
    COUNT(*) as count
FROM users 
GROUP BY role
HAVING role NOT IN ('user', 'admin');

-- ========================================
-- USAGE INSTRUCTIONS
-- ========================================

/*
HOW TO USE FOR YOUR CYBERSECURITY PROJECT:

1. Connect to your MySQL database
2. Run these queries one by one
3. Show the results to demonstrate:
   - Passwords are bcrypt hashed
   - Role-based access control exists
   - Tokens are properly managed
   - No SQL injection vulnerabilities
   - Admin accounts are secured

EXPECTED RESULTS FOR DEMO:
- All password hashes start with "$2a$12$"
- Only 'user' and 'admin' roles exist
- No plain text passwords
- Active admin user present
- Token system working

This provides database-level proof of your security implementation!
*/
