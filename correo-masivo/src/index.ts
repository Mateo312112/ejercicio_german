import "dotenv/config";
import express, { Request, Response } from "express";
import nodemailer from "nodemailer";

const app = express();
app.use(express.json());

// Crear transporter SMTP
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Ruta principal
app.get("/", (req: Request, res: Response) => {
  res.send("🚀 Bulk Email API funcionando");
});

// Envío masivo
app.post("/send-bulk", async (req: Request, res: Response) => {
  const { subject, message, recipients } = req.body;

  if (!recipients || !Array.isArray(recipients)) {
    return res.status(400).json({ error: "recipients debe ser un arreglo" });
  }

  const start = Date.now();

  try {
    // Crear promesas para envío concurrente
    const emailPromises = recipients.map((email: string) => {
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

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error enviando correos" });
  }
});

app.listen(3000, () => {
  console.log("Servidor corriendo en http://localhost:3000");
});
