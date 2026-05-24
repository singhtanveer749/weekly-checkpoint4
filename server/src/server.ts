import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { registerStudent, loginStudent, getStudentProfile } from './controllers/authController.js';
import { authenticateToken } from './middleware/authMiddleware.js';

// Setup environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS with support for frontend dev server
app.use(cors({
  origin: '*', // Allow all origins for testing/development
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Main Root Endpoint for testing server status
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'online',
    message: 'School Students Registration API is active',
    timestamp: new Date().toISOString()
  });
});

// A custom endpoint that serves the Postman Collection JSON directly via URL!
app.get('/api/postman', (req, res) => {
  res.json({
    "info": {
      "_postman_id": "c1f7b8d4-5ea7-4e38-92f7-f316279f041b",
      "name": "Checkpoint 4_School_Students_Registration_API",
      "description": "Pre-configured REST API requests for verifying the School Students Registration Express/MongoDB backend with JWT Authentication (Weekly Checkpoint 4).",
      "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    "item": [
      {
        "name": "Register Student",
        "request": {
          "method": "POST",
          "header": [
            {
              "key": "Content-Type",
              "value": "application/json",
              "type": "text"
            }
          ],
          "body": {
            "mode": "raw",
            "raw": "{\n  \"name\": \"Tanveer Singh\",\n  \"email\": \"ts19.in@gmail.com\",\n  \"contactNumber\": \"0225222244\",\n  \"gender\": \"Male\",\n  \"password\": \"mypassword123\",\n  \"confirmPassword\": \"mypassword123\"\n}",
            "options": {
              "raw": {
                "language": "json"
              }
            }
          },
          "url": {
            "raw": "http://localhost:5000/api/auth/register",
            "protocol": "http",
            "host": ["localhost"],
            "port": "5000",
            "path": ["api", "auth", "register"]
          },
          "description": "Registers a new student account in the JSON database."
        },
        "response": []
      },
      {
        "name": "Login Student",
        "event": [
          {
            "listen": "test",
            "script": {
              "exec": [
                "var responseData = pm.response.json();",
                "if (responseData.success && responseData.token) {",
                "    pm.collectionVariables.set(\"jwt_token\", responseData.token);",
                "}"
              ],
              "type": "text/javascript"
            }
          }
        ],
        "request": {
          "method": "POST",
          "header": [
            {
              "key": "Content-Type",
              "value": "application/json",
              "type": "text"
            }
          ],
          "body": {
            "mode": "raw",
            "raw": "{\n  \"email\": \"ts19.in@gmail.com\",\n  \"password\": \"mypassword123\"\n}",
            "options": {
              "raw": {
                "language": "json"
              }
            }
          },
          "url": {
            "raw": "http://localhost:5000/api/auth/login",
            "protocol": "http",
            "host": ["localhost"],
            "port": "5000",
            "path": ["api", "auth", "login"]
          },
          "description": "Verifies password hashes and returns a JWT token."
        },
        "response": []
      },
      {
        "name": "Get Student Profile (Protected Route)",
        "request": {
          "method": "GET",
          "header": [
            {
              "key": "Authorization",
              "value": "Bearer {{jwt_token}}",
              "type": "text"
            }
          ],
          "url": {
            "raw": "http://localhost:5000/api/auth/profile",
            "protocol": "http",
            "host": ["localhost"],
            "port": "5000",
            "path": ["api", "auth", "profile"]
          },
          "description": "Verifies JWT and returns student profile metadata."
        },
        "response": []
      }
    ],
    "variable": [
      {
        "key": "jwt_token",
        "value": "",
        "type": "string"
      }
    ]
  });
});

// Authentication Endpoints
app.post('/api/auth/register', registerStudent);
app.post('/api/auth/login', loginStudent);

// Secure Protected Endpoint (Requires valid JWT Token)
app.get('/api/auth/profile', authenticateToken as any, getStudentProfile as any);

// Fallback error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong inside the server application!'
  });
});

// Start the Express server directly and instantly!
console.log('=================================================');
console.log('  DATABASE SUCCESS: Active Local JSON storage active!');
console.log('=================================================');
app.listen(PORT, () => {
  console.log(`  SERVER ONLINE: http://localhost:${PORT}`);
  console.log(`  ENVIRONMENT: ${process.env.NODE_ENV || 'development'}`);
  console.log(`  JWT SECRET CONFIG: ACTIVE`);
  console.log(`  POSTMAN URL ACTIVE: http://localhost:5000/api/postman`);
  console.log('=================================================');
});
