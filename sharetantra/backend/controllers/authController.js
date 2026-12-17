import pool from "../config/db.js";
import transporter from "../config/email.js";

import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";


// Register Student

export const registerStudent = async (req, res) => {

    let connection;

    try {

        const {
            name,
            email,
            roll_no,
            department,
            academic_year,
            password
        } = req.body;

        // Validate required fields

        if (
            !name ||
            !email ||
            !roll_no ||
            !department ||
            !academic_year ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        // Validate input types

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof department !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration details."
            });
        }

        // Validate email format

        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address."
            });
        }

        // Validate KIET email domain

        const collegeDomain =
            process.env.COLLEGE_EMAIL_DOMAIN?.trim().toLowerCase();

        if (!collegeDomain) {
            throw new Error("College email domain is not configured.");
        }

        const emailDomain = normalizedEmail.split("@")[1];

        if (emailDomain !== collegeDomain) {
            return res.status(400).json({
                success: false,
                message: "Please use your official KIET email address."
            });
        }

        // Validate password

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        // bcrypt supports passwords up to 72 bytes

        if (Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                success: false,
                message: "Password is too long."
            });
        }

        // Validate academic year

        const year = Number(academic_year);

        if (
            !Number.isInteger(year) ||
            year < 1 ||
            year > 6
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid academic year."
            });
        }

        // Normalize student details

        const studentName = name.trim();
        const studentRoll = String(roll_no).trim();
        const studentDepartment = department.trim();

        if (
            studentName.length < 2 ||
            studentName.length > 100 ||
            studentRoll.length < 1 ||
            studentRoll.length > 50 ||
            studentDepartment.length < 2 ||
            studentDepartment.length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid student details."
            });
        }

        // Get database connection

        connection = await pool.getConnection();

        await connection.beginTransaction();

        // Check duplicate email or roll number

        const [existingUsers] = await connection.execute(
            `SELECT id
             FROM users
             WHERE email = ?
             OR roll_no = ?`,
            [normalizedEmail, studentRoll]
        );

        if (existingUsers.length > 0) {

            await connection.rollback();

            return res.status(409).json({
                success: false,
                message: "Email or roll number is already registered."
            });
        }

        // Hash password

        const passwordHash = await bcrypt.hash(password, 12);

        // Generate six-digit OTP

        const otp = crypto
            .randomInt(100000, 1000000)
            .toString();

        // Hash OTP

        const otpHash = await bcrypt.hash(otp, 10);

        // OTP expiry: 10 minutes

        const otpExpiry = new Date(
            Date.now() + 10 * 60 * 1000
        );

        // Insert pending student account

        await connection.execute(
            `INSERT INTO users
            (
                name,
                email,
                roll_no,
                password_hash,
                department,
                academic_year,
                role,
                verification_status,
                account_status,
                otp_hash,
                otp_expires_at,
                otp_last_sent_at
            )
            VALUES (
                ?, ?, ?, ?, ?, ?,
                'student',
                FALSE,
                'active',
                ?, ?, NOW()
            )`,
            [
                studentName,
                normalizedEmail,
                studentRoll,
                passwordHash,
                studentDepartment,
                year,
                otpHash,
                otpExpiry
            ]
        );

        // Commit database transaction

        await connection.commit();

        // Send OTP email

        await transporter.sendMail({

            from: process.env.EMAIL_FROM,

            to: normalizedEmail,

            subject: "Verify Your ShareTantra Account",

            text: `
Hello ${studentName},

Welcome to ShareTantra!

Your email verification OTP is:

${otp}

This OTP will expire in 10 minutes.

If you did not request this verification,
please ignore this email.

Regards,
ShareTantra Team
            `

        });

        return res.status(201).json({

            success: true,

            message:
                "Registration successful. Please check your email for OTP verification."

        });

    } catch (error) {

        if (connection) {
            await connection.rollback().catch(() => {});
        }

        console.error("Registration error:", error.message);

        if (error.code === "ER_DUP_ENTRY") {

            return res.status(409).json({
                success: false,
                message: "Email or roll number is already registered."
            });

        }

        return res.status(500).json({

            success: false,

            message: "Registration failed. Please try again."

        });

    } finally {

        if (connection) {
            connection.release();
        }

    }

};


// Verify Student OTP

export const verifyOtp = async (req, res) => {

    let connection;

    try {

        const { email, otp } = req.body;

        if (!email || !otp || typeof email !== "string") {

            return res.status(400).json({
                success: false,
                message: "Email and OTP are required."
            });

        }

        const normalizedEmail = email.trim().toLowerCase();

        const enteredOtp = String(otp).trim();

        // Validate OTP format

        if (!/^\d{6}$/.test(enteredOtp)) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid six-digit OTP."
            });

        }

        // Connect to database

        connection = await pool.getConnection();

        await connection.beginTransaction();

        // Find student account

        const [users] = await connection.execute(
            `SELECT
                id,
                otp_hash,
                otp_expires_at,
                otp_attempts,
                verification_status
             FROM users
             WHERE email = ?
             FOR UPDATE`,
            [normalizedEmail]
        );

        if (users.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Account not found."
            });

        }

        const user = users[0];

        // Check existing verification status

        if (user.verification_status) {

            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Account is already verified."
            });

        }

        // Check OTP availability

        if (!user.otp_hash || !user.otp_expires_at) {

            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "No active OTP found. Please request a new OTP."
            });

        }

        // Maximum five OTP attempts

        if (user.otp_attempts >= 5) {

            await connection.rollback();

            return res.status(429).json({
                success: false,
                message: "Maximum OTP attempts reached. Please request a new OTP."
            });

        }

        // Check OTP expiry

        const expiryTime = new Date(
            user.otp_expires_at
        ).getTime();

        if (Date.now() >= expiryTime) {

            await connection.execute(
                `UPDATE users
                 SET otp_hash = NULL,
                     otp_expires_at = NULL,
                     otp_attempts = 0
                 WHERE id = ?`,
                [user.id]
            );

            await connection.commit();

            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new OTP."
            });

        }

        // Compare OTP

        const isOtpValid = await bcrypt.compare(
            enteredOtp,
            user.otp_hash
        );

        // Incorrect OTP

        if (!isOtpValid) {

            await connection.execute(
                `UPDATE users
                 SET otp_attempts = otp_attempts + 1
                 WHERE id = ?`,
                [user.id]
            );

            await connection.commit();

            return res.status(400).json({
                success: false,
                message: "Incorrect OTP."
            });

        }

        // Verify student account

        await connection.execute(
            `UPDATE users
             SET verification_status = TRUE,
                 otp_hash = NULL,
                 otp_expires_at = NULL,
                 otp_attempts = 0
             WHERE id = ?`,
            [user.id]
        );

        await connection.commit();

        return res.status(200).json({

            success: true,

            message:
                "Email verified successfully. Your account is now active."

        });

    } catch (error) {

        if (connection) {
            await connection.rollback().catch(() => {});
        }

        console.error("OTP verification error:", error.message);

        return res.status(500).json({

            success: false,

            message: "OTP verification failed. Please try again."

        });

    } finally {

        if (connection) {
            connection.release();
        }

    }

};


