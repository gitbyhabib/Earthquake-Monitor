import nodemailer from "nodemailer";
import admin from "firebase-admin";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import Twilio from "twilio";
import { Quake } from "./types";

dotenv.config();

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;

const TWILIO_SID = process.env.TWILIO_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_FROM = process.env.TWILIO_FROM;
const TWILIO_TO = process.env.TWILIO_TO;

const FCM_SERVICE_ACCOUNT_PATH = process.env.FCM_SERVICE_ACCOUNT_PATH;

// nodemailer transporter (if configured)
let transporter: nodemailer.Transporter | null = null;
if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    }
  });
}

// twilio client (if configured)
const twClient = (TWILIO_SID && TWILIO_AUTH_TOKEN) ? Twilio(TWILIO_SID, TWILIO_AUTH_TOKEN) : null;

// firebase admin init (optional)
if (FCM_SERVICE_ACCOUNT_PATH && fs.existsSync(FCM_SERVICE_ACCOUNT_PATH)) {
  const key = require(path.resolve(FCM_SERVICE_ACCOUNT_PATH));
  admin.initializeApp({
    credential: admin.credential.cert(key)
  });
}

export async function sendEmailAlert(subject: string, text: string) {
  if (!transporter) return;
  await transporter.sendMail({
    from: SMTP_USER!,
    to: SMTP_USER!, // for now send to yourself — extend later
    subject,
    text
  });
}

export async function sendSms(text: string) {
  if (!twClient || !TWILIO_FROM || !TWILIO_TO) return;
  await twClient.messages.create({
    from: TWILIO_FROM,
    to: TWILIO_TO,
    body: text
  });
}

export async function sendFcmNotification(title: string, body: string, data?: Record<string,string>) {
  if (!admin.apps.length) return;
  const message = {
    notification: { title, body },
    data: data || {},
    topic: "earthquake-alerts" // you can also use device tokens
  };
  await admin.messaging().send(message);
}

export async function sendAlertsForQuake(q: Quake) {
  const subject = `Earthquake M${q.magnitude} — ${q.place}`;
  const text = `Magnitude ${q.magnitude} earthquake at ${new Date(q.time).toLocaleString()}.
Location: ${q.place}
Coordinates: ${q.coords[1]}, ${q.coords[0]}
More: ${q.url}`;
  // fire & forget
  sendEmailAlert(subject, text).catch(err => console.error("email error", err));
  sendSms(text).catch(err => console.error("sms error", err));
  sendFcmNotification(subject, q.place, { id: q.id }).catch(err => console.error("fcm error", err));
}
