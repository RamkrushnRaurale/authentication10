require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const nodemailer = require("nodemailer");
const fs = require("fs");
const path = require("path");

const app = express();

/* ================= MIDDLEWARE ================= */

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://authentication10.vercel.app"
    ],
    credentials: true,
  })
);

app.use(express.json());

/* ================= FILE-BASED USER STORE (no MySQL) ================= */

const DB_FILE = path.join(__dirname, "users.json");

const loadUsers = () => {
  try {
    if (!fs.existsSync(DB_FILE)) return [];
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch (err) {
    console.log("❌ USER STORE LOAD ERROR:", err.message);
    return [];
  }
};

const saveUsers = (users) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2), "utf8");
  } catch (err) {
    console.log("❌ USER STORE SAVE ERROR:", err.message);
  }
};

let users = loadUsers();
let nextId = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;

console.log(`✅ USER STORE READY (${users.length} users)`);

/* ================= ORDER STORE ================= */

const ORDERS_FILE = path.join(__dirname, "orders.json");
const loadOrders = () => {
  if (!fs.existsSync(ORDERS_FILE)) return [];

  const storedOrders = JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8"));
  if (!Array.isArray(storedOrders)) {
    throw new Error("Order store must contain an array");
  }
  return storedOrders;
};

let orders = loadOrders();

const saveOrders = () => {
  const temporaryFile = `${ORDERS_FILE}.tmp`;
  fs.writeFileSync(temporaryFile, JSON.stringify(orders, null, 2), "utf8");
  fs.renameSync(temporaryFile, ORDERS_FILE);
};

let productCatalogCache = null;
const getProductCatalog = async () => {
  if (productCatalogCache && productCatalogCache.expiresAt > Date.now()) {
    return productCatalogCache.products;
  }

  const response = await fetch("https://dummyjson.com/products?limit=0");
  if (!response.ok) {
    const error = new Error("Product catalog is temporarily unavailable");
    error.status = 502;
    throw error;
  }

  const data = await response.json();
  if (!Array.isArray(data.products) || data.products.length === 0) {
    const error = new Error("Product catalog returned no products");
    error.status = 502;
    throw error;
  }

  productCatalogCache = {
    expiresAt: Date.now() + 5 * 60 * 1000,
    products: new Map(data.products.map((product) => [product.id, product])),
  };
  return productCatalogCache.products;
};

const getPricedItems = async (requestedItems) => {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0 || requestedItems.length > 50) {
    const error = new Error("Cart must contain between 1 and 50 products");
    error.status = 400;
    throw error;
  }

  const catalog = await getProductCatalog();
  const seenProductIds = new Set();
  return requestedItems.map((item) => {
    if (!item || typeof item !== "object") {
      const error = new Error("Cart contains invalid product data");
      error.status = 400;
      throw error;
    }

    const productId = Number(item.productId);
    const quantity = Number(item.quantity);
    const product = catalog.get(productId);

    if (
      !Number.isSafeInteger(productId) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 99 ||
      seenProductIds.has(productId)
    ) {
      const error = new Error("Cart contains invalid product quantities");
      error.status = 400;
      throw error;
    }
    if (!product) {
      const error = new Error(`Product ${productId} is no longer available`);
      error.status = 409;
      throw error;
    }
    if (quantity > product.stock) {
      const error = new Error(`${product.title} has only ${product.stock} in stock`);
      error.status = 409;
      throw error;
    }
    if (!Number.isFinite(product.price) || product.price <= 0) {
      const error = new Error(`${product.title} has invalid pricing`);
      error.status = 502;
      throw error;
    }

    seenProductIds.add(productId);
    return {
      productId,
      title: product.title,
      quantity,
      unitPricePaise: Math.round(product.price * 100),
      thumbnail: product.thumbnail,
    };
  });
};

const calculateOrderTotals = (items) => {
  const subtotalPaise = items.reduce(
    (total, item) => total + item.unitPricePaise * item.quantity,
    0
  );
  const discountPaise = Math.floor(subtotalPaise / 500) * 100;
  const platformFeePaise = 1100;

  return {
    subtotalPaise,
    discountPaise,
    platformFeePaise,
    amountPaise: subtotalPaise - discountPaise + platformFeePaise,
  };
};

const getRazorpayClient = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

/* ================= TEST ROUTE ================= */

app.get("/", (req, res) => {
  res.send("✅ Backend Running");
});

