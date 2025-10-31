const express = require("express");
const nodemailer = require("nodemailer");

const router = express.Router();

// ✅ POST route to handle contact form
router.post("/", async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    // ✅ Configure mail transporter
    const transporter = nodemailer.createTransport({
      //   service: "gmail",
      //   auth: {
      //     user: "", // 🔒 your admin email
      //     pass: "your-app-password", // 🔑 app-specific password from Gmail
      //   },

      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER, // Your email address
        pass: process.env.SMTP_PASS, // Your email password or app password
      },
    });

    // ✅ 1. Send email to admin
    const adminMail = {
      from: `"AB Fragrance Contact" <${email}>`,
      to: "fahadvlog83@gmail.com",
      subject: `New Contact Form Message from ${name}`,
      html: `
        <h2>New Contact Message</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `,
    };

    // ✅ 2. Send confirmation email to user
    const userMail = {
      from: `"AB Fragrance" <youradminemail@gmail.com>`,
      to: email,
      subject: "Thanks for contacting AB Fragrance!",
      html: `
        <h3>Hello ${name},</h3>
        <p>Thank you for reaching out to us. We have received your message and will get back to you within 2 hours.</p>
        <p>Best Regards,<br><strong>AB Fragrance Team</strong></p>
      `,
    };

    // Send both emails
    await transporter.sendMail(adminMail);
    await transporter.sendMail(userMail);

    res
      .status(200)
      .json({ success: true, message: "Emails sent successfully" });
  } catch (error) {
    console.error("Error sending mail:", error);
    res.status(500).json({ error: "Failed to send email" });
  }
});

module.exports = router;
