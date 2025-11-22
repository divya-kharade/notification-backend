const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");

const app = express();
app.use(cors());
app.use(express.json());

// Initialize firebase admin
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

let deviceTokens = []; // store tokens temporarily (later use DB)

app.get("/", (req, res) => {
  res.send("Notifications backend running...");
});

// API to register device token
app.post("/register-token", (req, res) => {
  const { token } = req.body;

  if (!token) return res.status(400).json({ error: "Token missing" });

  if (!deviceTokens.includes(token)) {
    deviceTokens.push(token);
    console.log("Token registered:", token);
  }

  res.json({ message: "Token saved successfully" });
});

// API to send notification
app.post("/send-notification", async (req, res) => {
  const { title, body } = req.body;

  if (!title || !body)
    return res.status(400).json({ error: "Title and body required" });

  try {
    const message = {
      notification: { title, body },
      tokens: deviceTokens
    };

    const response = await admin.messaging().sendEachForMulticast(message);
    console.log("Notification response:", response);

    res.json({ success: true, result: response });
  } catch (error) {
    console.error("Error sending notification:", error);
    res.status(500).json({ error: "Failed to send notification" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
