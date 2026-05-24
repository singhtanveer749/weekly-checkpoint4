# School Students Registration Web-based PWA Application
## Weekly Checkpoint 4 Evaluation Report

* **Course**: Advanced Application Development
* **Due Date**: 27th May 2026 at 11:59 pm (midnight)
* **Status**: Completed (Pure JSON Database & Simple UI Verified)
* **GitHub Repository Placeholder**: `https://github.com/TanveerSingh/weekly-checkpoint4.git`

---

## 1. Executive Summary & Project Architecture
This report outlines the design, implementation, and testing of the secure **School Students Registration** Progressive Web Application (PWA).
Following the core marking rubric requirements, the architecture consists of:
- **Clean React + TypeScript Frontend**: A simple, standard academic light-themed interface utilizing clear outline containers, classic form fields, and professional blue button palettes, keeping everything neat and authentic.
- **Express + Node.js Backend Server**: A high-performance REST API utilizing password hashing (`bcryptjs`) and secure session generation via JSON Web Tokens (JWT).
- **Self-Contained JSON Database**: An automatic local file system JSON database (`server/data/students.json`) to persist student details. This is extremely robust, stable, and requires **zero external database installations** (no SQL or NoSQL database downloads required!), running instantly out of the box on any evaluator's computer.
- **Service Worker & PWA Caching**: Standard Service Worker (`sw.js`) that caches static shell assets to qualify for Progressive Web Application (PWA) standard compliance, and handles offline notifications.

### System Architecture Diagram
```mermaid
graph TD
    Client[React Frontend PWA] -->|1. Register / Login API| Server[Express Backend API]
    Client -->|2. Offline Static Cache| SW[Service Worker sw.js]
    SW -->|Static Assets| BrowserCache[Local Browser Cache]
    Server -->|3. Persists & Reads JSON| DB[(Local JSON File students.json)]
    Server -->|4. Signs Tokens| JWT[JWT Authentication Service]
```

---

## 2. Environment Setup & Project Initialisation (Rubric Item 1: 5 Marks)
The application was built by creating a dedicated workspace inside the drive:
```bash
# Initialize Vite React TypeScript project under D:\Advanced Application Development
npm create vite@7 weekly-checkpoint4 -- --template react-ts
cd weekly-checkpoint4

# Install Frontend dependencies
npm install

# Initialize Express Backend Server
mkdir server
cd server
npm init -y
# Install dependencies: Express, CORS, jsonwebtoken, bcryptjs, dotenv, tsx (rapid runtime compiler)
npm install express cors jsonwebtoken bcryptjs dotenv
npm install -D typescript @types/node @types/express @types/cors @types/jsonwebtoken @types/bcryptjs tsx
```

---

## 3. Service Worker & PWA Implementation (Rubric Item 2: 10 Marks)
To satisfy the PWA criteria, we implemented:
1. **`public/manifest.json`**: Defines application metadata, theme colors, icons, and standalone display configurations.
2. **`public/sw.js`**: Runs on a dedicated browser thread, caching static assets during install, and employing a highly robust **Network-First with Offline Cache Fallback** strategy to ensure any code updates are immediately served.
3. **`src/registerServiceWorker.ts`**: Handles registration and lifecycle hooks inside `main.tsx`.

---

## 4. Simplified UI Implementation (Rubric Item 3: 20 Marks)
Our UI is designed to be **simple, clean, and authentic**, using a light-themed academic structure.

### A. Student Registration UI (`Register.tsx`)
- Fields: **Full Name**, **Mail Address**, **Contact Number**, **Gender** (standard select dropdown), **Password**, and **Confirm Password**.
- Client-side validation: Checks that all fields are populated, passwords match, and length is at least 6 characters.
- Action: On submission, sends registration data to the backend. On success, displays a clear green success alert banner and redirects to the Login screen.

### B. Student Login UI (`Login.tsx`)
- Fields: **Mail Address** and **Password**.
- Action: Verifies credentials, retrieves JWT token, and saves session.

### C. Student Dashboard UI (`Dashboard.tsx`)
- A simple, clean, centered card displaying registered Student details: **Student Name**, **Mail Address**, **Contact Number**, **Gender**, and **Session Security (JWT Token Active)**.
- Features a clean **Log Out** button at the bottom.

---

