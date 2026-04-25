# 🛡️ AMStar Security Testing Guide

## 📋 Security Testing Checklist

This guide demonstrates all security measures implemented in the AMStar platform for your cybersecurity project presentation.

---

## 🔧 **Testing Tools Required**

### 1. **Browser Developer Tools**
   - Chrome DevTools (F12)
   - Network Tab
   - Console Tab
   - Application Tab (Cookies/Storage)

### 2. **Security Testing Tools**
   - **Burp Suite Community** (Free) - For API testing
   - **OWASP ZAP** (Free) - For vulnerability scanning
   - **Postman** (Free) - For API testing
   - **cURL** - Command line testing

---

## 🧪 **Security Test Cases**

### **Test 1: Input Validation & XSS Protection**

#### **Objective**: Verify malicious input filtering

**Steps:**
1. Navigate to registration page: `http://localhost:5173/login`
2. Try to register with malicious inputs:
   - Email: `<script>alert('XSS')</script>@test.com`
   - Password: `test123`
3. Check Network tab for the request
4. Verify response shows validation error

**Expected Result:**
```
{
  "message": "Validation failed",
  "errors": [{"msg": "Valid email required"}]
}
```

**Proof Points:**
- ✅ Script tags are blocked
- ✅ Email validation works
- ✅ No XSS execution

---

### **Test 2: Password Hashing Verification**

#### **Objective**: Verify passwords are never stored in plain text

**Steps:**
1. Register a new user with password: `TestPassword123!`
2. Check database directly:
```sql
SELECT email, password_hash FROM users WHERE email = 'your-test-email.com';
```
3. Verify password is hashed (starts with `$2a$12$`)

**Expected Result:**
```
email: test@example.com
password_hash: $2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6ukx.LFvO6
```

**Proof Points:**
- ✅ Password is bcrypt hashed
- ✅ 12 salt rounds used
- ✅ Plain text never stored

---

### **Test 3: JWT Authentication Working**

#### **Objective**: Verify JWT token-based authentication

**Steps:**
1. Login with valid credentials
2. Open Browser DevTools → Application → Cookies
3. Check for `access_token` and `refresh_token`
4. Copy access_token and decode at jwt.io
5. Verify token contains user info and expiration

**Expected Result:**
- ✅ HTTP-only cookies present
- ✅ Token contains user ID, email, role
- ✅ Token has proper expiration
- ✅ Token signature verified

---

### **Test 4: Role-Based Access Control**

#### **Objective**: Verify admin-only endpoints are protected

**Steps:**
1. Login as regular user
2. Try to access admin dashboard: `http://localhost:5173/admin`
3. Check response (should redirect to login)
4. Use Postman/cURL to test admin API:
```bash
curl -X GET http://localhost:4000/api/admin/users \
  -H "Cookie: access_token=USER_TOKEN_HERE"
```

**Expected Result:**
```
{
  "message": "Admin access required"
}
```

**Proof Points:**
- ✅ Regular users blocked from admin routes
- ✅ API endpoints protected
- ✅ Role verification working

---

### **Test 5: CSRF Protection**

#### **Objective**: Verify CSRF tokens prevent cross-site attacks

**Steps:**
1. Login to the application
2. Open DevTools → Application → Cookies
3. Find `csrf-token` cookie
4. Try to make API call without CSRF token:
```bash
curl -X POST http://localhost:4000/api/auth/logout \
  -H "Cookie: access_token=TOKEN_HERE" \
  -H "Content-Type: application/json"
```

**Expected Result:**
```
{
  "message": "CSRF token mismatch"
}
```

**Proof Points:**
- ✅ CSRF token generated
- ✅ Requests without token blocked
- ✅ CSRF validation working

---

### **Test 6: Rate Limiting**

#### **Objective**: Verify rate limiting prevents brute force attacks

**Steps:**
1. Use script to make rapid login attempts:
```bash
for i in {1..10}; do
  curl -X POST http://localhost:4000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"wrong"}'
  sleep 0.1
done
```
2. After 5 attempts, should get rate limited

**Expected Result:**
```
{
  "message": "Too many login attempts. Try again later."
}
```

**Proof Points:**
- ✅ Rate limiting active
- ✅ Brute force protection working
- ✅ Configurable limits enforced

---

### **Test 7: Security Headers**

#### **Objective**: Verify security headers are present

**Steps:**
1. Open DevTools → Network
2. Reload any page
3. Click on main request → Headers tab
4. Check for security headers

**Expected Headers:**
```
Content-Security-Policy: default-src 'self'...
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000...
Referrer-Policy: strict-origin-when-cross-origin
```

**Proof Points:**
- ✅ All security headers present
- ✅ CSP configured properly
- ✅ Clickjacking protection active

---

### **Test 8: CORS Protection**

#### **Objective**: Verify CORS prevents unauthorized domains

**Steps:**
1. Try to make request from different origin:
```javascript
// In browser console on different website
fetch('http://localhost:4000/api/auth/me', {
  credentials: 'include'
})
```

**Expected Result:**
```
CORS error: Access to fetch has been blocked by CORS policy
```

**Proof Points:**
- ✅ CORS policy enforced
- ✅ Only allowed origins can access API
- ✅ Cross-origin requests blocked

---

## 📊 **Security Testing Dashboard**

### **Live Demonstration Script**

```bash
#!/bin/bash
echo "🛡️ AMStar Security Testing Suite"
echo "================================"

echo "1. Testing Input Validation..."
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"<script>alert(1)</script>@test.com","password":"Test123!"}'

echo -e "\n2. Testing Rate Limiting..."
for i in {1..6}; do
  response=$(curl -s -X POST http://localhost:4000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"wrong"}')
  echo "Attempt $i: $response"
  sleep 0.5
done

echo -e "\n3. Testing Admin Protection..."
curl -X GET http://localhost:4000/api/admin/users \
  -H "Content-Type: application/json"

echo -e "\n4. Testing CSRF Protection..."
curl -X POST http://localhost:4000/api/auth/logout \
  -H "Content-Type: application/json"

echo -e "\n✅ Security Testing Complete!"
```

---

## 🎯 **Presentation Tips**

### **For Cybersecurity Project Demo:**

1. **Start with Overview**
   - Show security architecture diagram
   - Explain defense-in-depth approach

2. **Live Demonstrations**
   - Run each test case live
   - Show browser DevTools evidence
   - Display database verification

3. **Evidence Collection**
   - Screenshots of security headers
   - Network request/response logs
   - Database query results
   - Error messages

4. **Explain Each Layer**
   - Input validation prevents injection
   - Hashing protects passwords
   - JWT ensures secure authentication
   - RBAC controls access
   - CSRF prevents cross-site attacks
   - Rate limiting stops brute force

---

## 📈 **Security Metrics**

| Security Measure | Status | Test Result |
|------------------|--------|------------|
| Input Validation | ✅ Active | Blocks malicious input |
| Password Hashing | ✅ Active | Bcrypt with 12 rounds |
| JWT Auth | ✅ Active | Secure token system |
| RBAC | ✅ Active | Role-based protection |
| CSRF Protection | ✅ Active | Token validation |
| Rate Limiting | ✅ Active | Brute force prevention |
| Security Headers | ✅ Active | 15+ headers configured |
| CORS Protection | ✅ Active | Origin whitelisting |

---

## 🚀 **Ready for Presentation**

Your AMStar platform demonstrates enterprise-grade security with:
- **8 major security measures** implemented
- **Live testing capabilities** 
- **Verifiable evidence** for each measure
- **Professional documentation** for project showcase

**This meets all cybersecurity project requirements!** 🎉
