# 🔌 Frontend API Integration Examples

## 📌 Base Configuration

```javascript
// Frontend Constants
const API_URL = "http://localhost:5000/api";
const getAuthToken = () => localStorage.getItem("token");

// Axios Instance
import axios from "axios";

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

## 🔐 Authentication

### 1. Admin Login

```javascript
// Frontend React Example
const handleLogin = async (email, password) => {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (data.success) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("admin", JSON.stringify(data.admin));
      console.log("Login successful!");
      navigate("/dashboard"); // Redirect
    } else {
      console.error("Login failed:", data.message);
    }
  } catch (error) {
    console.error("Error:", error);
  }
};
```

### 2. Get Admin Profile

```javascript
const getProfile = async () => {
  try {
    const response = await apiClient.get("/auth/profile");
    console.log("Admin Profile:", response.data.data);
    return response.data.data;
  } catch (error) {
    console.error("Failed to fetch profile:", error);
  }
};
```

### 3. Update Password

```javascript
const updatePassword = async (currentPassword, newPassword) => {
  try {
    const response = await apiClient.put("/auth/password", {
      currentPassword,
      newPassword,
    });

    if (response.data.success) {
      console.log("Password updated successfully!");
      return true;
    }
  } catch (error) {
    console.error("Password update failed:", error);
    return false;
  }
};
```

### 4. Logout

```javascript
const handleLogout = async () => {
  try {
    await apiClient.post("/auth/logout");
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    navigate("/login"); // Redirect to login
  } catch (error) {
    console.error("Logout failed:", error);
  }
};
```

---

## 💳 Payment Integration

### 1. Initialize Paystack Payment

```javascript
const initializePaystackPayment = async (fullName, email, amount) => {
  try {
    const response = await fetch(`${API_URL}/payments/paystack/initialize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        email,
        amount, // in Naira
      }),
    });

    const data = await response.json();

    if (data.success) {
      // Redirect to Paystack
      window.location.href = data.data.authorizationUrl;
      // Store reference for later verification
      localStorage.setItem("paymentReference", data.data.reference);
    }
  } catch (error) {
    console.error("Payment initialization failed:", error);
  }
};

// Call on Donate button click
const handleDonate = async (e) => {
  e.preventDefault();
  const fullName = document.getElementById("fullName").value;
  const email = document.getElementById("email").value;
  const amount = parseFloat(document.getElementById("amount").value);

  if (amount < 100) {
    alert("Minimum donation is ₦100");
    return;
  }

  initializePaystackPayment(fullName, email, amount);
};
```

### 2. Verify Paystack Payment (After Redirect)

```javascript
// Call this on the page that user returns to after Paystack
useEffect(() => {
  const verifyPayment = async () => {
    const reference = localStorage.getItem("paymentReference");
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status"); // Paystack returns ?status=1 on success

    if (status === "1" && reference) {
      try {
        const response = await fetch(`${API_URL}/payments/paystack/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference }),
        });

        const data = await response.json();

        if (data.success) {
          console.log("Payment verified!", data.data);
          localStorage.removeItem("paymentReference");
          // Show success message
          toast.success("Payment successful! Thank you for your donation.");
        } else {
          toast.error("Payment verification failed");
        }
      } catch (error) {
        console.error("Verification error:", error);
      }
    }
  };

  verifyPayment();
}, []);
```

### 3. Bank Transfer Donation

```javascript
const submitBankTransfer = async (formData) => {
  try {
    const response = await fetch(`${API_URL}/payments/bank-transfer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        amount: parseFloat(formData.amount),
        paymentMethod: "bank_transfer",
        remarks: formData.remarks,
      }),
    });

    const data = await response.json();

    if (data.success) {
      // Display bank details
      showBankDetails({
        bankAccount: data.data.bankAccount,
        bankName: data.data.bankName,
        accountName: data.data.accountName,
        transactionId: data.data.transactionId,
      });

      toast.success("Please complete the bank transfer and we will verify it.");
    }
  } catch (error) {
    console.error("Bank transfer submission error:", error);
    toast.error("Failed to submit donation. Please try again.");
  }
};
```

---

## 📧 Contact Form

### Submit Contact Form

```javascript
const submitContactForm = async (e) => {
  e.preventDefault();

  const formData = {
    fullName: document.getElementById("fullName").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    subject: document.getElementById("subject").value,
    message: document.getElementById("message").value,
  };

  try {
    const response = await fetch(`${API_URL}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (data.success) {
      console.log("Message sent successfully!");
      // Reset form
      e.target.reset();
      // Show success toast
      toast.success("Your message has been sent. We will contact you soon.");
    } else {
      toast.error(data.message || "Failed to send message");
    }
  } catch (error) {
    console.error("Contact form error:", error);
    toast.error("An error occurred. Please try again.");
  }
};
```

---

## 📊 Admin Dashboard

### Get All Donations

```javascript
const fetchDonations = async (page = 1, limit = 10) => {
  try {
    const response = await apiClient.get("/payments/donations", {
      params: { page, limit },
    });

    console.log("Donations:", response.data.data);
    console.log("Pagination:", response.data.pagination);

    return response.data;
  } catch (error) {
    console.error("Failed to fetch donations:", error);
  }
};

// Usage in React Component
const [donations, setDonations] = useState([]);
const [pagination, setPagination] = useState({});

useEffect(() => {
  const loadDonations = async () => {
    const data = await fetchDonations(1, 10);
    if (data) {
      setDonations(data.data);
      setPagination(data.pagination);
    }
  };

  loadDonations();
}, []);
```

### Get Donation Details

```javascript
const getDonationDetails = async (donationId) => {
  try {
    const response = await apiClient.get(`/payments/donations/${donationId}`);
    return response.data.data;
  } catch (error) {
    console.error("Failed to fetch donation:", error);
  }
};
```

### Get Donation Statistics

```javascript
const getDonationStats = async () => {
  try {
    const response = await apiClient.get("/payments/stats");
    return response.data.data;
  } catch (error) {
    console.error("Failed to fetch stats:", error);
  }
};

// Display stats in dashboard
useEffect(() => {
  const loadStats = async () => {
    const stats = await getDonationStats();
    console.log("Total Donations:", stats.totalDonations);
    console.log("Total Amount:", stats.totalAmount);
    console.log("Average Amount:", stats.averageAmount);
  };

  loadStats();
}, []);
```

---

## 💬 Contact Management (Admin)

### Get All Messages

```javascript
const getContactMessages = async (page = 1, filter = "all") => {
  try {
    const response = await apiClient.get("/contact/messages", {
      params: { page, limit: 10, filter },
    });

    return response.data;
  } catch (error) {
    console.error("Failed to fetch messages:", error);
  }
};

// Filter options: 'all', 'unread', 'responded'
```

### Get Message Details

```javascript
const getMessageDetails = async (messageId) => {
  try {
    const response = await apiClient.get(`/contact/${messageId}`);
    // Message is marked as read automatically
    return response.data.data;
  } catch (error) {
    console.error("Failed to fetch message:", error);
  }
};
```

### Send Response to Message

```javascript
const respondToMessage = async (messageId, responseText) => {
  try {
    const response = await apiClient.put(`/contact/${messageId}/respond`, {
      response: responseText,
    });

    if (response.data.success) {
      console.log("Response sent successfully!");
      toast.success("Reply sent to visitor");
      return true;
    }
  } catch (error) {
    console.error("Failed to send response:", error);
    return false;
  }
};

// Usage
const handleReply = async (messageId) => {
  const replyText = document.getElementById("replyBox").value;
  const success = await respondToMessage(messageId, replyText);

  if (success) {
    // Refresh messages list
    loadMessages();
  }
};
```

### Delete Message

```javascript
const deleteMessage = async (messageId) => {
  try {
    const response = await apiClient.delete(`/contact/${messageId}`);

    if (response.data.success) {
      console.log("Message deleted");
      toast.success("Message deleted successfully");
      return true;
    }
  } catch (error) {
    console.error("Failed to delete message:", error);
    return false;
  }
};
```

### Get Contact Statistics

```javascript
const getContactStats = async () => {
  try {
    const response = await apiClient.get("/contact/stats");
    return response.data.data;
  } catch (error) {
    console.error("Failed to fetch stats:", error);
  }
};

// Usage - display on dashboard
useEffect(() => {
  const loadStats = async () => {
    const stats = await getContactStats();
    console.log("Total Messages:", stats.totalMessages);
    console.log("Unread:", stats.unreadMessages);
    console.log("Pending Responses:", stats.pendingMessages);
  };

  loadStats();
}, []);
```

---

## ⚠️ Error Handling

```javascript
// General error handler for all API calls
const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error
    const status = error.response.status;
    const message = error.response.data.message;

    switch (status) {
      case 400:
        console.error("Validation error:", error.response.data.errors);
        toast.error("Invalid input. Please check your form.");
        break;
      case 401:
        console.error("Unauthorized - redirecting to login");
        localStorage.removeItem("token");
        window.location.href = "/login";
        break;
      case 404:
        toast.error("Resource not found");
        break;
      case 429:
        toast.error("Too many requests. Please wait a moment.");
        break;
      case 500:
        toast.error("Server error. Please try again later.");
        break;
      default:
        toast.error(message || "An error occurred");
    }
  } else if (error.request) {
    console.error("No response received:", error.request);
    toast.error("Network error. Please check your connection.");
  } else {
    console.error("Error:", error.message);
    toast.error("An unexpected error occurred");
  }
};

