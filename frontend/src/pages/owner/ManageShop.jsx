import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { Upload, Save, Store } from "lucide-react";
import toast from "react-hot-toast";
import "./Owner.css";

const CUISINE_OPTIONS = ["Indian", "Chinese", "Pizza", "Burgers", "South Indian", "North Indian", "Fast Food", "Desserts", "Beverages"];

const ManageShop = () => {
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", city: "", state: "", address: "", deliveryTime: 30, minOrderAmount: 0, cuisineTypes: [] });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get("/shop/my-shop");
        const s = res.data.data;
        setShop(s);
        setForm({
          name: s.name, description: s.description, city: s.city,
          state: s.state, address: s.address, deliveryTime: s.deliveryTime,
          minOrderAmount: s.minOrderAmount, cuisineTypes: s.cuisineTypes || [],
        });
        setPreview(s.image);
      } catch {
        // No shop yet
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const toggleCuisine = (c) => {
    setForm((f) => ({
      ...f,
      cuisineTypes: f.cuisineTypes.includes(c) ? f.cuisineTypes.filter((x) => x !== c) : [...f.cuisineTypes, c],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === "cuisineTypes") data.append(k, JSON.stringify(v));
        else data.append(k, v);
      });
      if (imageFile) data.append("image", imageFile);

      if (shop) {
        await api.put(`/shop/${shop._id}`, data, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Shop updated successfully!");
      } else {
        const res = await api.post("/shop/create-shop", data, { headers: { "Content-Type": "multipart/form-data" } });
        setShop(res.data.data);
        toast.success("Shop created successfully!");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="container page-padding">
      <h1 className="section-title"><Store size={24} style={{ verticalAlign: "middle", color: "var(--brand-from)" }} /> {shop ? "Update Shop" : "Create Your Shop"}</h1>

      <form onSubmit={handleSubmit} className="manage-form">
        {/* Image Upload */}
        <div className="image-upload-section">
          <div className="image-preview-wrap">
            {preview ? (
              <img src={preview} alt="Shop" className="image-preview" />
            ) : (
              <div className="image-placeholder"><Upload size={32} /><span>Upload Shop Image</span></div>
            )}
          </div>
          <label className="btn btn-secondary" htmlFor="shop-image-input">
            <Upload size={15} /> Choose Image
          </label>
          <input type="file" id="shop-image-input" accept="image/*" hidden onChange={handleFileChange} />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Shop Name *</label>
            <input className="form-input" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required placeholder="My Restaurant" id="shop-name" />
          </div>
          <div className="form-group">
            <label className="form-label">Delivery Time (minutes)</label>
            <input type="number" className="form-input" value={form.deliveryTime} onChange={(e) => setForm({...form, deliveryTime: e.target.value})} min={10} max={120} id="shop-delivery-time" />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-input" rows={3} value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Tell customers about your restaurant..." id="shop-description" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">City *</label>
            <input className="form-input" value={form.city} onChange={(e) => setForm({...form, city: e.target.value})} required placeholder="Mumbai" id="shop-city" />
          </div>
          <div className="form-group">
            <label className="form-label">State *</label>
            <input className="form-input" value={form.state} onChange={(e) => setForm({...form, state: e.target.value})} required placeholder="Maharashtra" id="shop-state" />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Full Address *</label>
          <textarea className="form-input" rows={2} value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} required placeholder="Shop no, street, area" id="shop-address" />
        </div>

        <div className="form-group">
          <label className="form-label">Minimum Order Amount (₹)</label>
          <input type="number" className="form-input" value={form.minOrderAmount} onChange={(e) => setForm({...form, minOrderAmount: e.target.value})} min={0} style={{ maxWidth: 200 }} id="shop-min-order" />
        </div>

        <div className="form-group">
          <label className="form-label">Cuisine Types</label>
          <div className="cuisine-toggle-grid">
            {CUISINE_OPTIONS.map((c) => (
              <button key={c} type="button"
                className={`cuisine-toggle ${form.cuisineTypes.includes(c) ? "cuisine-toggle--active" : ""}`}
                onClick={() => toggleCuisine(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={saving} id="save-shop-btn">
          <Save size={16} /> {saving ? "Saving..." : shop ? "Update Shop" : "Create Shop"}
        </button>
      </form>
    </div>
  );
};

export default ManageShop;
