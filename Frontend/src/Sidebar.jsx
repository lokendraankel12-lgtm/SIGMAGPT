import { API_BASE_URL, getAuthHeaders } from "./config";
import blacklogo from "./assets/blacklogo.png";
import "./Sidebar.css";
import { useContext, useEffect, useState } from "react";
import { MyContext } from "./MyContext.jsx";
import { v1 as uuidv1 } from "uuid";

function Sidebar() {
    const {
        allThreads, setAllThreads,
        currThreadId, setNewChat,
        setPrompt, setReply,
        setCurrThreadId, setPrevChats,
        user
    } = useContext(MyContext);

    const [isOpen, setIsOpen] = useState(false);

    const getAllThreads = async () => {
        if (!user) {
            setAllThreads([]);
            return;
        }
        try {
            const response = await fetch(`${API_BASE_URL}/api/thread`, {
                headers: getAuthHeaders(),
                credentials: "include"
            });
            if (!response.ok) {
                setAllThreads([]);
                return;
            }
            const res = await response.json();
            const filteredData = res.map(thread => ({
                threadId: thread.threadId,
                title: thread.title
            }));
            setAllThreads(filteredData);
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        getAllThreads();
    }, [currThreadId, user]);

    const createNewChat = () => {
        setNewChat(true);
        setPrompt("");
        setReply(null);
        setCurrThreadId(uuidv1());
        setPrevChats([]);
        setIsOpen(false);
    };

    const changeThread = async (newThreadId) => {
        setCurrThreadId(newThreadId);
        setIsOpen(false);

        try {
            const response = await fetch(`${API_BASE_URL}/api/thread/${newThreadId}`, {
                headers: getAuthHeaders(),
                credentials: "include"
            });
            if (!response.ok) return;
            const res = await response.json();
            setPrevChats(res);
            setNewChat(false);
            setReply(null);
        } catch (err) {
            console.log(err);
        }
    };

    const deleteThread = async (threadId) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/thread/${threadId}`, {
                method: "DELETE",
                headers: getAuthHeaders(),
                credentials: "include"
            });
            if (!response.ok) return;
            const res = await response.json();
            console.log(res);

            setAllThreads(prev => prev.filter(thread => thread.threadId !== threadId));

            if (threadId === currThreadId) {
                createNewChat();
            }
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <>
            <button
                type="button"
                className="mobile-sidebar-toggle"
                onClick={() => setIsOpen(prev => !prev)}
                aria-label="Toggle sidebar"
            >
                <i className={`fa-solid ${isOpen ? "fa-xmark" : "fa-bars"}`}></i>
            </button>

            {isOpen && (
                <div
                    className="sidebar-backdrop"
                    onClick={() => setIsOpen(false)}
                ></div>
            )}

            <section className={`sidebar ${isOpen ? "open" : ""}`}>
                <button onClick={createNewChat}>
                    <img src={blacklogo} alt="gpt logo" className="logo" />
                    <span><i className="fa-solid fa-pen-to-square"></i></span>
                </button>

                <ul className="history">
                    {allThreads?.map((thread, idx) => (
                        <li
                            key={idx}
                            onClick={() => changeThread(thread.threadId)}
                            className={thread.threadId === currThreadId ? "highlighted" : " "}
                        >
                            {thread.title}
                            <i
                                className="fa-solid fa-trash"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    deleteThread(thread.threadId);
                                }}
                            ></i>
                        </li>
                    ))}
                </ul>

                <div className="sign">
                    <p>By Lokendra&hearts;</p>
                </div>
            </section>
        </>
    );
}

export default Sidebar;