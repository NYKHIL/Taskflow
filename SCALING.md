# Production Scaling Guide

This document outlines strategies and best practices for scaling the TaskFlow application in production environments.

## Backend Scaling Strategies

### 1. Horizontal Scaling with Load Balancers

#### Docker Containerization
```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

#### Docker Compose for Multi-Instance Deployment
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000-5002:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/taskflow
    depends_on:
      - mongo
    deploy:
      replicas: 3

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - app

  mongo:
    image: mongo:6
    volumes:
      - mongo_data:/data/db
    environment:
      - MONGO_INITDB_ROOT_USERNAME=admin
      - MONGO_INITDB_ROOT_PASSWORD=password

volumes:
  mongo_data:
```

#### NGINX Load Balancer Configuration
```nginx
upstream backend {
    server app:5000;
    server app:5001;
    server app:5002;
}

server {
    listen 80;
    
    location /api {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }
}
```

### 2. Database Optimization

#### MongoDB Scaling
```javascript
// Connection with replica set
const mongoose = require('mongoose');

mongoose.connect('mongodb://mongo1:27017,mongo2:27017,mongo3:27017/taskflow?replicaSet=rs0', {
  readPreference: 'secondaryPreferred',
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
});

// Indexing strategy
db.tasks.createIndex({ user: 1, createdAt: -1 });
db.tasks.createIndex({ user: 1, status: 1 });
db.tasks.createIndex({ user: 1, priority: 1 });
db.tasks.createIndex({ title: "text", description: "text" });
db.users.createIndex({ email: 1 }, { unique: true });
```

#### Database Sharding Strategy
```javascript
// Shard key based on user ID
sh.shardCollection("taskflow.tasks", { "user": 1 });
sh.shardCollection("taskflow.users", { "_id": "hashed" });
```

### 3. Caching Layer

#### Redis Implementation
```javascript
const redis = require('redis');
const client = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD
});

// Cache user sessions
const cacheUserSession = async (userId, userData) => {
  await client.setex(`user:${userId}`, 3600, JSON.stringify(userData));
};

// Cache frequent queries
const cacheTaskList = async (userId, filters, tasks) => {
  const key = `tasks:${userId}:${JSON.stringify(filters)}`;
  await client.setex(key, 300, JSON.stringify(tasks));
};
```

### 4. Message Queue for Background Jobs

#### Bull Queue Implementation
```javascript
const Queue = require('bull');
const emailQueue = new Queue('email processing', {
  redis: { port: 6379, host: '127.0.0.1' }
});

// Process email notifications
emailQueue.process('send notification', async (job) => {
  const { userId, taskId, type } = job.data;
  // Send email notification
  await sendTaskNotification(userId, taskId, type);
});

// Add job to queue
const notifyTaskDue = async (taskId) => {
  await emailQueue.add('send notification', {
    userId: task.user,
    taskId: task._id,
    type: 'due_reminder'
  }, {
    delay: calculateDelayUntilDue(task.dueDate)
  });
};
```

## Token Refresh Strategy

### JWT Refresh Token Implementation

#### Backend Changes
```javascript
// Generate access and refresh tokens
const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '15m'
  });
  
  const refreshToken = jwt.sign({ id: userId }, process.env.REFRESH_SECRET, {
    expiresIn: '7d'
  });
  
  return { accessToken, refreshToken };
};

// Refresh token endpoint
app.post('/api/auth/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  
  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }
    
    const tokens = generateTokens(user._id);
    res.json(tokens);
  } catch (error) {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
});
```

#### Frontend Token Management
```javascript
// Token refresh interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post('/api/auth/refresh', { refreshToken });
        
        const { accessToken } = response.data;
        localStorage.setItem('token', accessToken);
        
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);
```

## Frontend Performance Optimization

### 1. Code Splitting and Lazy Loading
```javascript
import { lazy, Suspense } from 'react';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </Suspense>
  );
}
```

