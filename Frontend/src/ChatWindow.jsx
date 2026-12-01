import { API_BASE_URL, getAuthHeaders } from "./config";
import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { useContext, useState, useEffect, useRef } from "react";
import { ScaleLoader } from "react-spinners";
import { v1 as uuidv1 } from "uuid";
import DropdownModals from "./DropdownModals.jsx";

function ChatWindow() {
    const {
        prompt, setPrompt,
        reply, setReply,
        currThreadId, setCurrThreadId,
        setPrevChats, setNewChat,
        setAllThreads,
        user, setUser,
        setAuthModal,
        theme, setTheme
    } = useContext(MyContext);

    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [activeModal, setActiveModal] = useState(null);
    const [isListening, setIsListening] = useState(false);

    const dropdownRef = useRef(null);
    const profileIconRef = useRef(null);
    const recognitionRef = useRef(null);

    const toggleTheme = () => {
        setTheme(prev => (prev === "dark" ? "light" : "dark"));
    };

    // Setup Speech-to-Text (Voice Input)
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        const recognition = new SpeechRecognition();
        recognition.lang = "en-IN";
        recognition.interimResults = true;
        recognition.continuous = false;

        recognition.onresult = (event) => {
            const transcript = Array.from(event.results)
                .map(result => result[0].transcript)
                .join("");
            setPrompt(transcript);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.onerror = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;
    }, [setPrompt]);

    const handleVoiceInput = () => {
        if (!recognitionRef.current) {
            alert("Voice input is not supported in this browser.");
            return;
        }
        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            setIsListening(true);
            recognitionRef.current.start();
        }
    };

    // Bahar click karne par dropdown band ho jaaye
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                isOpen &&
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target) &&
                profileIconRef.current &&
                !profileIconRef.current.contains(e.target)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen]);

    const openDropdownModal = (modalName) => {
        setIsOpen(false);
        setActiveModal(modalName);
    };

    const getReply = async () => {
        if (!user) {
            setAuthModal("login");
            return;
        }
        if (!prompt.trim()) return;

        if (isListening && recognitionRef.current) {
            recognitionRef.current.stop();
            setIsListening(false);
        }

        setLoading(true);
        setNewChat(false);

        const options = {
            method: "POST",
            headers: getAuthHeaders({
                "Content-Type": "application/json"
            }),
            credentials: "include",
            body: JSON.stringify({
                message: prompt,
                threadId: currThreadId
            })
        };

        try {
            const response = await fetch(`${API_BASE_URL}/api/chat`, options);
            if (response.status === 401) {
                localStorage.removeItem("sigmaToken");
                setUser(null);
                setAuthModal("login");
                setLoading(false);
                return;
            }
            const res = await response.json();
            setReply(res.reply);
        } catch (err) {
            console.log(err);
        }
        setLoading(false);
    };

    // Append new chat to prevChats
    useEffect(() => {
        if (prompt && reply) {
            setPrevChats(prevChats => (
                [...prevChats, {
                    role: "user",
                    content: prompt
                }, {
                    role: "assistant",
                    content: reply
                }]
            ));
        }

        setPrompt("");
    }, [reply]);

    const handleProfileClick = () => {
        setIsOpen(!isOpen);
    };

    const handleLogout = async () => {
        try {
            await fetch(`${API_BASE_URL}/api/auth/logout`, {
                method: "POST",
                headers: getAuthHeaders(),
                credentials: "include"
            });
        } catch (err) {
            console.log(err);
        }
        localStorage.removeItem("sigmaToken");
        setUser(null);
        setAllThreads([]);
        setPrevChats([]);
        setCurrThreadId(uuidv1());
        setNewChat(true);
        setIsOpen(false);
        setActiveModal(null);
    };

    return (
        <div className="chatWindow">
            <div className="navbar">
                <span className="brandTitle">SigmaGPT <i className="fa-solid fa-chevron-down"></i></span>

                <div className="navActions">
                    <button
                        type="button"
                        className="themeToggleBtn"
                        onClick={toggleTheme}
                        title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
                    >
                        {theme === "dark" ? (
                            <i className="fa-solid fa-sun"></i>
                        ) : (
                            <i className="fa-solid fa-moon"></i>
                        )}
                    </button>

                    {user ? (
                        <div className="userIconDiv" ref={profileIconRef} onClick={handleProfileClick}>
                            <span className="userIcon"><i className="fa-solid fa-user"></i></span>
                        </div>
                    ) : (
                        <div className="authButtons">
                            <button
                                type="button"
                                onClick={() => setAuthModal("login")}
                                className="loginBtn"
                            >
                                Log In
                            </button>
                            <button
                                type="button"
                                onClick={() => setAuthModal("signup")}
                                className="signupBtn"
                            >
                                Sign Up
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {isOpen && user && (
                <div className="dropDown" ref={dropdownRef}>
                    <div className="dropDownItem" onClick={() => openDropdownModal("profile")}>
                        <i className="fa-solid fa-user"></i> {user.name}
                    </div>
                    <div className="dropDownItem" onClick={() => openDropdownModal("settings")}>
                        <i className="fa-solid fa-gear"></i> Settings
                    </div>
                    <div className="dropDownItem" onClick={() => openDropdownModal("upgrade")}>
                        <i className="fa-solid fa-cloud-arrow-up"></i> Upgrade plan
                    </div>
                    <div className="dropDownItem" onClick={handleLogout}>
                        <i className="fa-solid fa-arrow-right-from-bracket"></i> Log out
                    </div>
                </div>
            )}

            <Chat />

            <DropdownModals activeModal={activeModal} setActiveModal={setActiveModal} />

            <ScaleLoader color={theme === "dark" ? "#fff" : "#111"} loading={loading} />

            <div className="chatInput">
                <div className="inputBox">
                    <input
                        placeholder={isListening ? "Listening..." : "Ask anything"}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" ? getReply() : ""}
                    />
                    <div
                        id="micBtn"
                        className={isListening ? "listening" : ""}
                        onClick={handleVoiceInput}
                        title={isListening ? "Stop listening" : "Voice input"}
                    >
                        <i className={isListening ? "fa-solid fa-microphone-lines" : "fa-solid fa-microphone"}></i>
                    </div>
                    <div id="submit" onClick={getReply}><i className="fa-solid fa-paper-plane"></i></div>
                </div>
                <p className="info">
                    SigmaGPT can make mistakes. Check important info. See Cookie Preferences.
                </p>
            </div>
        </div>
    );
}

export default ChatWindow;