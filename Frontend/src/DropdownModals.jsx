import { API_BASE_URL, getAuthHeaders } from "./config";
import { useContext, useState } from "react";
import { MyContext } from "./MyContext.jsx";
import "./AuthModal.css";

function DropdownModals({ activeModal, setActiveModal }) {
    const {
        user,
        allThreads, setAllThreads,
        setPrevChats, setNewChat,
        theme, setTheme
    } = useContext(MyContext);

    const [clearing, setClearing] = useState(false);

    if (!activeModal || !user) return null;

    const handleClearAllChats = async () => {
        if (!allThreads.length) return;
        setClearing(true);
        try {
            await Promise.all(
                allThreads.map((t) =>
                    fetch(`${API_BASE_URL}/api/thread/${t.threadId}`, {
                        method: "DELETE",
                        headers: getAuthHeaders(),
                        credentials: "include",
                    })
                )
            );
            setAllThreads([]);
            setPrevChats([]);
            setNewChat(true);
            setActiveModal(null);
        } catch (err) {
            console.log("Failed to clear chats:", err);
        }
        setClearing(false);
    };

    return (
        <div className="auth-overlay" onClick={() => setActiveModal(null)}>
            <div
                className="auth-modal"
                style={{ width: "100%", maxWidth: "380px", textAlign: "left" }}
                onClick={(e) => e.stopPropagation()}
            >
                {activeModal === "profile" && (
                    <>
                        <h2><i className="fa-solid fa-user"></i> User Profile</h2>
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.95rem", marginBottom: "1.25rem" }}>
                            <div><strong>Name:</strong> {user.name}</div>
                            <div><strong>Email:</strong> {user.email}</div>
                            <div><strong>Total Saved Chats:</strong> {allThreads.length}</div>
                            <div><strong>Plan:</strong> Free Tier</div>
                        </div>
                        <button type="button" onClick={() => setActiveModal(null)}>Close</button>
                    </>
                )}

                {activeModal === "settings" && (
                    <>
                        <h2><i className="fa-solid fa-gear"></i> Settings</h2>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
                            <span>Theme ({theme === "dark" ? "Dark" : "Light"})</span>
                            <button
                                type="button"
                                onClick={() => setTheme(prev => (prev === "dark" ? "light" : "dark"))}
                                style={{ padding: "0.45rem 0.9rem", whiteSpace: "nowrap" }}
                            >
                                Switch to {theme === "dark" ? "Light" : "Dark"}
                            </button>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "18px" }}>
                            <span>Delete all chats ({allThreads.length})</span>
                            <button
                                type="button"
                                disabled={clearing || allThreads.length === 0}
                                onClick={handleClearAllChats}
                                style={{
                                    padding: "0.45rem 0.9rem",
                                    whiteSpace: "nowrap",
                                    backgroundColor: allThreads.length === 0 ? "#666" : "#e11d48"
                                }}
                            >
                                {clearing ? "Deleting..." : "Clear All"}
                            </button>
                        </div>

                        <button type="button" onClick={() => setActiveModal(null)}>Done</button>
                    </>
                )}

                {activeModal === "upgrade" && (
                    <>
                        <h2><i className="fa-solid fa-cloud-arrow-up"></i> Upgrade Plan</h2>
                        <div style={{
                            border: "1px solid var(--border-color)",
                            borderRadius: "10px",
                            padding: "1rem",
                            marginBottom: "1rem",
                            backgroundColor: "var(--bg-elevated)",
                            display: "flex",
                            flexDirection: "column",
                            gap: "0.5rem"
                        }}>
                            <div style={{ fontWeight: "700", fontSize: "1.05rem" }}>SigmaGPT Plus — ₹499/mo</div>
                            <div style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
                                - Faster AI responses & priority access<br />
                                - Unlimited chat history & longer context<br />
                                - Early access to new SigmaGPT features
                            </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                            <button type="button" onClick={() => {
                                alert("SigmaGPT Plus demo activated!");
                                setActiveModal(null);
                            }}>
                                Upgrade to Plus
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveModal(null)}
                                style={{ backgroundColor: "transparent", border: "1px solid var(--border-color)", color: "var(--text-main)" }}
                            >
                                Maybe Later
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default DropdownModals;