/* ================= NODEMAILER ================= */

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/* ================= HELPERS ================= */

const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const validatePassword = (password) => {
  return password.length >= 8;
};

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "15m",
    }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
    },
    process.env.REFRESH_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

/* ================= AUTH MIDDLEWARE ================= */

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      message: "Access Token Missing",
    });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({
        message: "Invalid or Expired Access Token",
      });
    }

    req.user = decoded;
    next();
  });
};

/* ================= PAYMENTS & ORDERS ================= */

app.post("/payments/create-order", verifyToken, async (req, res) => {
  const razorpay = getRazorpayClient();
  if (!razorpay) {
    return res.status(503).json({
      message: "Razorpay is not configured on the server",
    });
  }

  try {
    const items = await getPricedItems(req.body.items);
    const totals = calculateOrderTotals(items);
    const receipt = `cart_${crypto.randomBytes(12).toString("hex")}`;
    const razorpayOrder = await razorpay.orders.create({
      amount: totals.amountPaise,
      currency: "INR",
      receipt,
      notes: {
        userId: String(req.user.id),
      },
    });
    const createdAt = new Date().toISOString();

    orders.push({
      orderId: razorpayOrder.id,
      userId: req.user.id,
      items,
      ...totals,
      currency: "INR",
      status: "awaiting_payment",
      paymentStatus: "pending",
      paymentMethod: "razorpay",
      createdAt,
      events: [{ label: "Order created", status: "complete", timestamp: createdAt }],
    });
    saveOrders();

    res.status(201).json({
      keyId: process.env.RAZORPAY_KEY_ID,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
    });
  } catch (error) {
    console.error("Razorpay order creation failed:", error.message);
    res.status(error.status || 502).json({
      message: error.status ? error.message : "Unable to start Razorpay checkout",
    });
  }
});

app.post("/payments/verify", verifyToken, async (req, res) => {
  const {
    razorpay_order_id: razorpayOrderId,
    razorpay_payment_id: razorpayPaymentId,
    razorpay_signature: razorpaySignature,
  } = req.body;

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return res.status(400).json({ message: "Razorpay payment details are required" });
  }

  const order = orders.find((entry) => entry.orderId === razorpayOrderId);
  if (!order || String(order.userId) !== String(req.user.id)) {
    return res.status(404).json({ message: "Order not found" });
  }
  if (order.paymentStatus === "paid" && order.paymentId === razorpayPaymentId) {
    return res.status(200).json({ orderId: order.orderId });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(503).json({ message: "Razorpay is not configured on the server" });
  }

  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
  const expectedBuffer = Buffer.from(expectedSignature, "hex");
  const providedBuffer = Buffer.from(razorpaySignature, "hex");
  if (
    expectedBuffer.length !== providedBuffer.length ||
    !crypto.timingSafeEqual(expectedBuffer, providedBuffer)
  ) {
    return res.status(400).json({ message: "Payment signature is invalid" });
  }

  const razorpay = getRazorpayClient();
  if (!razorpay) {
    return res.status(503).json({ message: "Razorpay is not configured on the server" });
  }

  try {
    const [gatewayOrder, payment] = await Promise.all([
      razorpay.orders.fetch(razorpayOrderId),
      razorpay.payments.fetch(razorpayPaymentId),
    ]);

    if (
      gatewayOrder.amount !== order.amountPaise ||
      gatewayOrder.currency !== order.currency ||
      String(gatewayOrder.notes?.userId) !== String(req.user.id) ||
      payment.order_id !== razorpayOrderId ||
      payment.amount !== order.amountPaise ||
      payment.currency !== order.currency
    ) {
      return res.status(400).json({ message: "Payment does not match this order" });
    }

    let verifiedPayment = payment;
    if (payment.status === "authorized") {
      verifiedPayment = await razorpay.payments.capture(
        razorpayPaymentId,
        order.amountPaise,
        order.currency
      );
    }
    if (verifiedPayment.status !== "captured") {
      return res.status(409).json({ message: "Payment has not been captured" });
    }

    const paidAt = new Date().toISOString();
    order.paymentId = razorpayPaymentId;
    order.paymentStatus = "paid";
    order.status = "confirmed";
    order.paidAt = paidAt;
    order.events.push({
      label: "Payment confirmed",
      status: "complete",
      timestamp: paidAt,
    });
    saveOrders();

    res.status(200).json({ orderId: order.orderId });
  } catch (error) {
    console.error("Razorpay payment verification failed:", error.message);
    res.status(502).json({ message: "Unable to verify payment with Razorpay" });
  }
});

