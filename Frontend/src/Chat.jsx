import "./Chat.css";
import React, { useContext, useState, useEffect } from "react";
import { MyContext } from "./MyContext";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

function Chat() {
    const {newChat, prevChats, reply} = useContext(MyContext);
    const [latestReply, setLatestReply] = useState(null);
    const [speakingId, setSpeakingId] = useState(null);

    const cleanTextForSpeech = (text = "") => {
        return text
            .replace(/```[\s\S]*?```/g, " code block ")
            .replace(/`([^`]+)`/g, "$1")
            .replace(/[#*_~>-]+/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    };

    const handleSpeak = (text, msgId) => {
        if (!("speechSynthesis" in window)) {
            alert("Text-to-speech is not supported in this browser.");
            return;
        }

        if (speakingId === msgId) {
            window.speechSynthesis.cancel();
            setSpeakingId(null);
            return;
        }

        window.speechSynthesis.cancel();

        const cleaned = cleanTextForSpeech(text);
        if (!cleaned) return;

        const utterance = new SpeechSynthesisUtterance(cleaned);
        utterance.lang = "en-IN";
        utterance.rate = 1;
        utterance.pitch = 1;

        utterance.onend = () => {
            setSpeakingId(null);
        };

        utterance.onerror = () => {
            setSpeakingId(null);
        };

        setSpeakingId(msgId);
        window.speechSynthesis.speak(utterance);
    };

    useEffect(() => {
        return () => {
            if ("speechSynthesis" in window) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    useEffect(() => {
        if(reply === null) {
            setLatestReply(null); //prevchat load
            return;
        }

        if(!prevChats?.length) return;

        const content = reply.split(" "); //individual words

        let idx = 0;
        const interval = setInterval(() => {
            setLatestReply(content.slice(0, idx+1).join(" "));

            idx++;
            if(idx >= content.length) clearInterval(interval);
        }, 40);

        return () => clearInterval(interval);

    }, [prevChats, reply])

    const lastIdx = prevChats.length - 1;
    const lastContent = latestReply === null ? prevChats[lastIdx]?.content : latestReply;

    return (
        <div className="chatContainer">
            {newChat && <h1 className="welcomeTitle">Start a New Chat!</h1>}
            <div className="chats">
                {
                    prevChats?.slice(0, -1).map((chat, idx) => 
                        <div className={chat.role === "user"? "userDiv" : "gptDiv"} key={idx}>
                            {
                                chat.role === "user"? 
                                <p className="userMessage">{chat.content}</p> : 
                                <>
                                    <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{chat.content}</ReactMarkdown>
                                    <button
                                        type="button"
                                        className={`speakBtn ${speakingId === `prev-${idx}` ? "speaking" : ""}`}
                                        onClick={() => handleSpeak(chat.content, `prev-${idx}`)}
                                        title={speakingId === `prev-${idx}` ? "Stop speaking" : "Listen to response"}
                                    >
                                        <i className={speakingId === `prev-${idx}` ? "fa-solid fa-stop" : "fa-solid fa-volume-high"}></i>
                                        <span>{speakingId === `prev-${idx}` ? "Stop" : "Listen"}</span>
                                    </button>
                                </>
                            }
                        </div>
                    )
                }

                {
                    prevChats.length > 0  && (
                        <div className="gptDiv" key={latestReply === null ? "non-typing" : "typing"}>
                            <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{lastContent}</ReactMarkdown>
                            <button
                                type="button"
                                className={`speakBtn ${speakingId === `last-${lastIdx}` ? "speaking" : ""}`}
                                onClick={() => handleSpeak(lastContent, `last-${lastIdx}`)}
                                title={speakingId === `last-${lastIdx}` ? "Stop speaking" : "Listen to response"}
                            >
                                <i className={speakingId === `last-${lastIdx}` ? "fa-solid fa-stop" : "fa-solid fa-volume-high"}></i>
                                <span>{speakingId === `last-${lastIdx}` ? "Stop" : "Listen"}</span>
                            </button>
                        </div>
                    )
                }

            </div>
        </div>
    )
}

export default Chat;