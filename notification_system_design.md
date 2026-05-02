# Stage 1

## Notification System REST API Design

### Base URL

```text
/api/v1
```

---

## 1. Get User Notifications

### Endpoints


### /schedule
<img width="1919" height="1069" alt="Screenshot_20260502_114237" src="https://github.com/user-attachments/assets/6e10ff00-b30a-48ab-b137-5f8e64acaadf" />

### /notification 


<img width="1920" height="1080" alt="Screenshot_20260502_121849" src="https://github.com/user-attachments/assets/474f7658-f35c-49ce-bb20-839b61598c88" />



### Headers

```json
{
  "Authorization": "Bearer <token>"
}
```

### Query Parameters

| Parameter | Type | Description |
|---|---|---|
| page | number | Pagination page |
| limit | number | Notifications per page |
| isRead | boolean | Filter read/unread |
| type | string | Filter by notification type |

### Response

```json
{
  "success": true,
  "page": 1,
  "limit": 10,
  "notifications": [
    {
      "id": "1",
      "type": "Placement",
      "message": "Google hiring",
      "isRead": false,
      "createdAt": "2026-05-02T10:00:00Z"
    }
  ]
}
```

---

## 2. Create Notification

### Endpoint

```http
POST /api/v1/notifications
```

### Headers

```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

### Request Body

```json
{
  "type": "Placement",
  "message": "Amazon hiring"
}
```

### Response

```json
{
  "success": true,
  "notificationId": "abc123"
}
```

---

## 3. Mark Notification as Read

### Endpoint

```http
PATCH /api/v1/notifications/:id/read
```

### Response

```json
{
  "success": true,
  "message": "Notification marked as read"
}
```

---

## 4. Delete Notification

### Endpoint

```http
DELETE /api/v1/notifications/:id
```

### Response

```json
{
  "success": true,
  "message": "Notification deleted"
}
```

---

## Real-Time Notification Strategy

The system will use WebSockets for real-time notifications. Each connected student client subscribes to their notification channel. Whenever a new notification is generated, the backend pushes the event instantly without requiring polling.

WebSocket benefits:
- Low latency delivery
- Reduced repeated API calls
- Better scalability for live updates
- Improved user experience


# Stage 2

## Database Choice

I would use PostgreSQL for the notification platform because the system requires:
- Strong consistency
- Structured relationships
- Efficient filtering and pagination
- Reliable transactional updates
- Flexible indexing support

PostgreSQL provides excellent support for large-scale querying, indexing, JSON fields, partitioning, and concurrent operations.

---

## Database Schema

### notifications

| Column | Type |
|---|---|
| id | UUID |
| student_id | BIGINT |
| type | VARCHAR |
| message | TEXT |
| is_read | BOOLEAN |
| created_at | TIMESTAMP |

---

## students

| Column | Type |
|---|---|
| id | BIGINT |
| name | VARCHAR |
| email | VARCHAR |

---

## Indexes

### notifications table

```sql
CREATE INDEX idx_notifications_student_id
ON notifications(student_id);

CREATE INDEX idx_notifications_created_at
ON notifications(created_at DESC);

CREATE INDEX idx_notifications_is_read
ON notifications(is_read);