app.post("/orders/cod", verifyToken, async (req, res) => {
  try {
    const items = await getPricedItems(req.body.items);
    const totals = calculateOrderTotals(items);
    const createdAt = new Date().toISOString();
    const orderId = `COD-${crypto.randomBytes(10).toString("hex").toUpperCase()}`;

    orders.push({
      orderId,
      userId: req.user.id,
      items,
      ...totals,
      currency: "INR",
      status: "confirmed",
      paymentStatus: "due_on_delivery",
      paymentMethod: "cod",
      createdAt,
      events: [{ label: "Order placed", status: "complete", timestamp: createdAt }],
    });
    saveOrders();

    res.status(201).json({ orderId });
  } catch (error) {
    console.error("Cash-on-delivery order creation failed:", error.message);
    res.status(error.status || 502).json({
      message: error.status ? error.message : "Unable to place the order",
    });
  }
});

app.get("/orders/:orderId", verifyToken, (req, res) => {
  const order = orders.find(
    (entry) =>
      entry.orderId === req.params.orderId &&
      String(entry.userId) === String(req.user.id)
  );

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.status(200).json({
    orderId: order.orderId,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    amountPaise: order.amountPaise,
    currency: order.currency,
    items: order.items,
    createdAt: order.createdAt,
    paidAt: order.paidAt || null,
    events: order.events,
  });
});

/* ================= SIGNUP ================= */

app.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Username, Email and Password are required",
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({
        message: "Invalid Email Format",
      });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    const existingUser = users.find((u) => u.email === email);

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: nextId++,
      username,
      email,
      password: hashedPassword,
    };

    users.push(newUser);
    saveUsers(users);

    res.status(201).json({
      message: "Signup Successful",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

/* ================= LOGIN ================= */

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and Password are required",
      });
    }

    const user = users.find((u) => u.email === email);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid Email or Password",
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.status(200).json({
      accessToken,
      refreshToken,

      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },

      message: "Login Successful",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

/* ================= REFRESH TOKEN ================= */

app.post("/refresh-token", async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh Token Missing",
      });
    }

    jwt.verify(refreshToken, process.env.REFRESH_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({
          message: "Invalid or Expired Refresh Token",
        });
      }

      const accessToken = jwt.sign(
        {
          id: decoded.id,
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "15m",
        }
      );

      res.status(200).json({
        accessToken,
      });
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

/* ================= PROFILE ================= */

app.get("/profile", verifyToken, async (req, res) => {
  try {
    const user = users.find((u) => u.id === req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User Not Found",
      });
    }

    res.status(200).json({
      id: user.id,
      username: user.username,
      email: user.email,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

/* ================= FORGOT PASSWORD ================= */

app.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const user = users.find((u) => u.email === email);

    if (!user) {
      return res.status(404).json({
        message: "Email Not Found",
      });
    }

    const token = jwt.sign({ email }, process.env.RESET_SECRET, {
      expiresIn: "15m",
    });

    /* NOTE: removed "/Authentication" prefix so it matches the
       React router path used by your ResetPassword component */
    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${token}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,

      to: email,

      subject: "Reset Password",

      html: `
        <h2>Password Reset</h2>

        <p>
          Click below link
          to reset password:
        </p>

        <a href="${resetLink}">
          Reset Password
        </a>
      `,
    });

    res.status(200).json({
      message: "Reset Password Link Sent Successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Email Send Failed",
    });
  }
});

/* ================= RESET PASSWORD ================= */

app.post("/reset-password/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        message: "Password Required",
      });
    }

    const decoded = jwt.verify(token, process.env.RESET_SECRET);

    const user = users.find((u) => u.email === decoded.email);

    if (!user) {
      return res.status(404).json({
        message: "User Not Found",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;
    saveUsers(users);

    res.status(200).json({
      message: "Password Reset Successful",
    });
  } catch (error) {
    console.log(error);

    res.status(401).json({
      message: "Invalid or Expired Token",
    });
  }
});

/* ================= SERVER ================= */

app.listen(process.env.PORT, () => {
  console.log(`✅ SERVER RUNNING ON PORT ${process.env.PORT}`);
});