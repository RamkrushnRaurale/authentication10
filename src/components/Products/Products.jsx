import React, { useEffect, useState, useMemo, useContext, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import "./Products.css";
import { useSelector, useDispatch } from "react-redux";
import { increamentCart, decreamentCart } from "../cart/cartSlice";
import DashboardSearchContext from "../Dashboard/DashboardSearchContext";

// Group Products by Category (outside the component so useEffect has no missing dependency)
const groupByCategory = (arr) => {
    const grouped = {};
    arr.forEach((product) => {
        if (!grouped[product.category]) {
            grouped[product.category] = [];
        }
        grouped[product.category].push(product);
    });
    return grouped;
};

const Products = () => {
    const carts = useSelector((store) => store.cart.item);
    const dispatch = useDispatch();
    const searchTerm = useContext(DashboardSearchContext);
    const [searchParams] = useSearchParams();
    const [productsByCategory, setProductsByCategory] = useState({});
    const categoryRefs = useRef({});
    const normalizedSearch = (searchTerm || searchParams.get("search") || "")
        .trim()
        .toLowerCase();

    // Fast lookup for cart quantities
    const cartLookup = useMemo(() => {
        const map = {};
        carts.forEach((item) => {
            map[item.productId] = item.quantity;
        });
        return map;
    }, [carts]);

    const filteredProductsByCategory = useMemo(() => {
        if (!normalizedSearch) return productsByCategory;

        return Object.entries(productsByCategory).reduce((filtered, [category, products]) => {
            const matches = products.filter((product) => {
                const searchableText = [
                    product.title,
                    product.description,
                    product.category,
                    product.brand,
                    product.price,
                    Math.floor(product.price * 1.5),
                    `${Math.round(((Math.floor(product.price * 1.5) - product.price) / Math.floor(product.price * 1.5)) * 100)}% off`,
                    "product category brand price mrp discount limited time deal add to cart seller",
                    ...(product.tags || []),
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();

                return searchableText.includes(normalizedSearch);
            });

            if (matches.length > 0) filtered[category] = matches;
            return filtered;
        }, {});
    }, [normalizedSearch, productsByCategory]);

    const resultCount = useMemo(
        () => Object.values(filteredProductsByCategory).reduce((total, products) => total + products.length, 0),
        [filteredProductsByCategory]
    );

    const scrollCategory = (categoryName, direction) => {
        const categoryElement = categoryRefs.current[categoryName];
        if (categoryElement) {
            const firstCard = categoryElement.firstElementChild;
            const cardWidth = firstCard ? firstCard.getBoundingClientRect().width : categoryElement.clientWidth;
            const cardGap = Number.parseFloat(window.getComputedStyle(categoryElement).columnGap) || 0;
            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

            categoryElement.scrollBy({
                left: direction * (cardWidth + cardGap),
                behavior: reduceMotion ? "auto" : "smooth",
            });
        }
    };

    // Fetch API (defined inside useEffect so the dependency array is complete)
    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch("https://dummyjson.com/products");
                const data = await response.json();
                setProductsByCategory(groupByCategory(data.products));
            } catch (error) {
                console.log(error);
            }
        };

        fetchData();
    }, []);

    return (
        <div className="products-container">
            {normalizedSearch && (
                <p className="product-search-summary" role="status">
                    {resultCount === 0
                        ? `No products found for “${searchTerm || searchParams.get("search")}”.`
                        : `${resultCount} product${resultCount === 1 ? "" : "s"} found for “${searchTerm || searchParams.get("search")}”.`}
                </p>
            )}
            {normalizedSearch && resultCount === 0 && Object.keys(productsByCategory).length > 0 && (
                <div className="product-search-empty">
                    <i className="fas fa-magnifying-glass" />
                    <h2>No matching products</h2>
                    <p>Try a different product name, brand, or category.</p>
                </div>
            )}
            {Object.entries(filteredProductsByCategory).map(([categoryName, products]) => (
                <div className="category-block" key={categoryName}>
                    <div className="category-heading">
                        <h2 className="category-title">{categoryName.replace("-", " ")}</h2>
                        {products.length > 1 && (
                            <div className="product-carousel-controls" aria-label={`${categoryName} carousel controls`}>
                                <button
                                    type="button"
                                    aria-label={`Scroll ${categoryName} products left`}
                                    onClick={() => scrollCategory(categoryName, -1)}
                                >
                                    <i className="fas fa-chevron-left" />
                                </button>
                                <button
                                    type="button"
                                    aria-label={`Scroll ${categoryName} products right`}
                                    onClick={() => scrollCategory(categoryName, 1)}
                                >
                                    <i className="fas fa-chevron-right" />
                                </button>
                            </div>
                        )}
                    </div>

                    <div
                        className="category-group"
                        ref={(element) => {
                            categoryRefs.current[categoryName] = element;
                        }}
                        tabIndex={0}
                        aria-label={`${categoryName.replace("-", " ")} products carousel`}
                    >
                        {products.map((product) => {
                            const count = cartLookup[product.id] || 0;
                            // Calculate a fake MRP and discount for the UI
                            const mrp = Math.floor(product.price * 1.5);
                            const discountPercent = Math.round(((mrp - product.price) / mrp) * 100);

                            return (
                                <div className="product-card" key={product.id}>
                                    {/* Image Area */}
                                    <div className="image-wrap">
                                        <img
                                            className="card-image"
                                            src={product.thumbnail}
                                            alt={product.title}
                                        />
                                    </div>

                                    {/* Details Area */}
                                    <div className="card-details">
                                        <div className="title">
                                            <h4>{product.title}</h4>
                                        </div>

                                        <div className="price-row">
                                            <span className="price">
                                                ₹{product.price.toLocaleString("en-IN")}
                                            </span>
                                            <span className="mrp">
                                                M.R.P: ₹{mrp.toLocaleString("en-IN")}
                                            </span>
                                        </div>

                                        {/* Deal Badges (Like Flipkart Screenshot) */}
                                        <div className="deal-row">
                                            <span className="discount-badge">
                                                {discountPercent}% off
                                            </span>
                                            <span className="deal-text">Limited time deal</span>
                                        </div>
                                    </div>

                                    {/* ACTION ROW: Swaps between Add Button and Quantity Box */}
                                    <div className="card-action-row">
                                        {count > 0 ? (
                                            <div className="qty-box">
                                                <button
                                                    className="qty-box-btn"
                                                    onClick={() =>
                                                        dispatch(
                                                            decreamentCart({
                                                                productId: product.id,
                                                                quantity: 1,
                                                            })
                                                        )
                                                    }
                                                >
                                                    −
                                                </button>

                                                <span>{count}</span>

                                                <button
                                                    className="qty-box-btn"
                                                    onClick={() =>
                                                        dispatch(
                                                            increamentCart({
                                                                productId: product.id,
                                                                quantity: 1,
                                                                title: product.title,
                                                                price: product.price,
                                                                thumbnail: product.thumbnail,
                                                            })
                                                        )
                                                    }
                                                >
                                                    +
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                className="add-btn"
                                                onClick={() =>
                                                    dispatch(
                                                        increamentCart({
                                                            productId: product.id,
                                                            quantity: 1,
                                                            title: product.title,
                                                            price: product.price,
                                                            thumbnail: product.thumbnail,
                                                        })
                                                    )
                                                }
                                            >
                                                Add To Cart
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Products;
