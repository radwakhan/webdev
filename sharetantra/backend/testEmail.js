import transporter from "./config/email.js";

async function testEmail() {
    try {
        await transporter.verify();

        console.log("Email service connected successfully!");

    } catch (error) {
        console.error("Email connection failed:", error.message);
    }
}

testEmail();