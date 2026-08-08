import { useState } from "react";
import Registration from "./Registration";
import Payments from "./Payments";
import ActivityLog from "./ActivityLog";
import "./index.css";

function App() {
    const [page, setPage] = useState("registration");

    return (
        <div className="app">
            <div className="page-container">
                <header className="app-header">
                    <div>
                        <h1 className="page-title">Hotel Payment Tracker</h1>
                        <p className="page-subtitle">Hotel management system</p>
                    </div>
                </header>

                <nav className="navbar">
                    <button className={page === "registration" ? "nav-btn active" : "nav-btn"} onClick={() => setPage("registration")}>
                        Customer Registration
                    </button>
                    <button className={page === "payments" ? "nav-btn active" : "nav-btn"} onClick={() => setPage("payments")}>
                        Payments
                    </button>
                    <button className={page === "activity" ? "nav-btn active" : "nav-btn"} onClick={() => setPage("activity")}>
                        Activity Log
                    </button>
                </nav>

                <main>
                    {page === "registration" && <Registration />}
                    {page === "payments" && <Payments />}
                    {page === "activity" && <ActivityLog />}
                </main>
            </div>
        </div>
    );
}

export default App;