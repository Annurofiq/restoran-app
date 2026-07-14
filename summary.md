# Project Scope & Team Workload Distribution (WBS)
## POS (Point of Sale) & Kitchen Management System Mobile Application

This document outlines the breakdown of responsibilities, file ownership, and architectural focus for each team member to ensure a smooth, conflict-free collaborative workflow.

---

### 🏛️ Summary Architecture & Workflow Strategy
To minimize Git merge conflicts, the project layout is strictly partitioned by functional roles (`admin`, `kasir`, `kitchen`). 
* **Early Dependency:** **Person A** must initialize the global layout, design system token (`theme.ts`), and Firebase configuration before other members start implementation.
* **Data Flow Dependency:** **Person B** establishes the Master Data, which serves as the foundation for **Person D** (Cashier transaction generation) and **Person C / E** (Order processing & analytics).

---

### 👤 Detailed Workload Distribution

#### 1. Person A — Project Lead / Auth & Shared Components
* **Core Focus:** Global architecture, design consistency, routing skeleton, repository management, and centralized authentication.
* **Why this role:** Requires a developer with a holistic view of the codebase, as all other modules rely heavily on the initial root layouts, common components, and authentication states.
* **Key File Ownership:**
  * `app/_layout.tsx` *(Main Root Navigator & Role-Based Guarding)*
  * `app/index.tsx`, `app/login.tsx`, `app/register.tsx`, `app/lupa_password.tsx`, `app/logout.tsx`
  * `components/Header.tsx`, `components/BottomNav.tsx`, `components/UI.tsx` *(Global Layout & Dynamic UI Utilities)*
  * `constants/theme.ts` *(Design System: Single Source of Truth for colors, typography, and spacing)*
  * `config/firebase.ts` *(Firebase Core App SDK Initialize & Firebase Auth integration with Roles: Admin, Cashier, Kitchen)*
* **DevOps / Repository Management:** Setup GitHub organization/repository, branch protection rules for `main`, Pull Request code-review governance, and structural merging.

#### 2. Person B — Admin: Master Data
* **Core Focus:** Establishing base operational entities. Handling CRUD (Create, Read, Update, Delete) forms for non-volatile structural data.
* **Why this role:** This serves as the transactional foundation. Higher layer data features cannot function without categories, menus, or mapped tables.
* **Key File Ownership:**
  * `app/admin/kategori_menu.tsx` *(Menu Categories management)*
  * `app/admin/menu.tsx` *(Dishes, pricing, image references, availability flags)*
  * `app/admin/meja.tsx` *(Dine-in Table physical configurations & QR references)*
  * `app/admin/pelanggan.tsx` *(Customer loyalty data, metadata)*
  * `app/admin/pengaturan.tsx` *(Store parameters, receipt metadata, operating hours)*

#### 3. Person C — Admin: Transactions & Reports
* **Core Focus:** High-level management control, business intelligence dashboards, sales data processing, and global kitchen oversight.
* **Why this role:** Entails consuming relational or sub-collection data from Firebase to render analytical structures (Charts, Lists, Summaries) for business owners.
* **Key File Ownership:**
  * `app/admin/dashboard.tsx` *(Analytics graphs, revenue counters, daily summaries)*
  * `app/admin/pesanan.tsx` *(Global transaction log & master invoice tracker)*
  * `app/admin/dapur.tsx` *(Management-view real-time monitor for active kitchen queue)*
  * `app/admin/pembayaran.tsx` *(Financial reconciliations, payment method distribution)*
  * `app/admin/laporan_penjualan.tsx`, `laporan_menu.tsx`, `laporan_pesanan.tsx` *(Exportable periodic sheets & statistical aggregations)*
  * `app/admin/profil.tsx` *(Admin credential parameters)*

#### 4. Person D — Cashier Module (Modul Kasir)
* **Core Focus:** Daily frontend transaction pipeline—from interactive cart selection to checkout and external print engine interface. High emphasis on speed, reliability, and UX ergonomics.
* **Why this role:** This is the most heavily used interactive UI block in real-world scenarios. It requires optimization for quick taps, instant cart calculations, and responsive layouts.
* **Key File Ownership (Entire `app/kasir/` directory):**
  * `app/kasir/dashboard.tsx` *(Quick actions, daily cashier sessions, summary stats)*
  * `app/kasir/pesanan.tsx` *(Interactive point-of-sale catalog, cart state, dynamic item add/remove)*
  * `app/kasir/pembayaran.tsx` *(Checkout system supporting multiple payment gateways / cash)*
  * `app/kasir/cetak_struk.tsx` *(Integration with Bluetooth/Thermal ESC/POS printing layouts)*
  * `app/kasir/profil.tsx` *(Cashier session parameters)*

