# QuickTask Test Report

## 1. Testing Overview

- **Project name:** QuickTask
- **Testing tools and frameworks:** Playwright Test with Chromium; React/Vite frontend; Express REST API; configured MongoDB database.
- **Date of testing:** December 17, 2026.
- **Testing approach:** Browser tests used the real QuickTask UI and the configured backend/database. Playwright started the backend and frontend, used unique task names, and removed only tasks created by each test. No API mocks or seeded substitute data were used. Tests captured browser console errors, uncaught page errors, failed task API requests, and HTTP error responses.

## 2. Test Cases and Results

### 1. Application loads without errors

- **Test description:** Open QuickTask and verify its main interface renders without browser errors.
- **Steps performed:** Opened the app in Chromium; waited for initial task loading to finish; checked the QuickTask, Add a task, and My tasks headings and confirmed there was no application error alert.
- **Expected result:** The task interface loads and its initial task-list request succeeds without browser or API errors.
- **Actual result:** The interface rendered; the initial `GET /api/tasks` returned HTTP 200. No browser console errors, uncaught page errors, or failed task API requests were recorded.
- **Status:** **PASS**

### 2. Add a task and verify that it appears in the task list

- **Test description:** Create a uniquely named task through the form and verify its title and description appear.
- **Steps performed:** Filled the task title and description fields, submitted the form, and located the new task in the visible list.
- **Expected result:** The task is saved and displayed with its description.
- **Actual result:** The task appeared in the list. The create request returned HTTP 201 and the task-list request returned HTTP 200. The test removed its own task through the UI afterward.
- **Status:** **PASS**

### 3. Refresh the page and verify that the task persists

- **Test description:** Verify that a task remains after a full browser reload.
- **Steps performed:** Created a unique task, reloaded the page, and checked that the task and its in-progress status were displayed again.
- **Expected result:** The task is retrieved from persistent storage and remains visible after reload.
- **Actual result:** The task reappeared after reload from a fresh `GET /api/tasks` request (HTTP 200). The backend loaded its configured MongoDB connection from its environment; no mock data was used. The test removed its own task afterward.
- **Status:** **PASS**

### 4. Mark a task as completed and verify its status changes

- **Test description:** Complete a task and verify its checkbox, status text, and counters update.
- **Steps performed:** Created a unique task, clicked its completion checkbox, then waited for the checkbox and task status to reflect completion and checked the To do and Completed counters.
- **Expected result:** The task is marked completed, To do decreases by one, and Completed increases by one.
- **Actual result:** The checkbox became checked, the status changed to Completed, and both counters changed by the expected amounts. The update request returned HTTP 200. The test removed its own task afterward.
- **Status:** **PASS**

### 5. Delete a task and verify that it disappears

- **Test description:** Delete a task and verify it is removed from the list and total count.
- **Steps performed:** Created a unique task, recorded the total count, selected its Delete button, and checked that the row disappeared and the total decreased.
- **Expected result:** The task is deleted and no longer appears in the UI.
- **Actual result:** The task row disappeared and the total count decreased by one. The delete request returned HTTP 200.
- **Status:** **PASS**

### 6. Verify that task counters update correctly

- **Test description:** Check total, pending, and completed counters as tasks are added, completed, and deleted.
- **Steps performed:** Recorded the initial counts; added two unique tasks; completed one; deleted the other; and checked the counters after each operation.
- **Expected result:** Adding two tasks increases total and To do by two; completing one moves one from To do to Completed; deleting the other decreases total and To do by one.
- **Actual result:** All three counters matched the expected values at each step. Create requests returned HTTP 201; update and delete requests returned HTTP 200.
- **Status:** **PASS**

## 3. Bugs and Issues Found

- **Playwright timing issues on the first run:** The initial run had two test failures. One sampled counter values before the initial asynchronous task load completed; the other used Playwright's `check()` action, which expected the controlled checkbox state to change before the app's asynchronous update completed. The tests now wait for initial loading, click the checkbox, and assert the resulting state with Playwright's retrying assertion. Both scenarios passed in the final run.
- **Mongoose deprecation warning:** The completion route used the deprecated `new: true` option for `findByIdAndUpdate()`. It was changed to `returnDocument: "after"` while retaining validation. The final browser run passed without the warning.
- **Playwright config lint issue:** ESLint flagged the unimported Node `process` global. The config now imports it from `node:process`; the final lint check passed.
- **Application behavior bugs:** No task-flow behavior failures remained in the final run.

## 4. Final Test Summary

- **Final Playwright run:** 6 tests executed; 6 passed; 0 failed; 0 skipped.
- **All Playwright attempts, including the initial run:** 12 test executions; 10 passed; 2 failed on the initial run due to the test synchronization issues described above; 0 skipped. The complete suite was rerun after the fixes, and all six tests passed.
- **Overall testing status:** **PASS** (final run).
- **Additional checks:** `npm run lint` passed. `npm run build` passed; Vite transformed 2,288 modules and completed the production build.

## 5. Verification Evidence

- The Playwright HTML report is available at `frontend/playwright-report/index.html`. Its final run status is `passed`, with no failed tests.
- Each test used Chromium against the running Vite frontend and Express backend. The test setup observed browser console errors, uncaught page errors, failed task API requests, and task API responses with HTTP status 400 or higher; the final run had none.
- Per-test Playwright report attachments record the observed task API methods, paths, and HTTP statuses. Assertions checked the successful GET (`200`), POST (`201`), PUT (`200`), and DELETE (`200`) responses used by the scenarios.
- MongoDB persistence was verified through the real application flow: the test created a task via the UI, reloaded the browser, and observed the same task returned by the backend and rendered again. No mocked API, mock records, or database-clearing operation was used.
- The final terminal run reported `6 passed` and `0 failed` in 14.9 seconds. Lint and production build checks also completed successfully.