// backend/server.js
import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const TARGET_NUMBER = process.env.TARGET_NUMBER; // Ex: 55XXXXXXXXXX

// Rota para receber eventos do Trello
app.post("/trello-webhook", async (req, res) => {
  try {
    const action = req.body.action;

    if (action?.type === "updateCard" && action.data.listAfter?.name === "Aprovado") {
      const card = action.data.card;
      const message = `✅ Card aprovado: ${card.name}\n${card.shortUrl}`;

      await fetch(`https://graph.facebook.com/v17.0/${PHONE_NUMBER_ID}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: TARGET_NUMBER,
          type: "text",
          text: { body: message }
        })
      });
    }

    res.sendStatus(200);
  } catch (err) {
    console.error("Erro no webhook:", err);
    res.sendStatus(500);
  }
});

app.listen(3000, () => console.log("🚀 Servidor rodando na porta 3000"));
