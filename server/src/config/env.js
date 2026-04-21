import dotenv from "dotenv";
dotenv.config();

export const {
  JWT_SECRET = "complaint_secrect",
  SECRET_SALT = "complaint_salt_secret",
  PORT = 5000,
} = process.env;
