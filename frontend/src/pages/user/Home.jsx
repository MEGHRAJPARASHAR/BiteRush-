import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCart } from "../../features/cart/cartSlice";
import api from "../../api/axios";
import ShopCard from "../../components/cards/ShopCard";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDebounce } from "../../hooks/useDebounce";
import "./Home.css";

const CUISINES = ["All", "Indian", "Chinese", "Pizza", "Burgers", "Biryani", "South Indian", "Desserts", "Fast Food"];

const Home = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [cuisine, setCuisine] = useState("All");
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    if (user?.role === "user") dispatch(fetchCart());
  }, [user]);

  useEffect(() => {
    const fetchShops = async () => {
      setLoading(true);
      try {
        const params = {};
        if (debouncedSearch) params.search = debouncedSearch;
        if (city) params.city = city;
        if (cuisine && cuisine !== "All") params.cuisine = cuisine;
        const res = await api.get("/shop", { params });
        setShops(res.data.data);
      } catch {
        setShops([]);
      } finally {
        setLoading(false);
      }
    };
    fetchShops();
  }, [debouncedSearch, city, cuisine]);

  const handleClear = () => { setSearch(""); setCity(""); setCuisine("All"); };
  const hasFilters = search || city || cuisine !== "All";

  return (
    <div>
      {/* Hero */}
      <section className="hero-section">
        <div className="container">
          <motion.div
            className="hero-content"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="hero-title">
              What are you <span className="brand-text">craving</span> today?
            </h1>
            <p className="hero-sub">Discover top restaurants and get hot food delivered to your door</p>

            <div className="hero-search-wrap">
              <div className="hero-search-box">
                <Search size={20} className="search-icon" />
                <input
                  type="text"
                  className="hero-search-input"
                  placeholder="Search for restaurants or cuisines..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  id="home-search-input"
                />
                {search && (
                  <button className="search-clear-btn" onClick={() => setSearch("")}>
                    <X size={16} />
                  </button>
                )}
              </div>
              <input
                type="text"
                className="city-input"
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                id="city-filter-input"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Cuisine Filter Chips */}
      <section className="cuisine-section">
        <div className="container">
          <div className="cuisine-chips-wrap">
            {CUISINES.map((c) => (
              <button
                key={c}
                className={`cuisine-chip ${cuisine === c ? "cuisine-chip--active" : ""}`}
                onClick={() => setCuisine(c === cuisine ? "All" : c)}
                id={`cuisine-chip-${c.toLowerCase()}`}
              >
                {c}
              </button>
            ))}
            {hasFilters && (
              <button className="cuisine-chip cuisine-chip--clear" onClick={handleClear}>
                <X size={12} /> Clear All
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Shops Grid */}
      <section className="shops-section">
        <div className="container">
          <div className="shops-header">
            <h2 className="section-title">
              {loading ? "Loading..." : `${shops.length} restaurant${shops.length !== 1 ? "s" : ""} found`}
            </h2>
          </div>

          {loading ? (
            <div className="shops-grid">
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className="shop-card-skeleton">
                  <div className="skeleton" style={{ height: 180 }} />
                  <div style={{ padding: 16 }}>
                    <div className="skeleton" style={{ height: 20, marginBottom: 8, width: "70%" }} />
                    <div className="skeleton" style={{ height: 14, marginBottom: 12, width: "50%" }} />
                    <div className="skeleton" style={{ height: 14, width: "80%" }} />
                  </div>
                </div>
              ))}
            </div>
          ) : shops.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🍽️</div>
              <h3>No restaurants found</h3>
              <p>Try changing your search or filters</p>
            </div>
          ) : (
            <motion.div
              className="shops-grid"
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
            >
              {shops.map((shop) => (
                <motion.div
                  key={shop._id}
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                >
                  <ShopCard shop={shop} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
