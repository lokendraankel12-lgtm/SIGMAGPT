import './App.css';
import { API_BASE_URL, getAuthHeaders } from "./config";
import Sidebar from "./Sidebar.jsx";
import ChatWindow from "./ChatWindow.jsx";
import { MyContext } from "./MyContext.jsx";
import { useState, useEffect } from 'react';
import { v1 as uuidv1 } from "uuid";
import AuthModal from "./AuthModal.jsx";

function App() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(null);
  const [currThreadId, setCurrThreadId] = useState(uuidv1());
  const [prevChats, setPrevChats] = useState([]);
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);

  // Auth states
  const [user, setUser] = useState(null);
  const [authModal, setAuthModal] = useState(null); // "login" | "signup" | null

  // Theme state ("dark" | "light")
  const [theme, setTheme] = useState(() => localStorage.getItem("sigmaTheme") || "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("sigmaTheme", theme);
  }, [theme]);

  // Page refresh pe session check karne ke liye /me
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
          headers: getAuthHeaders(),
          credentials: "include"
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          localStorage.removeItem("sigmaToken");
          setUser(null);
        }
      } catch (err) {
        console.log("Auth check failed:", err);
        setUser(null);
      }
    };
    checkAuth();
  }, []);

  const providerValues = {
    prompt, setPrompt,
    reply, setReply,
    currThreadId, setCurrThreadId,
    newChat, setNewChat,
    prevChats, setPrevChats,
    allThreads, setAllThreads,
    user, setUser,
    authModal, setAuthModal,
    theme, setTheme
  };

  return (
    <div className='app'>
      <MyContext.Provider value={providerValues}>
        <Sidebar />
        <ChatWindow />
        <AuthModal />
      </MyContext.Provider>
    </div>
  );
}

export default App;