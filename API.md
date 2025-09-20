# API Documentation

## Base URL
- Development: `http://localhost:5000/api`
- Production: `https://your-api-domain.com/api`

## Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Authentication Endpoints

#### POST /auth/register
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com", 
  "password": "password123",
  "role": "alumni",
  "graduationYear": "2020",
  "degree": "Computer Science Engineering"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { ... },
    "token": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

#### POST /auth/login
Login user.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### GET /auth/me
Get current user information.

**Headers:**
```
Authorization: Bearer <token>
```

### User Endpoints

#### GET /users/profile/:id?
Get user profile (own profile if no ID provided).

#### PUT /users/profile
Update user profile.

#### POST /users/profile/image
Upload profile image.

#### GET /users/search
Search users with filters.

**Query Parameters:**
- `query`: Search term
- `role`: Filter by role (student/alumni)
- `graduationYear`: Filter by graduation year
- `industry`: Filter by industry
- `location`: Filter by location
- `skills`: Comma-separated skills
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 20)

### Post Endpoints

#### GET /posts
Get feed posts with pagination.

**Query Parameters:**
- `page`: Page number
- `limit`: Posts per page
- `category`: Filter by category
- `author`: Filter by author ID

#### POST /posts
Create a new post.

**Request Body:**
```json
{
  "content": "Post content here",
  "type": "text",
  "category": "professional",
  "tags": ["networking", "career"]
}
```

#### GET /posts/:id
Get specific post with comments.

#### PUT /posts/:id
Update post (author only).

#### DELETE /posts/:id
Delete post (author or admin only).

#### POST /posts/:id/like
Like or unlike a post.

#### POST /posts/:id/comment
Add comment to post.

**Request Body:**
```json
{
  "content": "Great post!"
}
```

### Event Endpoints

#### GET /events
Get events list.

**Query Parameters:**
- `type`: Filter by event type
- `upcoming`: Show only upcoming events
- `registered`: Show user's registered events

#### POST /events
Create new event (admin/alumni only).

**Request Body:**
```json
{
  "title": "Career Guidance Webinar",
  "description": "Event description",
  "type": "webinar",
  "startDate": "2024-04-01T14:00:00Z",
  "endDate": "2024-04-01T15:30:00Z",
  "venue": "online",
  "meetingDetails": {
    "platform": "google-meet",
    "meetingLink": "https://meet.google.com/abc-def-ghi"
  }
}
```

#### GET /events/:id
Get specific event details.

#### POST /events/:id/register
Register for event.

#### DELETE /events/:id/register
Cancel event registration.

### Message Endpoints

#### GET /messages/chats
Get user's chat rooms.

#### POST /messages/chat
Create new chat room.

#### GET /messages/chat/:id
Get messages from specific chat.

#### POST /messages/chat/:id
Send message to chat room.

### Admin Endpoints

#### GET /admin/users
Get all users (admin only).

#### PUT /admin/users/:id
Update user details (admin only).

#### DELETE /admin/users/:id
Deactivate user (admin only).

#### GET /admin/stats
Get platform statistics (admin only).

## Error Responses

All endpoints return errors in this format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

## Rate Limiting

- Authentication endpoints: 10 requests per 15 minutes
- General API endpoints: 100 requests per 15 minutes
- File upload endpoints: 20 requests per 15 minutes

## WebSocket Events (Socket.IO)

### Client Events
- `authenticate` - Authenticate socket connection
- `join_chat` - Join chat room
- `send_message` - Send message
- `typing_start` - Start typing indicator
- `typing_stop` - Stop typing indicator

### Server Events
- `authenticated` - Authentication successful
- `new_message` - New message received
- `user_online` - User came online
- `user_offline` - User went offline
- `notification` - New notification