// Resend Student OTP

export const resendOtp = async (req, res) => {

    let connection;

    try {

        const { email } = req.body;

        if (!email || typeof email !== "string") {

            return res.status(400).json({
                success: false,
                message: "Email is required."
            });

        }

        const normalizedEmail = email.trim().toLowerCase();

        // Connect to database

        connection = await pool.getConnection();

        await connection.beginTransaction();

        // Find student account

        const [users] = await connection.execute(
            `SELECT
                id,
                name,
                verification_status,
                otp_last_sent_at
             FROM users
             WHERE email = ?
             FOR UPDATE`,
            [normalizedEmail]
        );

        if (users.length === 0) {

            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Account not found."
            });

        }

        const user = users[0];

        // Check verification status

        if (user.verification_status) {

            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Your account is already verified."
            });

        }

        // Check 60-second resend cooldown

        if (user.otp_last_sent_at) {

            const lastSentTime = new Date(
                user.otp_last_sent_at
            ).getTime();

            const secondsPassed = Math.floor(
                (Date.now() - lastSentTime) / 1000
            );

            if (secondsPassed < 60) {

                await connection.rollback();

                return res.status(429).json({

                    success: false,

                    message:
                        `Please wait ${60 - secondsPassed} seconds before requesting another OTP.`

                });

            }

        }

        // Generate new OTP

        const otp = crypto
            .randomInt(100000, 1000000)
            .toString();

        // Hash OTP

        const otpHash = await bcrypt.hash(otp, 10);

        // Set new expiry time

        const otpExpiry = new Date(
            Date.now() + 10 * 60 * 1000
        );

        // Update OTP in database

        await connection.execute(
            `UPDATE users
             SET otp_hash = ?,
                 otp_expires_at = ?,
                 otp_attempts = 0,
                 otp_last_sent_at = NOW()
             WHERE id = ?`,
            [
                otpHash,
                otpExpiry,
                user.id
            ]
        );

        await connection.commit();

        // Send new OTP

        await transporter.sendMail({

            from: process.env.EMAIL_FROM,

            to: normalizedEmail,

            subject: "Your New ShareTantra Verification OTP",

            text: `
Hello ${user.name},

Your new ShareTantra verification OTP is:

${otp}

This OTP will expire in 10 minutes.

If you did not request this OTP,
please ignore this email.

Regards,
ShareTantra Team
            `

        });

        return res.status(200).json({

            success: true,

            message: "A new OTP has been sent to your registered email."

        });

    } catch (error) {

        if (connection) {
            await connection.rollback().catch(() => {});
        }

        console.error("Resend OTP error:", error.message);

        return res.status(500).json({

            success: false,

            message: "Unable to resend OTP. Please try again later."

        });

    } finally {

        if (connection) {
            connection.release();
        }

    }

};


// Student Login

export const loginStudent = async (req, res) => {

    try {

        const { email, password } = req.body;

        // Validate login details

        if (
            !email ||
            !password ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {

            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });

        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find student in database

        const [users] = await pool.execute(
            `SELECT
                id,
                name,
                email,
                roll_no,
                password_hash,
                department,
                academic_year,
                role,
                verification_status,
                account_status
             FROM users
             WHERE email = ?`,
            [normalizedEmail]
        );

        if (users.length === 0) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }

        const user = users[0];

        // Verify password

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }

        // Check email verification

        if (!user.verification_status) {

            return res.status(403).json({
                success: false,
                message: "Please verify your email before logging in."
            });

        }

        // Check account status

        if (user.account_status !== "active") {

            return res.status(403).json({
                success: false,
                message: "Your account is restricted or suspended."
            });

        }

        // Check JWT secret

        if (!process.env.JWT_SECRET) {

            throw new Error("JWT_SECRET is not configured.");

        }

        // Generate JWT token

        const token = jwt.sign(

            {
                id: user.id,
                email: user.email,
                role: user.role
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "7d"
            }

        );

        // Return successful response

        return res.status(200).json({

            success: true,

            message: "Login successful.",

            token,

            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                roll_no: user.roll_no,
                department: user.department,
                academic_year: user.academic_year,
                role: user.role
            }

        });

    } catch (error) {

        console.error("Login error:", error.message);

        return res.status(500).json({

            success: false,

            message: "Login failed. Please try again."

        });

    }

};