import React, { useMemo, useState, useEffect, useRef } from "react";
import { useNavigate, Outlet, useLocation } from "react-router-dom";

import "./SideBar.css";

import Footer from "./Footer";
import Slider from "./Slider";
import Products from "../Products/Products";

import { useSelector, useDispatch } from "react-redux";
import { increamentCart, decreamentCart, clearCart } from "../cart/cartSlice";
import { useAuth } from "../SignIn/AuthContext";
import api from "../SignIn/Api";

import SideBarMenu from "./SideBarMenu";
import DashboardSearchContext from "./DashboardSearchContext";

const loadRazorpayCheckout = () =>
    new Promise((resolve, reject) => {
        if (window.Razorpay) {
            resolve();
            return;
        }

        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => {
            if (window.Razorpay) {
                resolve();
            } else {
                reject(new Error("Razorpay checkout could not be loaded"));
            }
        };
        script.onerror = () => reject(new Error("Unable to load Razorpay checkout"));
        document.body.appendChild(script);
    });

function SideBar() {
    const carts = useSelector((store) => store.cart.item);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { logout, user } = useAuth();

    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [showCart, setShowCart] = useState(false);
    const [checkoutStep, setCheckoutStep] = useState("cart");
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");
    const [paymentProcessing, setPaymentProcessing] = useState(false);
    const [paymentError, setPaymentError] = useState("");
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [searchQuery, setSearchQuery] = useState(
        () => new URLSearchParams(window.location.search).get("search") || ""
    );
    const [showSearchResults, setShowSearchResults] = useState(false);
    const profileMenuRef = useRef(null);
    const searchRef = useRef(null);

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const profileName = user?.username || user?.name || user?.email || "Guest";
    const profileInitials = user
        ? profileName
            .split(/\s+/)
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()
        : "";

    useEffect(() => {
        const onResize = () => {
            if (window.innerWidth > 768) setMobileOpen(false);
        };
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    useEffect(() => {
        setShowProfileMenu(false);
        setShowCart(false);
        setCheckoutStep("cart");
        setPaymentProcessing(false);
        setPaymentError("");
    }, [location.pathname]);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [mobileOpen]);

    useEffect(() => {
        const handlePointerDown = (event) => {
            if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
                setShowProfileMenu(false);
            }
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSearchResults(false);
            }
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setShowProfileMenu(false);
                setShowSearchResults(false);
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const handleToggleSidebar = () => {
        if (window.innerWidth <= 768) {
            setMobileOpen((prev) => !prev);
        } else {
            setCollapsed((prev) => !prev);
        }
    };

    const closeMobileDrawer = () => setMobileOpen(false);

    const handleLogout = () => {
        setShowProfileMenu(false);
        logout();
        navigate("/SignIn");
    };

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        if (!normalizedQuery) return;

        setShowSearchResults(false);
        setShowCart(false);
        navigate(`/Dashboard/Products?search=${encodeURIComponent(searchQuery.trim())}`);
    };

    const handleProfileNavigation = (path) => {
        setShowProfileMenu(false);
        setShowCart(false);
        navigate(path);
    };

    const handlePlaceOrder = async () => {
        if (!selectedPaymentMethod) {
            setPaymentError("Choose a payment method to continue.");
            return;
        }

        setPaymentError("");
        setPaymentProcessing(true);
        const items = carts.map(({ productId, quantity }) => ({ productId, quantity }));

        try {
            if (selectedPaymentMethod === "cod") {
                const { data } = await api.post("/orders/cod", { items });
                dispatch(clearCart());
                setShowCart(false);
                setCheckoutStep("cart");
                setPaymentProcessing(false);
                navigate(`/Dashboard/orders/${encodeURIComponent(data.orderId)}`);
                return;
            }

            await loadRazorpayCheckout();
            const { data: razorpayOrder } = await api.post("/payments/create-order", { items });
            const checkout = new window.Razorpay({
                key: razorpayOrder.keyId,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                name: "MyApp",
                description: "Secure order payment",
                order_id: razorpayOrder.orderId,
                prefill: {
                    name: user?.username || user?.name || "",
                    email: user?.email || "",
                },
                theme: { color: "#2874f0" },
                handler: async (paymentResponse) => {
                    try {
                        const { data: verifiedOrder } = await api.post(
                            "/payments/verify",
                            paymentResponse
                        );
                        dispatch(clearCart());
                        setShowCart(false);
                        setCheckoutStep("cart");
                        setPaymentProcessing(false);
                        navigate(`/Dashboard/orders/${encodeURIComponent(verifiedOrder.orderId)}`);
                    } catch (error) {
                        setPaymentError(
                            error.response?.data?.message || "Payment was received but could not be verified. Contact support before retrying."
                        );
                        setPaymentProcessing(false);
                    }
                },
                modal: {
                    ondismiss: () => setPaymentProcessing(false),
                },
            });

            checkout.on("payment.failed", (response) => {
                setPaymentError(
                    response.error?.description || "Payment failed. Please try again."
                );
                setPaymentProcessing(false);
            });
            checkout.open();
        } catch (error) {
            setPaymentError(
                error.response?.data?.message || error.message || "Unable to start checkout."
            );
            setPaymentProcessing(false);
        }
    };

    const count = useMemo(
        () => carts.reduce((acc, curr) => acc + curr.quantity, 0),
        [carts]
    );

    const totalPrice = useMemo(
        () => carts.reduce((acc, item) => acc + item.price * item.quantity, 0),
        [carts]
    );

    const discount = useMemo(() => Math.floor(totalPrice * 0.2), [totalPrice]);
    const platformFee = 11;
    const finalAmount = totalPrice - discount + platformFee;

    // Check if we are on the main dashboard pages to show the Slider & Products
    const isDashboardHome = location.pathname === "/" || location.pathname === "/Dashboard";

    return (
        <div className="wrapper fixed-top">
            <div
                className={`sidebar-backdrop ${mobileOpen ? "show" : ""}`}
                onClick={closeMobileDrawer}
                aria-hidden="true"
            />

            <aside
                id="sidebar"
                className={[
                    collapsed ? "collapsed" : "",
                    mobileOpen ? "mobile-open" : "",
                ]
                    .filter(Boolean)
                    .join(" ")}
            >
                <SideBarMenu closeMobileDrawer={closeMobileDrawer} />
            </aside>

            <DashboardSearchContext.Provider value={searchQuery}>
            <div className="main">
                <nav className="navbar navbar-light px-3 border-bottom d-flex justify-content-between align-items-center">
                    <button
                        style={{ outline: "none" }}
                        className="btn menu-btn"
                        onClick={handleToggleSidebar}
                        aria-label="Toggle sidebar"
                    >
                        ☰
                    </button>

                    <div className="d-flex align-items-center ms-auto nav-actions">
                        <div className="nav-search me-3" ref={searchRef}>
                            <form
                                className="search-wrap"
                                role="search"
                                onSubmit={handleSearchSubmit}
                            >
                                <div className="search-input">
                                    <input
                                        type="text"
                                        inputMode="search"
                                        placeholder="Search Now"
                                        aria-label="Search products"
                                        aria-controls="dashboard-search-results"
                                        aria-expanded={showSearchResults && Boolean(normalizedQuery)}
                                        value={searchQuery}
                                        onFocus={() => setShowSearchResults(true)}
                                        onChange={(event) => {
                                            setSearchQuery(event.target.value);
                                            setShowSearchResults(true);
                                        }}
                                    />
                                    {searchQuery && (
                                        <button
                                            className="search-clear"
                                            type="button"
                                            aria-label="Clear search"
                                            onClick={() => {
                                                setSearchQuery("");
                                                setShowSearchResults(false);
                                                navigate(
                                                    { pathname: location.pathname, search: "" },
                                                    { replace: true }
                                                );
                                            }}
                                        >
                                            <i className="fas fa-times" />
                                        </button>
                                    )}
                                    <button className="search-submit" type="submit" aria-label="Submit search">
                                        <i className="fas fa-search" />
                                    </button>
                                </div>
                                {showSearchResults && normalizedQuery && (
                                    <div className="search-results" id="dashboard-search-results">
                                        <p className="search-results-label">Product search</p>
                                        <p className="search-no-results">
                                            Search product names, descriptions, brands, categories, prices, discounts, or tags.
                                        </p>
                                        <button
                                            className="search-result search-product-result"
                                            type="button"
                                            onClick={handleSearchSubmit}
                                        >
                                            <i className="fas fa-box-open" />
                                            <span>View products matching “{searchQuery.trim()}”</span>
                                            <i className="fas fa-arrow-right search-result-arrow" />
                                        </button>
                                        <p className="search-keyboard-hint">Products update as you type. Press Enter to view results.</p>
                                    </div>
                                )}
                            </form>
                        </div>

                        <div className="cart-wrap">
                            <button
                                className="cart-button"
                                onClick={() => {
                                    if (!showCart) setCheckoutStep("cart");
                                    setShowCart((prev) => !prev);
                                }}
                                aria-label="Cart"
                            >
                                <i className="fas fa-shopping-cart"></i>
                            </button>
                            {count > 0 && <span className="msg">{count}</span>}
                        </div>

                        <div className="profile-menu-container" ref={profileMenuRef}>
                            <button
                                type="button"
                                className="profile-trigger"
                                onClick={() => setShowProfileMenu((previous) => !previous)}
                                aria-label={showProfileMenu ? "Close account menu" : "Open account menu"}
                                aria-expanded={showProfileMenu}
                                aria-controls="profile-dropdown"
                            >
                                <span className="avatar-circle" aria-hidden="true">
                                    {profileInitials || <i className="fas fa-user" />}
                                </span>
                                <span className={`arrow ${showProfileMenu ? "open" : ""}`} aria-hidden="true">
                                    <i className="fas fa-chevron-down" />
                                </span>
                            </button>

                            {showProfileMenu && (
                                <div className="dropdown-menu-custom" id="profile-dropdown">
                                    <div className="profile-menu-header">
                                        <span className="profile-menu-avatar">
                                            {profileInitials || <i className="fas fa-user" />}
                                        </span>
                                        <div>
                                            <strong>{profileName}</strong>
                                            {user?.email && <small>{user.email}</small>}
                                        </div>
                                    </div>

                                    {user ? (
                                        <>
                                            <div className="menu-list">
                                                <button className="menu-item" type="button" onClick={() => handleProfileNavigation("/Dashboard/about")}>
                                                    <i className="far fa-user" />
                                                    <span>My Profile</span>
                                                </button>
                                                <button className="menu-item" type="button" onClick={() => handleProfileNavigation("/Dashboard")}>
                                                    <i className="fas fa-gauge-high" />
                                                    <span>Dashboard</span>
                                                </button>
                                                <button className="menu-item" type="button" onClick={() => handleProfileNavigation("/Dashboard/settings")}>
                                                    <i className="fas fa-gear" />
                                                    <span>Settings</span>
                                                </button>
                                            </div>
                                            <hr className="divider" />
                                            <button className="logout-action" onClick={handleLogout}>
                                                <i className="fas fa-sign-out-alt" />
                                                <span>Logout</span>
                                            </button>
                                        </>
                                    ) : (
                                        <div className="menu-list">
                                            <button className="menu-item" type="button" onClick={() => handleProfileNavigation("/SignIn")}>
                                                <i className="fas fa-right-to-bracket" />
                                                <span>Sign In</span>
                                            </button>
                                            <button className="menu-item" type="button" onClick={() => handleProfileNavigation("/SignUp")}>
                                                <i className="fas fa-user-plus" />
                                                <span>Create Account</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </nav>

                {/* ================= CONTENT AREA ================= */}
                <div className="content-area" style={{ padding: 0 }}>
                    {showCart ? (
                        <div className="cart-page">
                            {checkoutStep === "payment" ? (
                                <>
                                    <div className="cart-page-header">
                                        <h2>Choose payment method</h2>
                                        <button
                                            className="cart-back-btn"
                                            onClick={() => setCheckoutStep("cart")}
                                        >
                                            <i className="fas fa-arrow-left"></i> Back to cart
                                        </button>
                                    </div>

                                    <div className="payment-page-layout">
                                        <section className="payment-methods-card">
                                            <h3>Payment options</h3>
                                            <p className="payment-methods-hint">
                                                Select how you would like to pay.
                                            </p>
                                            <div className="payment-method-list" role="radiogroup" aria-label="Payment method">
                                                <label className={`payment-method-option ${selectedPaymentMethod === "razorpay" ? "selected" : ""}`}>
                                                    <input
                                                        type="radio"
                                                        name="payment-method"
                                                        value="razorpay"
                                                        checked={selectedPaymentMethod === "razorpay"}
                                                        onChange={() => {
                                                            setSelectedPaymentMethod("razorpay");
                                                            setPaymentError("");
                                                        }}
                                                    />
                                                    <i className="fas fa-shield-alt payment-method-icon"></i>
                                                    <span>
                                                        <strong>Online payment with Razorpay</strong>
                                                        <small>Choose UPI, card, or other supported methods securely at checkout</small>
                                                    </span>
                                                </label>
                                                <label className={`payment-method-option ${selectedPaymentMethod === "cod" ? "selected" : ""}`}>
                                                    <input
                                                        type="radio"
                                                        name="payment-method"
                                                        value="cod"
                                                        checked={selectedPaymentMethod === "cod"}
                                                        onChange={() => {
                                                            setSelectedPaymentMethod("cod");
                                                            setPaymentError("");
                                                        }}
                                                    />
                                                    <i className="fas fa-money-bill-wave payment-method-icon"></i>
                                                    <span>
                                                        <strong>Cash on delivery</strong>
                                                        <small>Pay when your order arrives</small>
                                                    </span>
                                                </label>
                                            </div>
                                            {paymentError && (
                                                <p className="checkout-error" role="alert">{paymentError}</p>
                                            )}
                                        </section>

                                        <aside className="price-details-card payment-total-card">
                                            <h3 className="price-details-title">ORDER SUMMARY</h3>
                                            <div className="price-row">
                                                <span>Items ({count})</span>
                                                <span>₹{totalPrice.toLocaleString("en-IN")}</span>
                                            </div>
                                            <div className="price-row green">
                                                <span>Discount</span>
                                                <span>− ₹{discount.toLocaleString("en-IN")}</span>
                                            </div>
                                            <div className="price-row">
                                                <span>Platform Fee</span>
                                                <span>₹{platformFee}</span>
                                            </div>
                                            <div className="price-row total">
                                                <span>Total to pay</span>
                                                <span>₹{finalAmount.toLocaleString("en-IN")}</span>
                                            </div>
                                            <div className="trust-badge">
                                                <i className="fas fa-shield-alt"></i> Safe and Secure Payments
                                            </div>
                                            <button
                                                className="place-order-btn payment-action-btn"
                                                type="button"
                                                onClick={handlePlaceOrder}
                                                disabled={!selectedPaymentMethod || paymentProcessing}
                                            >
                                                {paymentProcessing
                                                    ? "Processing..."
                                                    : selectedPaymentMethod === "cod"
                                                        ? "Place cash-on-delivery order"
                                                        : "Continue to secure payment"}
                                            </button>
                                        </aside>
                                    </div>
                                </>
                            ) : (
                                <>
                            <div className="cart-page-header">
                                <h2>
                                    My Cart ({count} {count === 1 ? "item" : "items"})
                                </h2>
                                <button
                                    className="cart-back-btn"
                                    onClick={() => setShowCart(false)}
                                >
                                    <i className="fas fa-arrow-left"></i> Continue Shopping
                                </button>
                            </div>

                            {carts.length === 0 ? (
                                <div className="cart-empty-state">
                                    <i className="fas fa-shopping-cart"></i>
                                    <h3>Your cart is empty</h3>
                                    <p>Add items to it now.</p>
                                    <button
                                        className="shop-now-btn"
                                        onClick={() => {
                                            setCheckoutStep("cart");
                                            setShowCart(false);
                                        }}
                                    >
                                        Shop Now
                                    </button>
                                </div>
                            ) : (
                                <div className="cart-page-layout">
                                    <div className="cart-items-column">
                                        {carts.map((item) => (
                                            <div
                                                className="cart-item-card"
                                                key={item.productId}
                                            >
                                                <img
                                                    src={item.thumbnail}
                                                    alt={item.title}
                                                    className="cart-item-img"
                                                />
                                                <div className="cart-item-details">
                                                    <h4 className="cart-item-title">
                                                        {item.title}
                                                    </h4>
                                                    <p className="cart-item-seller">
                                                        Seller: CodeRama Retail
                                                    </p>
                                                    <div className="cart-item-price-row">
                                                        <span className="cart-item-price">
                                                            ₹{item.price.toLocaleString("en-IN")}
                                                        </span>
                                                        <span className="cart-item-mrp">
                                                            ₹{Math.floor(item.price * 1.25).toLocaleString("en-IN")}
                                                        </span>
                                                        <span className="cart-item-discount">
                                                            20% off
                                                        </span>
                                                    </div>
                                                    <p className="cart-item-delivery">
                                                        <i className="fas fa-truck"></i>{" "}
                                                        Delivery by{" "}
                                                        {new Date(Date.now() + 3 * 86400000).toLocaleDateString("en-IN", {
                                                            weekday: "short",
                                                            day: "numeric",
                                                            month: "short",
                                                        })}
                                                    </p>
                                                    <div className="cart-item-actions">
                                                        <div className="qty-box">
                                                            <button
                                                                onClick={() =>
                                                                    dispatch(
                                                                        decreamentCart({
                                                                            productId: item.productId,
                                                                            quantity: 1,
                                                                        })
                                                                    )
                                                                }
                                                            >
                                                                −
                                                            </button>
                                                            <span>{item.quantity}</span>
                                                            <button
                                                                onClick={() =>
                                                                    dispatch(
                                                                        increamentCart({
                                                                            productId: item.productId,
                                                                            quantity: 1,
                                                                            title: item.title,
                                                                            price: item.price,
                                                                            thumbnail: item.thumbnail,
                                                                        })
                                                                    )
                                                                }
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                        <button
                                                            className="remove-btn"
                                                            onClick={() =>
                                                                dispatch(
                                                                    decreamentCart({
                                                                        productId: item.productId,
                                                                        quantity: item.quantity,
                                                                    })
                                                                )
                                                            }
                                                        >
                                                            <i className="far fa-trash-alt"></i> Remove
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="cart-item-subtotal">
                                                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                                                </div>
                                            </div>
                                        ))}

                                        <div className="cart-checkout-sticky">
                                            <div className="sticky-total">
                                                <span>Total</span>
                                                <strong>₹{finalAmount.toLocaleString("en-IN")}</strong>
                                            </div>
                                            <button
                                                className="place-order-btn"
                                                onClick={() => setCheckoutStep("payment")}
                                            >
                                                Place Order
                                            </button>
                                        </div>
                                    </div>

                                    <aside className="price-details-card">
                                        <h3 className="price-details-title">
                                            PRICE DETAILS
                                        </h3>
                                        <div className="price-row">
                                            <span>Price ({count} items)</span>
                                            <span>₹{totalPrice.toLocaleString("en-IN")}</span>
                                        </div>
                                        <div className="price-row green">
                                            <span>Discount</span>
                                            <span>− ₹{discount.toLocaleString("en-IN")}</span>
                                        </div>
                                        <div className="price-row">
                                            <span>Platform Fee</span>
                                            <span>₹{platformFee}</span>
                                        </div>
                                        <div className="price-row">
                                            <span>Delivery Charges</span>
                                            <span className="free">FREE</span>
                                        </div>
                                        <hr />
                                        <div className="price-row total">
                                            <span>Total Amount</span>
                                            <span>₹{finalAmount.toLocaleString("en-IN")}</span>
                                        </div>
                                        <div className="save-box">
                                            🎉 You will save ₹{(discount - platformFee).toLocaleString("en-IN")} on this order
                                        </div>
                                        <button
                                            className="place-order-btn desktop-only"
                                            onClick={() => setCheckoutStep("payment")}
                                        >
                                            Place Order
                                        </button>
                                        <div className="trust-badge">
                                            <i className="fas fa-shield-alt"></i> Safe and Secure Payments
                                        </div>
                                    </aside>
                                </div>
                            )}
                                </>
                            )}
                        </div>
                    ) : isDashboardHome ? (
                        /* Default Dashboard Content */
                        <div className="scroll-area">
                            <Slider />
                            <Products />
                            <Footer />
                        </div>
                    ) : (
                        /* 👇 THIS IS WHERE HOME.JSX AND OTHER PAGES LOAD 👇 */
                        <div className="scroll-area" style={{ padding: 0 }}>
                            <Outlet />
                        </div>
                    )}
                </div>
            </div>
            </DashboardSearchContext.Provider>
        </div>
    );
}

export default SideBar;