#### 5. Person E — Kitchen Module (Modul Dapur)
* **Core Focus:** Real-time synchronized queue processing optimized for kitchen displays (KDS).
* **Why this role:** Demands real-time reactive Firestore listeners (`onSnapshot`) for lightning-fast state propagation. Close coordination with Person C is necessary to align the unified order data schema.
* **Key File Ownership (Entire `app/kitchen/` directory):**
  * `app/kitchen/dashboard.tsx` *(Kitchen load status, active station overview)*
  * `app/kitchen/daftar_pesanan.tsx` *(Real-time active incoming orders queue)*
  * `app/kitchen/proses_pesanan.tsx` *(In-progress preparation timer, component checklist, detailed instructions)*
  * `app/kitchen/selesai.tsx` *(Log of fulfilled orders awaiting server pick-up)*

---

### 🤝 Key Cross-Team Synchronization Checkpoints

1. **The Firestore Order Schema Agreement (Person C & Person E):**
   * Before developing `app/admin/dapur.tsx` and `app/kitchen/daftar_pesanan.tsx`, both developers must explicitly declare the lifecycle flags of an order:
     `PENDING` $
ightarrow$ `COOKING` $
ightarrow$ `READY` $
ightarrow$ `SERVED`.
2. **Global Components Integration (Person A with D & E):**
   * Person D and E must not build unique headers or custom buttons. They must strictly utilize primitives from `components/UI.tsx` and spacing from `constants/theme.ts` to prevent UI fragmentation.

### 📁 Project Folder Structure
Below is the complete project directory tree mapping out precisely where each file sits and the explicit ownership assigned to it:

```text
├── config/
│   └── firebase.ts                  # [Person A] Firebase Initialization & Auth Config
├── constants/
│   └── theme.ts                     # [Person A] Design Tokens (Colors, Spacing, Typography)
├── components/                      # Shared Components Block [Person A]
│   ├── Header.tsx                   # Top navigation bar
│   ├── BottomNav.tsx                # Bottom application tab bar
│   └── UI.tsx                       # Reusable core primitives (Buttons, Inputs, Cards)
└── app/                             # Core Expo Router Navigation Directory
    ├── _layout.tsx                  # [Person A] Root layout, Theme Provider & Role Guard
    ├── index.tsx                    # [Person A] Landing splash screen / Redirector
    ├── login.tsx                    # [Person A] Authentication portal
    ├── register.tsx                 # [Person A] Registration screen
    ├── lupa_password.tsx            # [Person A] Password recovery layout
    ├── logout.tsx                   # [Person A] Session termination handler
    │
    ├── admin/                       # Admin Role Module [Shared: Person B & C]
    │   ├── kategori_menu.tsx        # [Person B] Menu Categories CRUD
    │   ├── menu.tsx                 # [Person B] Dish & Pricing CRUD
    │   ├── meja.tsx                 # [Person B] Dine-in Table configuration
    │   ├── pelanggan.tsx            # [Person B] Customer loyalty data management
    │   ├── pengaturan.tsx           # [Person B] Store parameter adjustments
    │   ├── dashboard.tsx            # [Person C] Business Analytics & KPIs
    │   ├── pesanan.tsx              # [Person C] Master Invoice transaction logs
    │   ├── dapur.tsx                # [Person C] Management-level live kitchen monitor
    │   ├── pembayaran.tsx           # [Person C] Financial settlement logs
    │   ├── laporan_penjualan.tsx    # [Person C] Revenue analytical metrics
    │   ├── laporan_menu.tsx         # [Person C] Top items & inventory graphs
    │   ├── laporan_pesanan.tsx      # [Person C] Operational throughput metrics
    │   └── profil.tsx               # [Person C] Admin credentials view
    │
    ├── kasir/                       # Cashier Role Module [Person D]
    │   ├── dashboard.tsx            # Cashier shift controls & quick actions
    │   ├── pesanan.tsx              # POS Interactive product catalog & cart state
    │   ├── pembayaran.tsx           # Multi-method transaction checkout 
    │   ├── cetak_struk.tsx          # ESC/POS Thermal Bluetooth print engine interface
    │   └── profil.tsx               # Cashier individual profile page
    │
    └── kitchen/                     # Kitchen Display System Module (KDS) [Person E]
        ├── dashboard.tsx            # Cooking station loads & timers
        ├── daftar_pesanan.tsx       # Real-time incoming order sub-collections listener
        ├── proses_pesanan.tsx       # Active item prep recipe checklists
        └── selesai.tsx              # Fulfill orders archive / Server alert tray
