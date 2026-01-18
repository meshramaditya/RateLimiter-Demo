// ------------------------------------------------------------
// README.md (Usage Documentation)
// ------------------------------------------------------------


/*
# Express Rate Limiting Middleware


## Features
- Limits requests per IP per route.
- Supports in-memory or MongoDB storage.
- Returns HTTP 429 when limit is exceeded.
- Configurable per route or globally.


## Installation


```bash
npm install express mongoose
```

## File Structure


```
project-root/
│
├── rateLimiter.js
├── app.js
└── README.md
```


## Usage


### 1. Import Middleware

```js
const rateLimiter = require('./rateLimiter');
```


### 2. Apply Globally


```js
app.use(rateLimiter({ windowMs: 60000, max: 100, store: 'memory' }));
```


### 3. Apply Per Route


```js
app.get('/login', rateLimiter({ windowMs: 60000, max: 5, store: 'mongo' }), handler);
```

## Configuration Options


| Option   | Type   | Default | Description                     |
|----------|--------|---------|---------------------------------|
| windowMs | number | 60000   | Time window in milliseconds     |
| max      | number | 60      | Max requests per window         |
| store    | string | memory  | 'memory' or 'mongo'             |
| message  | string | default | Error message on limit exceeded |


## Notes
- Use MongoDB store for distributed systems.
- In-memory store is suitable for small or single-instance apps.
- For production, consider Redis for better performance.


*/