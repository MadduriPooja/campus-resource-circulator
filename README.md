# 🎓 Campus Resource Circulator

### Share Smarter. Learn Together.

Campus Resource Circulator, also known as **CampusCircle**, is a full-stack web application designed to help college students share, borrow, and manage educational resources within their campus.

The platform encourages resource sharing, collaboration, and sustainability by connecting students who have useful resources with students who need them.

---

## 📌 Project Overview

Students often need textbooks, study notes, calculators, and other academic resources for a limited period.

CampusCircle provides a centralized platform where students can:

- Share educational resources.
- Discover resources available on campus.
- Request resources from other students.
- Approve or reject borrowing requests.
- Track borrowed and returned resources.
- Manage their own resource listings.

---

## ✨ Key Features

### 🔐 Student Authentication
- Student registration and login.
- Password hashing using BCrypt.
- Session-based authentication.
- Logout functionality.

### 📊 Student Dashboard
- Modern and responsive interface.
- Resource statistics.
- Search functionality.
- Category-based filtering.

### 📚 Resource Management
- Add new resources.
- View available resources.
- Manage personal resource listings.
- Track resource availability.

### 🤝 Borrowing System
- Send borrowing requests.
- View sent requests.
- View received requests.
- Approve or reject requests.
- Track request status.

### 🔄 Return Tracking
- Mark approved resources as returned.
- Update resource availability.
- Track borrowing history.

---

## 📸 Application Screenshots

### 🔐 Login and Registration

![Login and Registration](screenshots/login.png)

### 📊 Student Dashboard

![Student Dashboard](screenshots/dashboard.png)

### ➕ Add Resource

![Add Resource](screenshots/add-resource.png)

### 📦 My Resources

![My Resources](screenshots/my-resources.png)

### 🤝 Borrowing Requests

![Borrowing Requests](screenshots/borrow-requests.png)

---

## 🛠️ Technology Stack

| Component | Technologies |
|-----------|--------------|
| Frontend | React.js, JavaScript, HTML, CSS |
| Backend | Java, Spring Boot |
| Security | Spring Security, BCrypt |
| Database | MongoDB |
| API | REST APIs |
| Version Control | Git, GitHub |
| Development Tools | VS Code, Command Prompt |

---

## 📁 Project Structure

```text
campus-resource-circulator/
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── pom.xml
│   └── mvnw.cmd
│
├── campus-resource-circulator/
│   ├── public/
│   ├── src/
│   │   ├── auth/
│   │   ├── requests/
│   │   ├── resources/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Install the following:

- Java JDK 17 or later
- Node.js and npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/campus-resource-circulator.git
```

Replace `YOUR_USERNAME` with your GitHub username.

### 2. Start MongoDB

Ensure your local MongoDB server is running.

The application uses the following database by default:

```text
campus_resource_circulator
```

### 3. Run the Backend

Open Command Prompt inside the backend folder:

```cmd
cd backend
mvnw.cmd spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

### 4. Run the Frontend

Open another Command Prompt window:

```cmd
cd campus-resource-circulator
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 🔄 How It Works

1. A student registers or logs in.
2. The student explores available campus resources.
3. Resource owners upload books, notes, or other items.
4. Another student sends a borrowing request.
5. The resource owner approves or rejects the request.
6. An approved resource is marked as borrowed.
7. After the resource is returned, its availability is updated.

---

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`

### Resources

- `GET /api/resources`
- `POST /api/resources`
- `GET /api/resources/mine`
- `PATCH /api/resources/{resourceId}/status`

### Borrowing Requests

- `POST /api/borrow-requests/{resourceId}`
- `GET /api/borrow-requests/sent`
- `GET /api/borrow-requests/received`
- `PATCH /api/borrow-requests/{requestId}/status`

---

## 🌱 Project Objectives

- Encourage sustainable resource sharing.
- Reduce unnecessary academic expenses.
- Improve accessibility to educational materials.
- Promote collaboration among students.
- Simplify campus resource management.

---

## 🚧 Project Status

**Core functionality implemented and tested locally.**

Current features include student authentication, resource management, borrowing requests, approvals, and return tracking.

Production security checks and cloud deployment are still in progress.

---

## 🔮 Future Enhancements

- Email notifications.
- Student profile management.
- Resource image uploads.
- Advanced search and filtering.
- Admin dashboard.
- Resource ratings and feedback.
- Mobile application.

---

## 👩‍💻 Author

**Pooja**

Computer Science and Engineering Student

---

## ⭐ Support

If you find this project useful, consider giving the repository a star!

