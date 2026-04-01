# Assignment Submission: The Untested API

**Name:** Abhishek Kumar Jha
**Role:** Full Stack Developer Intern Applicant

Hi team, here is my submission for "The Untested API" assignment. I have gone through the codebase, identified the hidden bugs, implemented the new feature, and wrote tests to cover the edge cases. 

Below is the detailed report of my findings and the design decisions I made.

---

## 1. Bug Report & Fixes

While reading through the code, I found 5 major logical and architectural bugs. Here is what I found and how I fixed them:

**Bug 1: Status Enum Mismatch**
* **Where:** `src/services/taskService.js` and `src/utils/validators.js`
* **The Issue:** The `ASSIGNMENT.md` specified the task statuses as `'pending', 'in-progress', 'completed'`. However, the validators and the default creation logic were using `'todo'` and `'done'`. This caused a mismatch between the API documentation and the actual application behavior.
* **The Fix:** Updated the `VALID_STATUSES` array and the default state in `create()` to match the required format.

**Bug 2: Pagination Logic Error (0-indexing vs 1-indexing)**
* **Where:** `getPaginated` in `src/services/taskService.js`
* **The Issue:** The offset formula was `const offset = page * limit;`. If a user requests page 1 with a limit of 10, the offset becomes 10, meaning it completely skips the first 10 items.
* **The Fix:** Changed the formula to `const offset = (page - 1) * limit;` to handle standard 1-based page numbers correctly.

**Bug 3: Priority Overwritten on Completion**
* **Where:** `completeTask` in `src/services/taskService.js`
* **The Issue:** When marking a task as complete, the code had a side-effect: `priority: 'medium'`. If a user completed a 'high' priority task, it would silently downgrade its priority to 'medium'.
* **The Fix:** Removed the priority mutation line from the `updated` object.

**Bug 4: Flawed Status Filtering**
* **Where:** `getByStatus` in `src/services/taskService.js`
* **The Issue:** The filter used `.includes(status)`. If a user tried to filter by an exact status, it could return partial matches (e.g., searching for 'in' would incorrectly return all 'in-progress' tasks).
* **The Fix:** Replaced `.includes(status)` with strict equality `===`.

**Bug 5: Mutually Exclusive Filters (The Routing Bug)**
* **Where:** `GET /tasks` in `src/routes/tasks.js`
* **The Issue:** The route had a premature `return` statement inside the `if (status)` block. If a user sent a request like `?status=pending&page=1&limit=10`, the API would return ALL pending tasks and completely ignore the pagination logic below it.
* **The Fix:** Restructured the route to chain the operations. I updated it to first filter the array by status (if provided), and then apply pagination on that resulting array before sending the final response.

---

## 2. Feature Implementation: `PATCH /tasks/:id/assign`

I implemented the new endpoint to assign a task to a user.

**Design Decisions:**
1. **Validation:** I created a new validator function (`validateAssignTask`) in `validators.js` to ensure the `userId` is present, is a string, and is not just an empty space.
2. **Data Structure:** Instead of creating a separate relationship array, I decided to add a new `assignedTo` property directly to the task object in `taskService.js`. 
3. **Error Handling:** If the client sends an invalid body, it throws a `400 Bad Request`. If the task ID doesn't exist, it correctly throws a `404 Not Found`.

---

## 3. Testing Approach

I wrote unit and integration tests using **Jest** and **Supertest** inside the `tests/tasks.test.js` file. 

* Added `beforeEach(() => taskService._reset())` to ensure a clean database state for every test.
* Wrote tests for the new `assign` feature (checking success, missing userId, and invalid task IDs).
* **Edge Cases Covered:** I specifically wrote tests to ensure the bugs I fixed don't happen again. For example, I added tests to verify that empty strings `""` for priority are rejected (falsy bypass), and a test to ensure that filtering and pagination can now work together in the same API call.

---

## 4. Links

* **GitHub Repository:** [Insert_Your_GitHub_Repo_Link_Here]
* **Live Deployment Base URL:** [Insert_Your_Live_Deployed_Link_Here]