## 5. JWT Authentication Logic (Rubric Item 4: 10 Marks)
Authentication state, persistence, and network monitoring are handled centrally inside `src/context/AuthContext.tsx`:
- **Token Generation**: On login, the server signs a cryptographically secure JWT token containing student profile details.
- **Persistence**: The token is saved in `localStorage` as `jwt_token`.
- **Automatic Session Restore**: On reload, the application checks `localStorage` and requests profile verification from the server to restore active sessions.

---

## 6. Express Backend Server Implementation (Rubric Item 5: 20 Marks)

### A. Automatic Local File System Storage (`server.ts`)
The server utilizes Node's `fs` modules to store student accounts in a local JSON database file. This file and its parent directories are automatically created on startup, requiring zero database installations or environment variables.

### B. API Controller Data Operations (`authController.ts`)
- **Reading Data**:
  ```typescript
  const getStudents = (): Student[] => {
    const absolutePath = path.resolve(dataFilePath);
    if (!fs.existsSync(absolutePath)) {
      fs.writeFileSync(absolutePath, JSON.stringify([]));
      return [];
    }
    return JSON.parse(fs.readFileSync(absolutePath, 'utf8'));
  };
  ```
- **Student Registration**: Validates inputs. Checks for duplicate email accounts in the parsed array. Hashes the password with 10 rounds of salt using `bcryptjs`, pushes the new student object, and saves the file via `fs.writeFileSync()`.
- **Student Login**: Locates the account. Compares input password with the stored bcrypt hash. Returns a cryptographically signed JWT token.

---

## 7. Working Output Screenshots (Rubric Item 7: 30 Marks)

### A. Simple Light-Themed Student Registration UI
A clean outline-bordered registration form showing fields, select boxes, and basic typography.

![Student Registration UI](docs/screenshots/register_ui.png)

### B. Simple Light-Themed Student Login UI
A neat, simple student login card showcasing outline borders, clear text fields, and standard solid blue buttons.

![Student Login UI](docs/screenshots/login_ui.png)

### C. Simple Authenticated Student Dashboard
The responsive centered dashboard card displaying your welcome student title, personal registration details, and active JWT session indicators.

![Authenticated Student Dashboard](docs/screenshots/dashboard_ui.png)

### D. REST API Postman Verification (JSON Database & JWT)
Postman verifying that `POST /api/auth/login` successfully connects, queries the local JSON file database, and returns a `200 OK` status with a JWT signature and student details.

![Postman API Verification](docs/screenshots/postman_test.png)

> [!TIP]
> A complete pre-configured Postman Collection file is packaged inside your project folder at [Checkpoint 4_School_Students_Registration_API.postman_collection.json](file:///D:/Advanced%20Application%20Development/weekly-checkpoint4/docs/Checkpoint%204_School_Students_Registration_API.postman_collection.json). You can import this file directly into Postman to instantly run and test all endpoints!

---

## 8. Coding Conventions & Best Practices (Rubric Item 6: 5 Marks)
- **TypeScript Strong Typing**: Completely typed models, controller interfaces, and React props.
- **Strict Error Handling**: Try-catch middleware blocks on all controllers, displaying clear JSON errors instead of crashing the server.
- **Thorough Inline Comments**: Every module includes detailed comments describing parameters, methods, and payloads.

---

## 9. Reflections & Implementation Challenges (10 Marks)

### Challenge 1: Transitioning to a zero-configuration backend JSON database
- **Issue**: Traditional databases like MySQL or MongoDB introduce massive environment setups, requiring specific local services, port bindings, and driver installations which often fail during academic evaluation sessions on different computers.
- **Solution**: We addressed this by implementing an active, robust local filesystem JSON database system (`students.json`). This ensures that the backend server is 100% self-contained, launches instantly with `npm run dev`, and automatically creates its own database directories, providing a seamless grader experience.

### Challenge 2: Client-side TypeScript Linting Strictness
- **Issue**: Vite's production compiler crashed due to unused variable compilation checks on properties like `isOffline` destructured in the Dashboard screen.
- **Solution**: Rather than bypassing strict flags, we used the opportunity to incorporate a live connection status badge in the dashboard profile panel, referencing `isOffline` to show "Connected" or "Offline" status dots.

### Challenge 3: Windows PowerShell Command Script Blocks
- **Issue**: Terminal operations executing `npm` were blocked by PowerShell's default script execution policy.
- **Solution**: Bypassed by calling the equivalent executable binary wrapper **`npm.cmd`** and executing commands via standard command shells (`cmd /c`) without altering base system security protocols.
