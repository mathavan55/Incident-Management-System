# 🛡️ Multi-Role Incident Management System

A modern, responsive, and role-based web application designed to streamline the reporting and management of urban incidents. This system connects citizens with emergency responders in real-time, featuring an interactive map interface, data analytics, and a glassmorphism-inspired UI.

![GitHub last commit](https://img.shields.io/github/last-commit/yourusername/your-repo?style=for-the-badge)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

## 📸 Screenshots

| Landing Page | Citizen Dashboard | Responder Analytics |
| :---: | :---: | :---: |
| *(Add Screenshot Here)* | *(Add Screenshot Here)* | *(Add Screenshot Here)* |

---

## ✨ Key Features

### 👤 Citizen Portal
-   **Report Incidents:** Submit detailed reports including type, description, and location.
-   **Geolocation Support:** Automatically fetch current GPS coordinates or pin location on an interactive map.
-   **Media Upload:** Attach images, videos, or audio files as evidence (stored locally).
-   **Status Tracking:** Monitor the real-time status of reported incidents (Open, In Progress, Resolved).

### 👮 Responder Portal
-   **Command Center Dashboard:** A central hub to view and manage all reported incidents.
-   **Tactical Map:** Visualize incidents spatially with Leaflet.js markers; filter by type and status.
-   **Dispatch Services:** Notify Police, Ambulance, or Fire Station with a single click.
-   **Data Analytics:** Visualize trends using Chart.js (Incident volume, Type distribution, Status breakdown).
-   **Report Generation:** Filter and view incident logs by date and category.

### 🌐 Public Safety Map
-   **Public Access:** View active and resolved incidents without logging in.
-   **Privacy First:** Specific reporter details are hidden from the public view.

---

## 🛠️ Tech Stack

-   **Frontend:** HTML5, CSS3 (Tailwind CSS), JavaScript (ES6+)
-   **Maps:** Leaflet.js (OpenStreetMap tiles)
-   **Charts:** Chart.js
-   **Icons:** Font Awesome 6
-   **Fonts:** Google Fonts (Poppins)
-   **Architecture:** Single Page Application (SPA) pattern with vanilla JS routing.

---

## 🚀 Getting Started

This project requires no complex server setup. Follow these steps to run it locally.

### Prerequisites
Any modern web browser (Chrome, Firefox, Edge).

### Installation

1.  **Clone the repo**
    ```bash
    git clone https://github.com/your_username/your_repository.git
    ```
2.  **Navigate to the directory**
    ```bash
    cd your_repository
    ```
3.  **Run the application**
    -   Simply open the `index.html` file in your web browser.
    -   Alternatively, if you are using VS Code, use the "Live Server" extension for the best experience.

---

## 🔑 Default Credentials

Since this application uses `localStorage` as a mock database, you can use the following pre-seeded credentials to test the login functionality:

**Responder Login:**
-   **ID:** `admin`
-   **Password:** `admin123`

**Citizen Login:**
-   You must register a new account via the "Create Account" link on the login page. 
-   **Mock OTP:** Use `123456` for registration.

---

## 📁 Project Structure

The project is separated into three distinct files for better code maintainability:

```text
/
├── index.html      # Main HTML structure (Landing, Auth, Dashboards, Modals)
├── style.css       # Custom CSS styles, Glassmorphism effects, Animations
├── script.js       # Application logic (State management, Maps, API simulation)
└── README.md       # Project documentation
```

---

## 🎨 Visual Design

-   **Glassmorphism:** Utilized `backdrop-filter: blur()` for modern, translucent cards and navigation bars.
-   **Neumorphism:** Subtle soft shadows on inputs and buttons for a tactile feel.
-   **Responsive Design:** Fully responsive grid layouts using Tailwind CSS utility classes.
-   **Micro-interactions:** Smooth transitions, hover effects, and animated status indicators.

---

## ✍️ Author

**Mathhavan M**
-   GitHub: [@your_username](https://github.com/mathavan55)
-   LinkedIn: [Your Profile](https://linkedin.com/in/mathavan-5)

---

## 📚 References

This project was built using the following resources and documentation:

1.  **Tailwind CSS Documentation** - [https://tailwindcss.com/docs](https://tailwindcss.com/docs)
2.  **Leaflet.js Documentation** - [https://leafletjs.com/](https://leafletjs.com/)
3.  **Chart.js Documentation** - [https://www.chartjs.org/docs/](https://www.chartjs.org/docs/)
4.  **Font Awesome Icons** - [https://fontawesome.com/icons](https://fontawesome.com/icons)
5.  **OpenStreetMap** - [https://www.openstreetmap.org/](https://www.openstreetmap.org/)
```
