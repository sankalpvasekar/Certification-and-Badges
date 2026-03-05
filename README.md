# Portfolio Viewer

A modern portfolio application for displaying certificates and projects with admin management capabilities.

## Features

### 🌐 **Public Viewing (No Login Required)**

- **Certificates Page**: View all certificates with images and descriptions
- **Projects Page**: View all projects with videos, descriptions, and tech stacks
- **Responsive Design**: Works on all devices
- **Modern UI**: Dark theme with beautiful gradients

### 👨‍💼 **Admin Management (Login Required)**

- **Upload Certificates**: Add new certificates with title, description, and image
- **Upload Projects**: Add new projects with title, overview, tech stack, and video
- **Edit Content**: Modify existing certificates and projects
- **Delete Content**: Remove certificates and projects
- **Secure Access**: Admin-only access with authentication

## How to Use

### **For Visitors (Public Access)**

1. Visit the website
2. Navigate between Certificates and Projects pages
3. View content without any login required

### **For Admin (Content Management)**

1. Go to: `http://localhost:3000/secret-admin-access/`
2. Login with:
   - **Username**: `admin`
   - **Password**: `admin123`
3. Upload and manage your portfolio content

## Routes

- `/` - Home page (Certificates)
- `/certificates` - Certificates page
- `/projects` - Projects page
- `/secret-admin-access/` - Admin login
- `/admin-dashboard/` - Admin dashboard

## Setup Instructions

### **Backend Setup**

```bash
cd backend
.\venv\Scripts\Activate.ps1
python manage.py runserver
```

### **Frontend Setup**

```bash
cd frontend
npm run dev
```

## Admin Credentials

- **Username**: `admin`
- **Password**: `admin123`

## Technology Stack

- **Backend**: Django, Django REST Framework, MongoDB (Djongo)
- **Frontend**: React, React Router
- **Authentication**: JWT tokens for admin access
- **File Storage**: Local file storage for images and videos

The application provides a clean separation between public viewing and admin management, ensuring your portfolio content is easily accessible to visitors while maintaining secure admin controls.

