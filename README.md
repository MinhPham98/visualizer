# 🚀 Minh Pham Digital - STEM Interactive Visualizer Lab
> **Host Web app:** [visualizer.minhphamdigital.com](https://visualizer.minhphamdigital.com)

A premium interactive educational portal showcasing 2D & 3D simulators for physics dynamics and advanced mathematics. Built using React, Three.js, and HTML5 Canvas, this project is designed to bridge the gap between dry academic formulas and vivid, interactive digital models for modern STEM students and educators.

---

## 🌟 Key Features

### 📐 1. Tích phân Đa biến 3D (3D Multivariable Calculus)
* **Visual Coordinates:** Dynamic rendering of Cartesian, Polar, Cylindrical, and Spherical coordinate zones.
* **Volume swept visualizers:** Custom boundary scans for angles $\theta$, $\phi$, radius $r$, and heights.
* **Simplex Mode:** Interactive tetrahedron geometry density analysis (Rejection Sampling method).
* **Grid adjustments:** Customizable step counts, grid alignments, and projections.

### 🧪 2. Dao động Con lắc đơn (Simple Pendulum Dynamics)
* **Real-time ODE Solver:** Physical integration of pendulum angular motion with air friction/damping ($b$) using the high-precision **Runge-Kutta 4 (RK4)** numerical method.
* **Interactive Drag & Drop:** Users can directly grab and drag the pendulum bob on the canvas to visually alter initial angles.
* **Calculations Panel & Pause Overlay:** Comparative outputs for small-angle approximation period ($T_0$) vs. exact elliptic period ($T$) calculations in real time, with an on-canvas HUD for exact Velocity and Energy tracking.
* **Vector arrows legend:** High-contrast graphic overlays for Gravity ($F_g$), Tension ($T$), and Restoring ($F_r$) forces.

---

## 🛠️ Technology Stack
* **Core:** React 18 & JavaScript ES6+
* **Styling:** Vanilla CSS (Neon Glow, Dark Mode Glassmorphism)
* **3D Engine:** Three.js / React Three Fiber / Drei
* **Physics & Charts:** HTML5 2D Context Canvas API
* **Mathematics:** KaTeX (high-performance LaTeX rendering engine)
* **Build System:** Vite (lightning-fast HMR and bundle configurations)

---

## 📚 Project Documentation

To maintain code quality and ensure a smooth onboarding process, this project adheres to strict documentation standards:
* [**QUY_TAC_THIET_KE.md**](./QUY_TAC_THIET_KE.md): Strict UI/UX guidelines, Layout structure, Theme styling, and Modals/Shortcuts standardisation.
* [**ONBOARDING.md**](./ONBOARDING.md): Architectural overview, expected outcomes, and testing guidelines for new developers.
* [**CODING_CONVENTIONS.md**](./CODING_CONVENTIONS.md): JavaScript/React coding standards, naming conventions, and structural organization.
* [**CHANGELOG.md**](./CHANGELOG.md): A comprehensive timeline of all notable changes and feature releases.

---

## 💻 Local Development & Setup

### Prerequisites
Make sure you have Node.js (version 16 or higher) installed.

### 1. Clone the repository
```bash
git clone https://github.com/your-username/phys-math-visualizer.git
cd phys-math-visualizer
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run development server locally
```bash
npm run dev
```
Open `http://localhost:5173` (or the port specified in terminal) to view the project.

### 4. Build for production
```bash
npm run build
```
This builds the optimized production static files into the `/dist` directory.

---

## 🌐 Production Deployment & Subdomain Configuration

Deploying this project to your custom subdomain (`visualizer.minhphamdigital.com`) is seamless with Vercel:

### Step 1: Connect to GitHub & Deploy on Vercel
1. Upload your code to GitHub.
2. Sign in to [Vercel](https://vercel.com/) with GitHub.
3. Import this project repository and hit **Deploy**. Vercel automatically detects the Vite config and compiles the app.

### Step 2: Configure the Custom Subdomain
1. Inside your project dashboard on Vercel, go to **Settings** -> **Domains**.
2. Click **Add**, type `visualizer.minhphamdigital.com`, and click **Add**.
3. Vercel will show DNS instructions (CNAME pointing to `cname.vercel-dns.com`).

### Step 3: Configure DNS on Domain Registrar
Go to your domain provider's DNS panel (e.g., Cloudflare, GoDaddy, Mắt Bão) and add:
* **Record Type:** `CNAME`
* **Host / Name:** `visualizer`
* **Value / Destination:** `cname.vercel-dns.com`
* **TTL:** Auto or 3600

Once saved, Vercel will secure it with a free SSL certificate automatically.

---

## 🏷️ GitHub Topics
`react` `threejs` `react-three-fiber` `physics-simulation` `math-visualization` `stem-education` `webgl` `interactive-learning` `vite` `katex`
