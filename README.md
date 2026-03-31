# 🤖 AI Agents Platform

A full-stack web platform to **discover, compare, and manage AI agents**.
Built with a modern frontend and a robust backend API, this app allows users to explore and interact with various AI tools seamlessly.

---

## 🚀 Features

* 🔍 Browse and explore AI agents
* 🧠 View detailed agent information
* ⚖️ Compare multiple AI agents
* ➕ Add and manage AI agents
* 🗂️ Categorize agents
* ⭐ User reviews and ratings
* 🔐 Authentication (Login/Register)
* 📊 Dashboard for managing content

---

## 🛠️ Tech Stack

### 🎨 Frontend

* React.js (Vite)
* Tailwind CSS

### ⚙️ Backend

* Django (REST API)
* Django ORM / API Views

### 🗄️ Database

* MongoDB Atlas (Cloud Database)

### 🔧 Tools

* Git & GitHub
* REST APIs

---

## 📁 Project Structure

```id="n0wq0f"
ai-agents-platform/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api/
│   │   └── main.jsx
│   └── package.json
│
├── backend/
│   ├── agents/
│   ├── categories/
│   ├── reviews/
│   ├── users/
│   ├── utils/
│   ├── db.sqlite3
│   └── manage.py
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```bash id="2otb2m"
git clone https://github.com/your-username/ai-agents-platform.git
cd ai-agents-platform
```

---

### 2️⃣ Setup Backend (Django)

```bash id="h6b6pl"
cd backend
python -m venv venv
venv\Scripts\activate   # Windows
pip install -r requirements.txt
python manage.py runserver
```

---

### 3️⃣ Setup Frontend (React)

```bash id="mt8ntg"
cd frontend
npm install
npm run dev
```

---

## 🌐 API Endpoints (Example)

* `/api/agents/`
* `/api/categories/`
* `/api/reviews/`
* `/api/users/`

---

## 🔐 Environment Variables

Create `.env` files:

### Frontend

```id="glp0ri"
VITE_API_URL=http://localhost:8000/api
```

### Backend

```id="cs5yom"
MONGO_URI=your_mongodb_atlas_connection_string
SECRET_KEY=your_secret_key
DEBUG=True
```

---

## ☁️ Deployment

### Frontend

* Vercel (Recommended)

### Backend

* Render / Railway / AWS

### Database

* MongoDB Atlas (Cloud)

---

## 📸 Screenshots

*Add screenshots here (Dashboard, Agent List, Compare Page, etc.)*

---

## 🤝 Contributing

1. Fork the repo
2. Create a branch
3. Commit changes
4. Open a Pull Request

---

## 📄 License

MIT License

---

## 👨‍💻 Author

**Vishwa K** **Sivaganesh H** **Gurunathan R** **Saruganesh G** **Noor Mohamed Halith R** **Suman R** 

* GitHub: https://github.com/Suman4785213

---

⭐ Star this repo if you like it!
