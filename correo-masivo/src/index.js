"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
// Crear transporter SMTP
const transporter = nodemailer_1.default.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});
// Ruta principal
app.get("/", (req, res) => {
    res.send("🚀 Bulk Email API funcionando");
});
// Envío masivo
app.post("/send-bulk", async (req, res) => {
    const { subject, message, recipients } = req.body;
    if (!recipients || !Array.isArray(recipients)) {
        return res.status(400).json({ error: "recipients debe ser un arreglo" });
    }
    const start = Date.now();
    try {
        // Crear promesas para envío concurrente
        const emailPromises = recipients.map((email) => {
            return transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: email,
                subject,
                text: message,
            });
        });
        // Ejecutar todas al mismo tiempo
        await Promise.all(emailPromises);
        const end = Date.now();
        res.json({
            success: true,
            enviados: recipients.length,
            tiempo_ms: end - start,
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error enviando correos" });
    }
});
app.listen(3000, () => {
    console.log("Servidor corriendo en http://localhost:3000");
});
