import { apiRequest } from "./api";

// Register student
export const registerStudent = async (studentData) => {
    return await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(studentData)
    });
};

// Verify OTP
export const verifyOtp = async (email, otp) => {
    return await apiRequest("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email, otp })
    });
};

// Resend OTP
export const resendOtp = async (email) => {
    return await apiRequest("/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({ email })
    });
};

// Login student
export const loginStudent = async (email, password) => {
    const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });

    // Save JWT token
    localStorage.setItem("token", data.token);

    // Save student information
    localStorage.setItem("user", JSON.stringify(data.user));

    return data;
};

// Get logged-in student profile
export const getCurrentUser = async () => {
    return await apiRequest("/auth/me", {
        method: "GET"
    });
};

// Logout student
export const logoutStudent = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
};