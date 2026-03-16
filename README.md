# ⚡ Java Low-Code Builder

A visual programming platform for building Java applications using drag-and-drop components. Create classes, methods, and logic flows without writing code manually.

## 🌐 Live Demo

- **Frontend:** https://41chaitanya.github.io/low-code-labs/
- **Backend:** https://low-code-labs.onrender.com

## 📋 Project Description

Java Low-Code Builder is an innovative visual programming environment that allows developers and learners to create Java applications through an intuitive drag-and-drop interface. The platform features:

- **Visual Class Designer:** Create and manage multiple Java classes with inheritance support
- **Multi-Workspace Support:** Work on multiple projects simultaneously with tabbed workspaces
- **Real-time Code Generation:** Automatically generates Java code from visual components
- **Live Execution:** Compile and run Java code directly in the browser
- **Interactive Canvas:** Drag-and-drop interface for building class structures
- **Code Editor Integration:** Monaco Editor for viewing and editing generated code
- **Inheritance Visualization:** Visual arrows showing class relationships

## 🛠️ Technology Stack

### Frontend
- **React 19.2.0** - UI framework
- **Vite 7.3.1** - Build tool and dev server
- **@monaco-editor/react 4.7.0** - Code editor component
- **@xyflow/react 12.10.1** - Flow-based UI components
- **Axios 1.13.5** - HTTP client for API calls
- **CSS3** - Styling and responsive design

### Backend
- **Node.js** - Runtime environment
- **Express 5.2.1** - Web framework
- **CORS 2.8.6** - Cross-origin resource sharing
- **Docker** - Containerization

### Development Tools
- **ESLint 9.39.1** - Code linting
- **GitHub Actions** - CI/CD pipeline
- **Git** - Version control

### Deployment
- **GitHub Pages** - Frontend hosting
- **Render** - Backend hosting with Docker
- **Vercel-compatible** - Alternative deployment option

## 🚀 Getting Started

### Prerequisites
- Node.js 20.x or higher
- npm or yarn
- Git

### Installation

1. Clone the repository:
```bash
git clone https://github.com/41chaitanya/low-code-labs.git
cd low-code-labs
```

2. Install frontend dependencies:
```bash
cd low-code-frontend
npm install
```

3. Install backend dependencies:
```bash
cd ../low-code-backend
npm install
```

### Running Locally

**Backend:**
```bash
cd low-code-backend
npm start
```
Backend runs on `http://localhost:3001`

**Frontend (in a separate terminal):**
```bash
cd low-code-frontend
npm run dev
```
Frontend runs on `http://localhost:5173`

## 📁 Project Structure

```
low-code-labs/
├── low-code-frontend/          # React frontend application
│   ├── src/
│   │   ├── components/         # React components
│   │   │   ├── Canvas.jsx
│   │   │   ├── ClassBox.jsx
│   │   │   ├── CodeEditorPanel.jsx
│   │   │   ├── Console.jsx
│   │   │   ├── Palette.jsx
│   │   │   └── ...
│   │   ├── context/            # React context providers
│   │   ├── utils/              # Utility functions
│   │   │   ├── localCodeGen.js
│   │   │   ├── workspaceUtils.js
│   │   │   └── validation.js
│   │   ├── App.jsx             # Main app component
│   │   └── main.jsx            # Entry point
│   ├── public/                 # Static assets
│   ├── package.json
│   └── vite.config.js
│
├── low-code-backend/           # Express backend server
│   ├── src/
│   │   ├── codeGenerator.js    # Java code generation
│   │   ├── javaRunner.js       # Java execution engine
│   │   └── routes.js           # API routes
│   ├── server.js               # Server entry point
│   ├── Dockerfile              # Docker configuration
│   └── package.json
│
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions workflow
│
├── render.yaml                 # Render deployment config
└── README.md
```

## 🎯 Features

### Multi-Class Support
- Create multiple Java classes in a single workspace
- Visual inheritance with drag-and-drop connections
- Automatic code generation for all classes

### Multi-Workspace
- Work on multiple projects simultaneously
- Switch between workspaces with tabs
- Independent class management per workspace

### Visual Programming
- Drag-and-drop palette with Java components
- Interactive canvas for class design
- Real-time code preview

### Code Execution
- Compile and run Java code in the cloud
- Console output display
- Multi-file project execution

### Responsive Design
- Desktop-optimized layout
- Mobile-friendly interface
- Adaptive navigation

## 🔧 API Endpoints

### POST /generate
Generate Java code from AST
```json
{
  "type": "class",
  "name": "MyClass",
  "children": [...]
}
```

### POST /run
Execute Java code
```json
{
  "files": [
    {"name": "Main.java", "code": "..."}
  ],
  "entryClass": "Main"
}
```

### GET /health
Health check endpoint

## 🌍 Deployment

### Frontend (GitHub Pages)
Automatically deployed via GitHub Actions on push to `master` branch.

### Backend (Render)
Deployed using Docker with `render.yaml` configuration.

## 📝 Environment Variables

### Frontend (.env.local)
```
VITE_API_URL=https://low-code-labs.onrender.com
```

### Backend (Render)
```
NODE_ENV=production
PORT=3001
ALLOWED_ORIGINS=https://41chaitanya.github.io
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

ISC

## 👨‍💻 Author

Chaitanya Sharma
- GitHub: [@41chaitanya](https://github.com/41chaitanya)

## 🙏 Acknowledgments

- React team for the amazing framework
- Monaco Editor for the code editor component
- XYFlow for the flow-based UI components
- Render and GitHub for hosting services

---

Built with ❤️ using React, Node.js, and Java
