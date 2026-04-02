This is a comprehensive, professional `README.md` designed to make your project look like a top-tier SaaS product. It includes a feature breakdown, tech stack, and clear setup instructions.

-----

#  Notiq — The Ultimate AI-Powered Workspace

**Notiq** is a high-performance, minimalist workspace designed for the modern thinker. It combines the structured power of **Kanban boards**, the flexibility of **Markdown notes**, and the intelligence of **Gemini AI** into one seamless, real-time experience.

-----

##  Core Features

###  Smart Document Editor

  * **Slash Commands:** Type `/` to instantly format headings, lists, or trigger AI actions.
  * **Markdown Support:** Real-time preview mode with high-fidelity rendering.
  * **Optimistic UI:** Instant saving and syncing—no more "Save" buttons.
  * **Sticky Pins:** Keep your most important research pinned to the top of your sidebar.

###  Built-in AI Assistant (Gemini)

  * **Contextual Intelligence:** Your AI knows what you're writing about.
  * **Summarization:** One-click summary of long-form notes via slash commands.
  * **Brainstorming:** A dedicated AI panel to chat with your documents.

###  Visual Project Board

  * **Drag-and-Drop Kanban:** Manage tasks across "To Do", "In Progress", and "Completed".
  * **Real-time Sync:** All team members (or your other devices) see task updates instantly.
  * **Simplified Workflow:** One-click task promotion to the next stage.

###  Advanced Management

  * **Soft Delete (Trash):** Accidental deletes are gone. Restore pages from the Trash or wipe them forever.
  * **Template Gallery:** Start with a blank slate or use pre-built structures for meetings, code snippets, or journals.

-----

##  Tech Stack

  * **Frontend:** [React.js](https://reactjs.org/) + [Vite](https://vitejs.dev/)
  * **Styling:** [Tailwind CSS](https://tailwindcss.com/)
  * **Database & Auth:** [Supabase](https://supabase.com/) (PostgreSQL + GoTrue)
  * **Icons:** [Lucide React](https://lucide.dev/)
  * **Notifications:** [React Hot Toast](https://react-hot-toast.com/)
  * **Markdown:** [React Markdown](https://github.com/remarkjs/react-markdown)

-----

## 🚀 Getting Started

### 1\. Clone the repository

```bash
git clone https://github.com/yourusername/notiq.git
cd notiq
```

### 2\. Install dependencies

```bash
npm install
```

### 3\. Environment Setup

Create a `.env.local` file in the root directory and add your credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_google_ai_key
```

### 4\. Database Schema

Run the following SQL in your **Supabase SQL Editor** to set up the tables:

```sql
-- Notes Table
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  title TEXT,
  content TEXT,
  is_pinned BOOLEAN DEFAULT false,
  is_deleted BOOLEAN DEFAULT false,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Todos Table
CREATE TABLE todos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  text TEXT,
  status TEXT DEFAULT 'todo',
  completed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 5\. Run Locally

```bash
npm run dev
```

-----

##  Contributing

Contributions are welcome\! If you have a feature request or a bug fix:

1.  Fork the repo.
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

-----

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

-----

**Built with ❤️ for productivity.**
