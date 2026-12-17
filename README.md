# QuickTask

**Live Demo:** [https://quicktask-hw4v.netlify.app/](https://quicktask-hw4v.netlify.app/)  
**GitHub Repository:** [https://github.com/Brijesh-001/QuickTask](https://github.com/Brijesh-001/QuickTask)

QuickTask is a full-stack task management web application built using the **MERN stack** (MongoDB, Express.js, React.js, and Node.js). It helps users organize their daily activities, track pending tasks, and monitor their progress through a clean and distraction-free interface.

## Features & Functionality

- **Create Tasks:** Add new tasks with a title and description using a validated form.
- **Persistent Storage:** Tasks are stored in MongoDB and retrieved whenever the application loads.
- **Mark Complete / In Progress:** Toggle task completion status with a single click.
- **Delete Tasks:** Permanently remove tasks from the list and database.
- **Live Task Counters:** Total, To do, and Completed counters update automatically after every action.
- **Error Handling & Validation:** Mongoose schema validation, appropriate HTTP status codes, and frontend error alerts for failed API requests.

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| API Communication | REST API |
| Testing | Playwright Test, Chromium |
| Code Quality | ESLint |
| Deployment | Netlify (Frontend), Render (Backend) |
| AI Development Tool | [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) |

## Project Architecture

```text
QuickTask/
├── .code0/                 # Code0 workspace metadata
├── backend/                # Express API and MongoDB models
├── frontend/               # React application and Playwright tests
│   └── playwright-report/  # Generated HTML test report
├── netlify.toml            # Netlify configuration
├── TEST_REPORT.md          # Detailed testing report
└── README.md               # Project documentation
```

## API Endpoints

| Method | Endpoint | Description | Status Code |
|---|---|---|---|
| GET | `/api/tasks` | Retrieve all tasks | 200 OK |
| POST | `/api/tasks` | Create a new task | 201 Created |
| PUT | `/api/tasks/:id` | Update task completion status | 200 OK |
| DELETE | `/api/tasks/:id` | Delete a task | 200 OK |

## Setup & Installation

### Prerequisites

- Node.js (v18 or higher)
- npm
- MongoDB connection string (local MongoDB or MongoDB Atlas)

### 1. Clone the Repository

```bash
git clone https://github.com/Brijesh-001/QuickTask.git
cd QuickTask
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend/` directory and configure the following variables:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

If you are connecting to a local or custom backend, configure the API base URL in the frontend environment file:

```env
VITE_API_URL=http://localhost:5000
```

Use the API URL configuration expected by your frontend code.

## Running the Application

### Start the Backend

From the backend directory:

```bash
npm run dev
```

### Start the Frontend

From the frontend directory, open another terminal:

```bash
npm run dev
```

The Vite development server will display the local URL, usually:

```text
http://localhost:5173
```

## Build & Code Quality

Run these commands from the frontend directory:

```bash
npm run lint
npm run build
```

Both commands completed successfully during the final verification.

## Testing & Verification

Automated end-to-end testing was performed using **Playwright Test with Chromium** against the actual React frontend, Express backend, and configured MongoDB database.

The tests used the real application UI and backend APIs without mocked API responses or substitute test data.

### Test Cases Summary

| # | Test Scenario | Verification | Status |
|---|---|---|---|
| 1 | Application loads without errors | `GET /api/tasks` returned 200, no browser errors | PASS |
| 2 | Add a task | `POST /api/tasks` returned 201, task appeared in the list | PASS |
| 3 | Page refresh persistence | Task remained visible after reload through a fresh API request | PASS |
| 4 | Mark task as completed | `PUT /api/tasks/:id` returned 200, checkbox and counters updated | PASS |
| 5 | Delete a task | `DELETE /api/tasks/:id` returned 200, task disappeared | PASS |
| 6 | Counter accuracy | Total, To do, and Completed counters updated correctly | PASS |

### Final Test Results

- Total tests executed in final run: 6
- Passed: 6
- Failed: 0
- Skipped: 0
- Execution time: 14.9 seconds
- ESLint check: Passed
- Production build: Passed
- Vite production build transformed 2,288 modules.

**Final Status: 6/6 tests passed.**

For detailed testing steps, issues discovered, fixes, and verification evidence, see [TEST_REPORT.md](TEST_REPORT.md).

The generated Playwright HTML report is available at:

`frontend/playwright-report/index.html`

## AI Development Experience (Code0)

The **Code0 VS Code Extension** was used throughout the development, debugging, and testing lifecycle of QuickTask.

Here are four specific activities where Code0 assisted:

### 1. Automated Playwright E2E Test Suite Creation

**How Code0 helped:** Assisted in creating automated Playwright test cases covering application loading, task creation, page refresh persistence, completion toggling, deletion, and counter accuracy.

**Independent Verification:** Executed the test suite in Chromium, checked the actual application and backend responses, and reviewed the generated HTML report.

**Outcome:** All six end-to-end scenarios passed with verified HTTP status codes.

### 2. Debugging Playwright Asynchronous Timing Issues

**How Code0 helped:** Helped identify two initial test failures caused by checking counter values before the initial API request completed and checking a controlled React checkbox before its asynchronous update finished.

**Independent Verification:** Updated the tests to wait for initial loading and use Playwright's retrying assertions, then reran the complete test suite.

**Outcome:** Both issues were resolved. The final test run achieved 6/6 passing tests.

### 3. Fixing Mongoose Deprecation Warning

**How Code0 helped:** Identified the deprecated `new: true` option used in `findByIdAndUpdate()` in the task completion route and suggested replacing it with `returnDocument: "after"`.

**Independent Verification:** Verified that document validation was retained and reran the browser tests.

**Outcome:** The final run completed without the Mongoose deprecation warning.

### 4. Resolving ESLint Configuration Issue

**How Code0 helped:** Helped resolve an ESLint issue involving the unimported Node.js `process` global in the Playwright configuration file.

**Independent Verification:** Imported `process` explicitly from `node:process` and executed the lint and production build commands.

**Outcome:** Both ESLint and the production build completed successfully.

## Screenshots & Demonstration

**Live Application:** [https://quicktask-hw4v.netlify.app/](https://quicktask-hw4v.netlify.app/)

<img width="925" height="1007" alt="image" src="https://github.com/user-attachments/assets/4f8ca169-b3a0-415a-8538-887ef417b314" />
<img width="837" height="847" alt="image" src="https://github.com/user-attachments/assets/4eda5438-5042-492d-b7f0-b9462518c5ed" />

**Short Demonstartion:**[Click here](https://drive.google.com/file/d/1GFs-ySVNQFwSokHc-yyHL6PiBya0UnXg/view?usp=sharing)

---

**Developed as a MERN Stack Software Developer Intern practical assessment.**
