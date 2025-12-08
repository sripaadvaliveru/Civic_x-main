# API v1 - Testing Guide

## Quick Test Commands

### 1. Test API Info
```bash
curl http://localhost:4000/api/v1
```

Expected: API version info and available endpoints

### 2. Test Get All Issues (No Auth)
```bash
curl http://localhost:4000/api/v1/issues
```

### 3. Test with Pagination
```bash
curl "http://localhost:4000/api/v1/issues?page=1&limit=5"
```

### 4. Test Filter by Status
```bash
curl "http://localhost:4000/api/v1/issues?status=Pending"
```

### 5. Test Analytics Stats
```bash  
curl http://localhost:4000/api/v1/analytics/stats
```

### 6. Test Trends
```bash
curl "http://localhost:4000/api/v1/analytics/trends?period=day"
```

### 7. Test Nearby Issues
```bash
curl "http://localhost:4000/api/v1/issues/nearby?lat=28.6139&lng=77.2090&radius=10"
```

---

## Testing with API Key

Set API key in your `.env` file:
```
API_KEYS=test_key_123,production_key_456
```

Then test:
```bash
curl -H "X-API-Key: test_key_123" http://localhost:4000/api/v1/issues
```

---

## Rate Limit Testing

Send multiple requests quickly to test rate limiting:
```bash
for i in {1..105}; do
  curl http://localhost:4000/api/v1/issues
done
```

After 100 requests, you should see rate limit error.

---

## Response Examples

### Success
```json
{
  "success": true,
  "data": [...],
  "message": "Issues retrieved successfully",
  "timestamp": "2024-12-08T..."
}
```

### Pagination
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  },
  "message": "..."
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests..."
  },
  "timestamp": "..."
}
```
