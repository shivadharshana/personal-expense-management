
# Personal Expense Management

A web-based personal expense management application designed to help users track income, manage daily expenses, and understand their spending habits.

## Features

- Landing page explaining the application
- Login and registration interfaces
- Dashboard with income, expenses and available balance
- Monthly expense visualization
- Recent transaction history
- Responsive user interface

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- React Router DOM

### Backend (Planned)
- Node.js
- Express.js

### Database (Planned)
- MongoDB Atlas

## Project Structure

```text
src/
├── components/
│   ├── Navbar.jsx
│   ├── Features.jsx
│   ├── HowItWorks.jsx
│   ├── About.jsx
│   ├── Footer.jsx
│   ├── Sidebar.jsx
│   ├── SummaryCard.jsx
│   └── TransactionList.jsx
│
├── pages/
│   ├── Home.jsx
│   ├── Dashboard.jsx
│   ├── Login.jsx
│   └── Register.jsx
│
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

## Installation and Setup

1. Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

2. Open the project folder:

```bash
cd personal-expense-management
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in the terminal.

## Current Development Status

- [x] Landing page
- [x] Dashboard UI
- [x] Login page UI
- [x] Registration page UI
- [x] Basic demo login flow
- [ ] Backend development
- [ ] MongoDB connectivity
- [ ] Real user authentication
- [ ] Dynamic transaction management

## Note

The current login uses temporary demo credentials and static sample data. Backend authentication and database integration are planned for future development.

## License

This project is developed for educational purposes.
