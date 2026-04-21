import prisma from "../config/db.config.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { JWT_SECRET, SECRET_SALT } from "../config/env.js";

export const signup = async (req, res) => {
    try {
        const { email, username, password, role, category } = req.body;

        // Logic: Force categories based on role
        let finalCategory = null;
        if (role === "ADMIN") {
            finalCategory = "ADMIN";
        } else if (role === "STAFF") {
            finalCategory = category; // IT, HOSTEL, or ACADEMY
        }
        // Student remains null automatically
        // adng salt to the password before hashing we set a salt secret in the .env file and we can use it here to hash the password with salt
        const saltedPassword = password + SECRET_SALT;


        const hashedPassword = await bcrypt.hash(saltedPassword, 10);

        const user = await prisma.user.create({
            data: {
                email,
                username,
                password: hashedPassword,
                role,
                category: finalCategory,
            },
        });

        res
            .status(201)
            .json({
                success: true,
                message: "User registered successfully",
                id: user.id,
            });
    } catch (error) {
        res
            .status(400)
            .json({ success: false, message: "Signup failed", error: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return res.status(401).json({ message: "Invalid credentials" });
        // added salt to the password before comparing we set a salt secret in the .env file and we can use it here to hash the password with salt
        const saltedPassword = password + SECRET_SALT;
        const isMatch = await bcrypt.compare(saltedPassword, user.password);
        if (!isMatch)
            return res.status(401).json({ message: "Invalid credentials" });

        // Pack the JWT with username, role, and category
        const token = jwt.sign(
            {
                id: user.id,
                username: user.username,
                role: user.role,
                category: user.category,
            },
            JWT_SECRET,
            { expiresIn: "24h" },
        );

        res.status(200).json({
            success: true,
            token,
            user: {
                username: user.username,
                role: user.role,
                category: user.category,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server error" });
    }
};
