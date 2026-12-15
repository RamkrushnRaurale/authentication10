import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../SignIn/Api";
import "./OrderTracking.css";

const formatPrice = (paise) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
    }).format(paise / 100);

const formatDate = (date) =>
    date
        ? new Date(date).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
          })
        : "";

export default function OrderTracking() {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        api.get(`/orders/${encodeURIComponent(orderId)}`)
            .then(({ data }) => {
                if (isMounted) setOrder(data);
            })
            .catch((requestError) => {
                if (isMounted) {
                    setError(
                        requestError.response?.data?.message ||
                        "Unable to load order tracking."
                    );
                }
            });

        return () => {
            isMounted = false;
        };
    }, [orderId]);

    if (error) {
        return (
            <main className="order-tracking-page">
                <section className="tracking-error" role="alert">
                    <h1>Order tracking unavailable</h1>
                    <p>{error}</p>
                    <button type="button" onClick={() => navigate("/Dashboard")}>
                        Return to store
                    </button>
                </section>
            </main>
        );
    }

    if (!order) {
        return (
            <main className="order-tracking-page" aria-live="polite">
                <p className="tracking-loading">Loading your order...</p>
            </main>
        );
    }

    const isCashOnDelivery = order.paymentMethod === "cod";
    const isPaid = order.paymentStatus === "paid";
    const steps = [
        {
            label: "Order confirmed",
            complete: order.status === "confirmed",
            date: order.createdAt,
        },
        {
            label: isCashOnDelivery ? "Payment due on delivery" : "Payment confirmed",
            complete: isPaid,
            date: order.paidAt,
        },
        { label: "Preparing your order", complete: false },
        { label: "Shipped", complete: false },
        { label: "Delivered", complete: false },
    ];

    return (
        <main className="order-tracking-page">
            <header className="tracking-header">
                <div>
                    <p className="tracking-eyebrow">Order tracking</p>
                    <h1>{isPaid ? "Payment successfully done!" : "Thanks for your order"}</h1>
                    <p>Order ID: <strong>{order.orderId}</strong></p>
                </div>
                <span className={`tracking-status ${order.status}`}>
                    {order.status === "confirmed" ? "Order confirmed" : "Awaiting payment"}
                </span>
            </header>

            {isPaid && (
                <p className="tracking-payment-success" role="status">
                    <i className="fas fa-check-circle" aria-hidden="true" />
                    Payment successfully completed. Your order is confirmed.
                </p>
            )}

            <div className="tracking-layout">
                <section className="tracking-card">
                    <h2>Delivery progress</h2>
                    <ol className="tracking-timeline">
                        {steps.map((step) => (
                            <li
                                className={step.complete ? "complete" : "pending"}
                                key={step.label}
                            >
                                <span className="tracking-step-marker" aria-hidden="true">
                                    {step.complete ? <i className="fas fa-check" /> : null}
                                </span>
                                <div>
                                    <strong>{step.label}</strong>
                                    {step.date && <small>{formatDate(step.date)}</small>}
                                </div>
                            </li>
                        ))}
                    </ol>
                    <p className="tracking-note">
                        {isCashOnDelivery
                            ? "Payment is due when your order is delivered."
                            : "Your payment has been confirmed."}{" "}
                        Courier updates will appear here after the order is dispatched.
                    </p>
                </section>

                <aside className="tracking-card tracking-order-summary">
                    <h2>Order summary</h2>
                    <ul>
                        {order.items.map((item) => (
                            <li key={item.productId}>
                                <span>{item.title} × {item.quantity}</span>
                                <strong>{formatPrice(item.unitPricePaise * item.quantity)}</strong>
                            </li>
                        ))}
                    </ul>
                    <div className="tracking-total">
                        <span>Total</span>
                        <strong>{formatPrice(order.amountPaise)}</strong>
                    </div>
                    <p className="tracking-payment-method">
                        Payment: {isCashOnDelivery ? "Cash on delivery" : "Razorpay"}
                    </p>
                </aside>
            </div>

            <button
                className="tracking-continue-button"
                type="button"
                onClick={() => navigate("/Dashboard")}
            >
                Continue shopping
            </button>
        </main>
    );
}
