# 🧞‍♂️ Study Genie

> Transform your study materials into interactive learning experiences with AI

Study Genie is an AI-powered learning platform that converts your documents into flashcards, quizzes, summaries, mind maps, and presentations—making studying smarter, not harder.

## ✨ Features

- 📄 **Document Upload** - Support for PDF, DOCX, TXT, and PPTX files
- 🃏 **Smart Flashcards** - AI-generated flashcards from your materials
- 📝 **Interactive Quizzes** - Auto-generated quizzes with multiple question types
- 📊 **Summaries** - Concise summaries of complex documents
- 🗺️ **Mind Maps** - Visual concept mapping for better understanding
- 📑 **Presentations** - Generate PowerPoint presentations from content
- 🏆 **Contests** - Gamified learning competitions

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd "SunHacks (Study Genie)"
   ```

2. **Install Backend Dependencies**

   ```bash
   cd Backend
   npm install
   ```

3. **Install Frontend Dependencies**

   ```bash
   cd ../Frontend
   npm install
   ```

4. **Configure Environment**

   Create a `.env` file in the `Backend` directory:

   ```env
   PORT=8080
   FRONTEND_URL=http://localhost:5173
   HUGGINGFACE_API_KEY=your_api_key_here
   ```

5. **Start the Application**

   **Backend** (in `Backend` directory):

   ```bash
   npm start
   ```

   **Frontend** (in `Frontend` directory):

   ```bash
   npm run dev
   ```

6. **Access the App**

   Open your browser to `http://localhost:5173`

## 🛠️ Tech Stack

**Frontend**

- React 19
- Vite
- React Router
- i18next (Internationalization)

**Backend**

- Node.js & Express
- Hugging Face AI
- SQLite
- Mongoose
- Multer (File uploads)

## 📁 Project Structure

```
Study Genie/
├── Backend/
│   ├── routes/          # API endpoints
│   ├── models/          # Data models
│   ├── database/        # Database configuration
│   ├── utils/           # Utility functions
│   └── uploads/         # Uploaded files
└── Frontend/
    └── src/             # React components
```

## 📝 License

MIT License - feel free to use this project for learning and development.

---

**Made with 💜 for better learning**
