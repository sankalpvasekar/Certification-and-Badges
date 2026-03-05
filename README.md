# 🏆 Certification and Badges Portfolio

A modern full-stack portfolio application for displaying certificates, badges, and projects with admin management capabilities.

---

## � YouTube Demo
(Add YouTube video link here)

---

## 🚀 Tech Stack

- **Backend**: Django, Django REST Framework, MongoDB (Djongo)
- **Frontend**: React, React Router, Axios
- **Authentication**: JWT tokens for admin access
- **Database**: MongoDB with Djongo ORM
- **File Storage**: Local file storage for images and videos
- **UI**: Modern dark theme with beautiful gradients

---

## � Project Structure

```
├── backend/
│   ├── api/                    # Django REST API
│   │   ├── models.py          # Data models
│   │   ├── serializers.py     # API serializers
│   │   ├── views.py           # API views
│   │   └── urls.py            # API URLs
│   ├── portfolio_backend/     # Django settings
│   ├── media/                 # Media files (certificates, badges, photos)
│   ├── manage.py              # Django management
│   └── requirements.txt       # Python dependencies
├── frontend/
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   └── services/          # API services
│   └── package.json           # Node.js dependencies
└── README.md                  # Project documentation
```

**Key Files:**
- `backend/manage.py` — Django entry point
- `backend/api/views.py` — Main API endpoints
- `frontend/src/App.js` — React main component
- `frontend/src/pages/` — Page components (Certificates, Badges, Projects, Admin)

---

## ▶️ How to Run

1. **Download or clone the repository**

```bash
git clone https://github.com/sankalpvasekar/Certification-and-Badges.git
```

2. **Navigate to project directory**

```bash
cd "Certi and project viewer"
```

3. **Backend Setup**

```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py runserver
```

4. **Frontend Setup** (in separate terminal)

```bash
cd frontend
npm install
npm start
```

---

## 🌐 Local Server

Backend runs on: http://localhost:8000  
Frontend runs on: http://localhost:3000

**Admin Access:**
- URL: `http://localhost:3000/secret-admin-access/`
- Username: `admin`
- Password: `admin123`

---

## 📹 Demo Video

(Leave this section empty for future YouTube upload)