// Wrap API calls with error handling
try {
  // API call here
} catch (error) {
  handleApiError(error);
}
```

---

## 🧪 Complete Form Component Example

```javascript
import React, { useState } from "react";
import axios from "axios";

const DonateForm = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    amount: "",
    paymentMethod: "paystack", // or 'bank_transfer'
  });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (formData.paymentMethod === "paystack") {
        // Initialize Paystack payment
        const response = await axios.post(
          "http://localhost:5000/api/payments/paystack/initialize",
          {
            fullName: formData.fullName,
            email: formData.email,
            amount: parseFloat(formData.amount),
          },
        );

        if (response.data.success) {
          // Redirect to Paystack
          window.location.href = response.data.data.authorizationUrl;
        }
      } else {
        // Bank transfer
        const response = await axios.post(
          "http://localhost:5000/api/payments/bank-transfer",
          {
            ...formData,
            amount: parseFloat(formData.amount),
          },
        );

        if (response.data.success) {
          alert(
            `Please transfer ₦${formData.amount} to:\n` +
              `Account: ${response.data.data.bankAccount}\n` +
              `Bank: ${response.data.data.bankName}`,
          );
        }
      }
    } catch (error) {
      console.error("Donation error:", error);
      alert("Error processing donation. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        name="fullName"
        placeholder="Full Name"
        value={formData.fullName}
        onChange={handleInputChange}
        required
      />
      <input
        type="email"
        name="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleInputChange}
        required
      />
      <input
        type="number"
        name="amount"
        placeholder="Amount (₦)"
        value={formData.amount}
        onChange={handleInputChange}
        min="100"
        required
      />
      <select
        name="paymentMethod"
        value={formData.paymentMethod}
        onChange={handleInputChange}
      >
        <option value="paystack">Paystack (Online)</option>
        <option value="bank_transfer">Bank Transfer</option>
      </select>
      <button type="submit" disabled={loading}>
        {loading ? "Processing..." : "Donate Now"}
      </button>
    </form>
  );
};

export default DonateForm;
```

---

## 📝 Response Format Examples

All API responses follow this format:

### Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data here
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    // Validation errors (if applicable)
  ]
}
```

---

## 🔑 Authentication Headers

```javascript
// Include in all protected endpoints:
headers: {
  'Authorization': 'Bearer <your_jwt_token_here>',
  'Content-Type': 'application/json'
}
```

---

**Last Updated:** February 3, 2026  
**API Version:** 1.0.0
