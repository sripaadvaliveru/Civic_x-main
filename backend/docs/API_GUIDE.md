# Civic Connect API v1 Documentation

## Base URL
```
http://localhost:4000/api/v1
```

## Authentication
Include your API key in the request header:
```
X-API-Key: your_api_key_here
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Success message",
  "timestamp": "2024-12-08T18:58:00Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description"
  },
  "timestamp": "2024-12-08T18:58:00Z"
}
```

### Paginated Response
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  },
  "message": "Success message",
  "timestamp": "2024-12-08T18:58:00Z"
}
```

---

## Endpoints

### Issues API

#### Get All Issues
```http
GET /api/v1/issues
```

**Query Parameters:**
| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| status | string | Filter by status (pending, acknowledged, in_progress, resolved) | - |
| category | string | Filter by category (roads, water, sanitation, etc.) | - |
| priority | string | Filter by priority (high, medium, low) | - |
| department | string | Filter by assigned department | - |
| from_date | date | Start date (YYYY-MM-DD) | - |
| to_date | date | End date (YYYY-MM-DD) | - |
| lat | number | Latitude for geographic search | - |
| lng | number | Longitude for geographic search | - |
| radius | number | Search radius in km (with lat/lng) | 5 |
| page | number | Page number | 1 |
| limit | number | Items per page | 20 |
|  sort | string | Sort field:order (e.g., createdAt:desc) | createdAt:desc |

**Example Request:**
```bash
curl -X GET "http://localhost:4000/api/v1/issues?status=pending&page=1&limit=10" \
  -H "X-API-Key: your_api_key"
```

**Example Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "123abc",
      "category": "Roads",
      "status": "Pending",
      "priority": "high",
      "description": "Pothole on Main Street",
      "location": {
        "address": "123 Main St",
        "lat": 28.6139,
        "lng": 77.2090
      },
      "reporter": {
        "name": "John Doe",
        "phone": "1234567890"
      },
      "reportedDate": "2024-12-08T10:30:00Z",
      "images": ["url1", "url2"]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "pages": 5
  },
  "message": "Issues retrieved successfully"
}
```

---

#### Get Single Issue
```http
GET /api/v1/issues/:id
```

**Example:**
```bash
curl -X GET "http://localhost:4000/api/v1/issues/674e1234abc567def890" \
  -H "X-API-Key: your_api_key"
```

---

####Get Issues by Category
```http
GET /api/v1/issues/category/:category
```

**Example:**
```bash
curl -X GET "http://localhost:4000/api/v1/issues/category/Roads?page=1" \
  -H "X-API-Key: your_api_key"
```

---

#### Get Nearby Issues
```http
GET /api/v1/issues/nearby?lat=28.6139&lng=77.2090&radius=5
```

**Query Parameters:**
- `lat` (required): Latitude
- `lng` (required): Longitude  
- `radius`: Search radius in km (default: 5)
- `page`: Page number
- `limit`: Results per page

**Example:**
```bash
curl -X GET "http://localhost:4000/api/v1/issues/nearby?lat=28.6139&lng=77.2090&radius=10" \
  -H "X-API-Key: your_api_key"
```

---

### Analytics API

#### Get Overall Statistics
```http
GET /api/v1/analytics/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 500,
    "byStatus": {
      "Pending": 150,
      "Acknowledged": 100,
      "In Progress": 150,
      "Resolved": 100
    },
    "byCategory": {
      "Roads": 200,
      "Water": 150,
      "Sanitation": 100,
      "Electricity": 50
    },
    "byPriority": {
      "high": 100,
      "medium": 250,
      "low": 150
    },
    "avgResolutionTimeMs": 172800000,
    "avgResolutionTimeHours": 48
  }
}
```

---

#### Get Trends
```http
GET /api/v1/analytics/trends?period=day&from_date=2024-12-01&to_date=2024-12-31
```

**Query Parameters:**
- `period`: day | week | month | year
- `from_date`: Start date (YYYY-MM-DD)
- `to_date`: End date (YYYY-MM-DD)

**Response:**
```json
{
  "success": true,
  "data": {
    "period": "day",
    "data": [
      {
        "date": "2024-12-01",
        "total": 15,
        "resolved": 8,
        "pending": 7,
        "resolutionRate": "53.33"
      }
    ]
  }
}
```

---

#### Get Heatmap Data
```http
GET /api/v1/analytics/heatmap
```

Returns all issues with geographic coordinates for heatmap visualization.

---

#### Get Department Statistics
```http
GET /api/v1/analytics/department
```

Returns performance metrics for each department.

---

## Rate Limits

| Endpoint Type | Limit |
|--------------|-------|
| Read operations | 300 requests / 15 min |
| Write operations | 20 requests / 15 min |
| Authentication | 5 requests / 15 min |

## Error Codes

| Code | Description |
|------|-------------|
| `API_KEY_MISSING` | No API key provided |
| `INVALID_API_KEY` | Invalid API key |
| `RATE_LIMIT_EXCEEDED` | Too many requests |
| `VALIDATION_ERROR` | Input validation failed |
| `NOT_FOUND` | Resource not found |
| `SERVER_ERROR` | Internal server error |
| `UNAUTHORIZED` | Not authenticated |
| `FORBIDDEN` | Insufficient permissions |

---

## Examples

### JavaScript (fetch)
```javascript
const response = await fetch('http://localhost:4000/api/v1/issues?status=pending', {
  headers: {
    'X-API-Key': 'your_api_key'
  }
});
const data = await response.json();
```

### Python (requests)
```python
import requests

headers = {'X-API-Key': 'your_api_key'}
response = requests.get('http://localhost:4000/api/v1/issues', headers=headers)
data = response.json()
```

### cURL
```bash
curl -X GET "http://localhost:4000/api/v1/issues" \
  -H "X-API-Key: your_api_key"
```

---

## Next Steps

1. Get your API key from the admin dashboard
2. Test endpoints using the examples above
3. Integrate into your application
4. Contact support for questions

---

## Changelog

**v1.0.0** (2024-12-08)
- Initial release
- Issues CRUD operations
- Analytics endpoints
- Rate limiting
- Standardized responses
