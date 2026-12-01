# FixFlow – Product Repair & Warranty Management System

## 1. Project Overview

FixFlow is a full-stack web application designed to manage product repair requests, warranties, customers, technicians, and spare parts.

The system helps customers submit repair requests and allows administrators to manage repair operations efficiently.

## 2. Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML
- CSS
- Axios
- React Router

### Backend
- Java 21
- Spring Boot
- Spring Web
- Spring Data JPA
- Hibernate
- Maven
- REST API

### Database
- MySQL

## 3. User Roles

### Admin
- Login to admin dashboard.
- View total customers.
- View all repair requests.
- Assign technicians.
- Update repair status.
- Manage warranties.
- Manage spare parts.
- View dashboard statistics.

### Customer
- Register and login.
- View profile.
- Create repair requests.
- View repair status.
- Check product warranty.
- View repair history.

### Technician
- View assigned repair requests.
- View customer and product details.
- Update repair status.
- Add repair notes.
- Mark repair as completed.

## 4. Main Features

### 4.1 Authentication
- Customer registration.
- User login and logout.
- Password encryption.
- Role-based access.
- Admin and technician access.

### 4.2 Customer Management
- Add customer.
- View customers.
- Update customer details.
- Delete customer.
- Search customers.

### 4.3 Repair Management
- Create repair requests.
- View all repair requests.
- View repair details.
- Assign technicians.
- Update repair status.
- Delete repair requests.

Repair Status:
- PENDING
- ASSIGNED
- IN_PROGRESS
- COMPLETED
- CANCELLED

### 4.4 Warranty Management
- Register product warranty.
- Store purchase date.
- Store warranty expiry date.
- Check warranty validity.
- Display active or expired warranty.

### 4.5 Technician Management
- Add technicians.
- View technicians.
- Assign technicians to repairs.
- Track technician work.
- View assigned repairs.

### 4.6 Spare Parts Inventory
- Add spare parts.
- Update spare part details.
- View available stock.
- Update stock quantity.
- Track spare parts usage.

### 4.7 Repair History
- Store previous repair details.
- Display customer repair history.
- Track repair dates.
- Display repair status history.

### 4.8 Dashboard
Display:
- Total customers.
- Total repair requests.
- Pending repairs.
- In-progress repairs.
- Completed repairs.
- Active warranties.
- Available spare parts.

## 5. Database Design

Create a MySQL database named:

`fixflow_db`

### Tables

**customers**
- id (Primary Key)
- name
- email
- phone
- password
- created_at

**users**
- id (Primary Key)
- username
- email
- password
- role

**technicians**
- id (Primary Key)
- name
- email
- phone
- specialization

**repair_requests**
- id (Primary Key)
- product_name
- issue_description
- status
- request_date
- customer_id (Foreign Key)
- technician_id (Foreign Key)

**warranties**
- id (Primary Key)
- product_name
- serial_number
- purchase_date
- warranty_expiry_date
- customer_id (Foreign Key)

**spare_parts**
- id (Primary Key)
- part_name
- description
- quantity
- price

**repair_history**
- id (Primary Key)
- repair_request_id (Foreign Key)
- status
- notes
- updated_at

## 6. Backend Architecture

Use layered architecture.

```text
backend/
 └── src/main/java/fixflow/
      ├── entity/
      ├── repository/
      ├── service/
      ├── controller/
      ├── dto/
      ├── config/
      └── BackendApplication.java
```

Responsibilities:

- Entity: Database models.
- Repository: Database operations.
- Service: Business logic.
- Controller: REST API endpoints.
- DTO: Request and response objects.
- Config: Application configuration and security.

## 7. Backend API Endpoints

### Customer APIs

- POST /api/customers
- GET /api/customers
- GET /api/customers/{id}
- PUT /api/customers/{id}
- DELETE /api/customers/{id}

### Authentication APIs

- POST /api/auth/register
- POST /api/auth/login

### Repair APIs

- POST /api/repairs
- GET /api/repairs
- GET /api/repairs/{id}
- PUT /api/repairs/{id}/status
- PUT /api/repairs/{id}/assign
- DELETE /api/repairs/{id}

### Technician APIs

- POST /api/technicians
- GET /api/technicians
- GET /api/technicians/{id}
- PUT /api/technicians/{id}
- DELETE /api/technicians/{id}

### Warranty APIs

- POST /api/warranties
- GET /api/warranties
- GET /api/warranties/{id}
- GET /api/warranties/check

### Inventory APIs

- POST /api/parts
- GET /api/parts
- PUT /api/parts/{id}
- DELETE /api/parts/{id}

### Dashboard APIs

- GET /api/dashboard/stats

## 8. Frontend Structure

```text
frontend/
 └── src/
      ├── components/
      ├── pages/
      ├── services/
      ├── assets/
      ├── App.jsx
      ├── App.css
      └── main.jsx
```

### Pages

- Login
- Register
- Dashboard
- Customers
- Repairs
- Technicians
- Warranties
- Inventory
- Repair History

## 9. UI Design

Create a modern, professional admin dashboard.

Design requirements:
- Responsive layout.
- Sidebar navigation.
- Top navigation bar.
- Dashboard statistics cards.
- Clean tables.
- Search and filter options.
- Forms with validation.
- Status badges.
- Loading indicators.
- Error and success messages.

Use a professional blue, white, and light-grey color theme.

## 10. Security Requirements

- Use Spring Security.
- Encrypt passwords using BCrypt.
- Implement JWT authentication.
- Implement role-based authorization.
- Validate all incoming data.
- Keep database credentials and JWT secrets in environment variables.
- Never expose passwords or secrets in GitHub.

## 11. Development Rules

- Follow clean code principles.
- Use layered architecture.
- Use DTOs for API requests and responses.
- Use proper exception handling.
- Use meaningful variable and class names.
- Avoid duplicate code.
- Maintain proper foreign key relationships.
- Use REST API standards.
- Keep frontend and backend separate.
- Make sure all frontend APIs connect correctly to the backend.
- Test APIs before connecting them to React.

## 12. Important Instructions for AI

Build this project as a complete working full-stack application.

Before coding:
1. Inspect the existing project files.
2. Understand the current backend and frontend structure.
3. Reuse existing working Customer and Repair modules.
4. Do not create duplicate files or duplicate APIs.
5. Do not delete working code unnecessarily.

Development order:
1. Complete Customer Management.
2. Complete Repair Management.
3. Implement Authentication.
4. Implement Technician Management.
5. Implement Warranty Management.
6. Implement Spare Parts Inventory.
7. Implement Repair History.
8. Implement Dashboard Statistics.
9. Connect all frontend pages to backend APIs.
10. Test all features and fix errors.

Work module by module.

After completing each module:
- Explain what was implemented.
- List files created or modified.
- Explain how to test it.
- Fix any errors before moving to the next module.

Do not generate incomplete placeholder functionality.

The final application must run successfully using React, Spring Boot, and MySQL.

## 13. Final Goal

Create FixFlow as a professional, fully functional full-stack project suitable for a Java Full Stack Developer portfolio and resume.