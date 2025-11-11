# API Client Migration Guide

## Overview
The new centralized API client (`apiClient`) automatically handles authentication errors (401 responses) by triggering logout. This ensures consistent behavior across all API calls.

## How to Use

### Basic Usage
Replace direct `fetch` calls with `apiClient` methods:

```typescript
// OLD WAY ❌
const response = await fetch('/api/some-endpoint', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    credentials: 'include'
});
const result = await response.json();

// NEW WAY ✅
const result = await apiClient.post('/api/some-endpoint', data);
```

### Available Methods
- `apiClient.get(endpoint, options?)` - GET requests
- `apiClient.post(endpoint, body?, options?)` - POST requests  
- `apiClient.put(endpoint, body?, options?)` - PUT requests
- `apiClient.delete(endpoint, options?)` - DELETE requests
- `apiClient.request(endpoint, options)` - Custom requests

### Error Handling
The API client automatically:
- Handles 401 errors by triggering logout
- Throws meaningful error messages
- Handles network errors gracefully

```typescript
try {
    const result = await apiClient.post('/api/some-endpoint', data);
    // Handle success
} catch (error) {
    // Error is already handled by the API client
    // 401 errors trigger automatic logout
    // Other errors are thrown with meaningful messages
    console.error('API call failed:', error.message);
}
```

### Skip Auth Check (Advanced)
For endpoints that shouldn't trigger logout on 401:

```typescript
const result = await apiClient.post('/api/public-endpoint', data, {
    skipAuthCheck: true
});
```

## Migration Examples

### Example 1: Simple API Call
```typescript
// Before
const response = await fetch('/api/get-user', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'include'
});
const data = await response.json();
if (!response.ok) {
    if (response.status === 401) {
        // Handle logout manually
    }
    throw new Error(data.message);
}

// After
const data = await apiClient.post('/api/get-user', payload);
```

### Example 2: With Custom Headers
```typescript
// Before
const response = await fetch('/api/upload', {
    method: 'POST',
    headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': 'Bearer token'
    },
    body: formData,
    credentials: 'include'
});

// After
const response = await apiClient.post('/api/upload', formData, {
    headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': 'Bearer token'
    }
});
```

### Example 3: GET Request with Query Params
```typescript
// Before
const response = await fetch(`/api/data?page=${page}&limit=${limit}`, {
    credentials: 'include'
});

// After
const response = await apiClient.get(`/api/data?page=${page}&limit=${limit}`);
```

## Benefits

1. **Automatic Logout**: 401 errors automatically trigger logout
2. **Consistent Error Handling**: All API calls handle errors the same way
3. **Cleaner Code**: Less boilerplate for common patterns
4. **Type Safety**: Better TypeScript support
5. **Centralized Configuration**: Easy to modify behavior globally

## Files Already Migrated
- `getUserFromServer()` - ✅ Migrated
- `getUsernameChangeInfoFromServer()` - ✅ Migrated  
- `loadDecks()` - ✅ Migrated

## Next Steps
1. Replace remaining `fetch` calls with `apiClient`
2. Remove manual 401 error handling from components
3. Test authentication flow thoroughly
