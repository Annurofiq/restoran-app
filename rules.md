# Team Collaboration Rules & Git Workflow
## POS & Kitchen Management System Project

To maintain code quality, avoid overlapping work, and ensure seamless deployment, all team members must strictly follow these rules and guidelines.

---

### 1. Git & GitHub Workflow Rules
* **Protect the Main Branch:** Direct pushes to the `main` branch are strictly prohibited. The `main` branch must always represent clean, production-ready, and deployable code.
* **Feature Branching:** Every team member must create a specific branch for their module from the latest `main` branch. 
  * *Naming convention:* `feature/person-[letter]-[module-name]` (e.g., `feature/person-b-master-data` or `feature/person-d-cashier-ui`).
* **Pull Requests (PR) & Code Review:**
  * When your feature is complete, open a Pull Request (PR) to merge into `main`.
  * **Person A (Project Lead)** must review the code before merging.
  * A PR requires at least 1 approval and must pass all conflict resolutions before it can be merged.
* **Frequent Syncing:** Run `git pull origin main` daily before starting your coding session to fetch the latest changes and minimize major merge conflicts later.

---

### 2. Code & Architecture Standards
* **UI & Component Consistency:**
  * Do **NOT** create custom inline styles or arbitrary hardcoded colors for layout wraps, text, or buttons.
  * Use the tokens defined by Person A in `constants/theme.ts` for all spacing, typography, padding, and color schemes.
  * Use shared UI elements inside `components/UI.tsx`, `components/Header.tsx`, and `components/BottomNav.tsx`.
* **State & Data Structure Syncing:**
  * Before building screens that interact with the database, you must align with the corresponding team member.
  * **Person C and Person E** must use the exact same order structure inside Firestore. Any modification to the database fields must be discussed and agreed upon by both parties before updating code.
* **Clean Code Practices:**
  * Write clear variable and function names in English (e.g., `fetchActiveOrders()` instead of `ambilPesanan()`).
  * Remove all unused imports, `console.log` statements, and commented-out dead code before submitting a Pull Request.

---

### 3. Communication & Commitment
* **Daily Updates:** Share a brief update in the team channel regarding what you worked on yesterday, what you plan to do today, and any blockers you are facing.
* **Blocker Escalation:** If you are blocked by another person's file (e.g., Person C needing master data components from Person B), communicate immediately. Do not wait until the deadline to report an issue.
* **File Boundaries:** Do not edit files outside of your designated ownership listed in `summary.md` without notifying the owner of that file or Person A first.
rules.md
Menampilkan rules.md.