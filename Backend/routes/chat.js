import express from "express";
import Thread from "../models/Thread.js";
import getOpenAIAPIResponse from "../utils/openai.js";
import { isAuthenticated } from "../middleware/auth.js";

const router = express.Router();

// Protect all chat/thread routes below
router.use(isAuthenticated);

// test
router.post("/test", async (req, res) => {
    try {
        const thread = new Thread({
            threadId: "abc",
            title: "Testing New Thread2",
            userId: req.user._id
        });

        const response = await thread.save();
        return res.send(response);
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Failed to save in DB" });
    }
});

// Get all threads of logged-in user
router.get("/thread", async (req, res) => {
    try {
        const threads = await Thread.find({ userId: req.user._id }).sort({ updatedAt: -1 });
        return res.json(threads);
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Failed to fetch threads" });
    }
});

// Get single thread if owned by logged-in user
router.get("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;

    try {
        const thread = await Thread.findOne({ threadId });

        if (!thread) {
            return res.status(404).json({ error: "Thread not found" });
        }

        if (thread.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: "Forbidden: Not your thread" });
        }

        return res.json(thread.messages);
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Failed to fetch chat" });
    }
});

// Delete single thread if owned by logged-in user
router.delete("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;

    try {
        const deletedThread = await Thread.findOneAndDelete({
            threadId,
            userId: req.user._id
        });

        if (!deletedThread) {
            return res.status(404).json({ error: "Thread not found or not authorized" });
        }

        return res.status(200).json({ success: "Thread deleted successfully" });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Failed to delete thread" });
    }
});

// Send chat message in user's own thread (or create a new one for this user)
router.post("/chat", async (req, res) => {
    const { threadId, message } = req.body;

    if (!threadId || !message) {
        return res.status(400).json({ error: "missing required fields" });
    }

    try {
        let thread = await Thread.findOne({ threadId });

        if (!thread) {
            thread = new Thread({
                threadId,
                title: message,
                userId: req.user._id,
                messages: [{ role: "user", content: message }]
            });
        } else {
            if (thread.userId.toString() !== req.user._id.toString()) {
                return res.status(403).json({ error: "Forbidden: Not your thread" });
            }
            thread.messages.push({ role: "user", content: message });
        }

        const assistantReply = await getOpenAIAPIResponse(message);

        thread.messages.push({ role: "assistant", content: assistantReply });
        thread.updatedAt = new Date();

        try {
            await thread.save();
        } catch (saveErr) {
            if (saveErr.code === 11000) {
                const existingThread = await Thread.findOne({ threadId, userId: req.user._id });
                if (existingThread) {
                    existingThread.messages.push(
                        { role: "user", content: message },
                        { role: "assistant", content: assistantReply }
                    );
                    existingThread.updatedAt = new Date();
                    await existingThread.save();
                }
            } else {
                throw saveErr;
            }
        }

        return res.json({ reply: assistantReply });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "something went wrong" });
    }
});

export default router;