CREATE INDEX idx_notifications_type
ON notifications(type);
```

---

## Scaling Problems

As notification volume increases:
- Queries become slower
- Large table scans increase latency
- Concurrent writes increase lock contention
- Database memory usage increases
- Sorting operations become expensive

---

## Scaling Solutions

### 1. Pagination

Use cursor-based pagination instead of offset pagination for better performance.

---

### 2. Partitioning

Partition notifications table by:
- month
- year
- student_id ranges

This reduces query scan size.

---

### 3. Read Replicas

Use read replicas to distribute heavy read traffic.

---

### 4. Redis Caching

Store recent notifications in Redis to reduce database hits.

---

### 5. Background Workers

Use asynchronous workers for:
- email sending
- push notifications
- retries
- bulk notification processing

---

## Example Queries

### Fetch unread notifications

```sql
SELECT *
FROM notifications
WHERE student_id = 1042
AND is_read = false
ORDER BY created_at DESC
LIMIT 20;
```

---

### Fetch placement notifications

```sql
SELECT *
FROM notifications
WHERE type = 'Placement'
ORDER BY created_at DESC;
```


# Stage 3

## Query Analysis

### Existing Query

```sql
SELECT *
FROM notifications
WHERE studentID = 1042
AND isRead = false
ORDER BY createdAt DESC;
```

---

## Is This Query Accurate?

Yes, the query correctly fetches unread notifications for a student sorted by newest first.

However, performance becomes slower as data volume grows because:
- the table size increases
- sorting large datasets becomes expensive
- missing indexes force sequential scans

---

## Why Is It Slow?

Possible reasons:
- No composite index exists
- Full table scan occurs
- Sorting operation requires additional memory
- Large unread notification volume per student

Without indexing, computational complexity approaches:

```text
O(n log n)
```

because the database scans rows and sorts them.

---

## Better Index Strategy

Instead of indexing every column separately, create a composite index matching the query pattern.

### Recommended Index

```sql
CREATE INDEX idx_notifications_student_unread_created
ON notifications(studentID, isRead, createdAt DESC);
```

Benefits:
- Faster filtering
- Faster sorting
- Reduced disk reads
- Better query planner optimization

Expected complexity improves closer to:

```text
O(log n)
```

---

## Why Not Index Every Column?

Adding indexes on every column is not effective because:
- inserts become slower
- updates become slower
- storage usage increases
- index maintenance overhead increases
- query planner complexity increases

Indexes should only be created for:
- frequently filtered columns
- sorting columns
- join columns

---

## Query for Placement Notifications in Last 7 Days

```sql
SELECT *
FROM notifications
WHERE notificationType = 'Placement'
AND createdAt >= NOW() - INTERVAL '7 days';
```

---

## Recommended Index for Placement Query

```sql
CREATE INDEX idx_notifications_type_created
ON notifications(notificationType, createdAt DESC);
```

# Stage 4

## Notification Priority Algorithm

The system prioritizes notifications using:
- notification type importance
- recency
- urgency

Each notification receives a computed priority score.

---

## Priority Formula

```text
Priority Score =
Type Weight + Recency Score + Urgency Bonus
```

---

## Type Weights

| Notification Type | Weight |
|---|---|
| Placement | 10 |
| Result | 7 |
| Event | 5 |
| General | 3 |

---

## Recency Calculation

More recent notifications receive higher scores.

Example:

```text
Recency Score = max(1, 24 - ageInHours)
```

This ensures newer notifications are surfaced first.

---

## Urgency Bonus

Notifications marked urgent receive additional weight.

```text
Urgency Bonus = 5
```

---

## Example Calculation

### Notification

```text
Type: Placement
Age: 2 hours
Urgent: true
```

### Score

```text
10 + (24 - 2) + 5 = 37
```

---

## Complexity Analysis

### Sorting Complexity

If there are n notifications:

```text
O(n log n)
```

because notifications must be sorted by priority score.

---

## Scalability Improvements

For very large systems:
- use Redis sorted sets
- precompute scores asynchronously
- shard notifications by user groups
- use Kafka queues for ingestion
- process notifications using worker pipelines

---

## Fault Tolerance

The system handles failures using:
- retry queues
- dead-letter queues
- database replication
- monitoring and alerts
- rate limiting

---

## Final Architecture

### Components

1. API Gateway
2. Authentication Service
3. Notification Service
4. PostgreSQL Database
5. Redis Cache
6. Worker Queue
7. WebSocket Gateway

---

## Flow

```text
Client
   ↓
API Gateway
   ↓
Notification Service
   ↓
PostgreSQL + Redis
   ↓
WebSocket Gateway
   ↓
Real-Time Notification Delivery
```