### 2. React Query for Data Management
```javascript
import { useQuery, useMutation, useQueryClient } from 'react-query';

const useTasks = (filters) => {
  return useQuery(
    ['tasks', filters],
    () => tasksAPI.getTasks(filters),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    }
  );
};

const useCreateTask = () => {
  const queryClient = useQueryClient();
  
  return useMutation(tasksAPI.createTask, {
    onSuccess: () => {
      queryClient.invalidateQueries('tasks');
    },
  });
};
```

### 3. Virtual Scrolling for Large Lists
```javascript
import { FixedSizeList as List } from 'react-window';

const TaskList = ({ tasks }) => {
  const Row = ({ index, style }) => (
    <div style={style}>
      <TaskCard task={tasks[index]} />
    </div>
  );

  return (
    <List
      height={600}
      itemCount={tasks.length}
      itemSize={200}
      width="100%"
    >
      {Row}
    </List>
  );
};
```

## Monitoring and Observability

### 1. Application Monitoring
```javascript
const prometheus = require('prom-client');

// Custom metrics
const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status']
});

const taskOperations = new prometheus.Counter({
  name: 'task_operations_total',
  help: 'Total number of task operations',
  labelNames: ['operation', 'status']
});

// Middleware to track metrics
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    httpRequestDuration
      .labels(req.method, req.route?.path || req.path, res.statusCode)
      .observe(duration);
  });
  
  next();
});
```

### 2. Health Checks
```javascript
app.get('/health', async (req, res) => {
  const health = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    services: {
      database: 'OK',
      redis: 'OK'
    }
  };

  try {
    // Check database connection
    await mongoose.connection.db.admin().ping();
  } catch (error) {
    health.services.database = 'ERROR';
    health.status = 'ERROR';
  }

  try {
    // Check Redis connection
    await client.ping();
  } catch (error) {
    health.services.redis = 'ERROR';
    health.status = 'ERROR';
  }

  const statusCode = health.status === 'OK' ? 200 : 503;
  res.status(statusCode).json(health);
});
```

## Security Enhancements

### 1. Rate Limiting per User
```javascript
const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');

const createRateLimiter = (windowMs, max) => rateLimit({
  store: new RedisStore({
    client: redisClient,
  }),
  windowMs,
  max,
  keyGenerator: (req) => req.user?.id || req.ip,
  message: 'Too many requests from this user'
});

// Different limits for different endpoints
app.use('/api/auth', createRateLimiter(15 * 60 * 1000, 5)); // 5 requests per 15 minutes
app.use('/api/tasks', createRateLimiter(60 * 1000, 100)); // 100 requests per minute
```

### 2. Input Sanitization
```javascript
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss');

app.use(mongoSanitize());

const sanitizeInput = (req, res, next) => {
  if (req.body) {
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string') {
        req.body[key] = xss(req.body[key]);
      }
    });
  }
  next();
};

app.use(sanitizeInput);
```

## Deployment Checklist

### Production Environment Variables
```bash
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://username:password@host:port/database
JWT_SECRET=your-super-secure-jwt-secret-256-bits-long
REFRESH_SECRET=your-super-secure-refresh-secret-256-bits-long
REDIS_URL=redis://username:password@host:port
BCRYPT_ROUNDS=12
```

### CI/CD Pipeline (GitHub Actions)
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: |
          cd backend && npm ci
          cd ../frontend && npm ci
          
      - name: Run tests
        run: |
          cd backend && npm test
          cd ../frontend && npm test
          
      - name: Build frontend
        run: cd frontend && npm run build
        
      - name: Deploy to production
        run: |
          # Your deployment script here
          docker build -t taskflow .
          docker push your-registry/taskflow:latest
```

This scaling guide provides a comprehensive roadmap for taking your TaskFlow application from development to production-ready deployment with proper scaling, monitoring, and security measures.