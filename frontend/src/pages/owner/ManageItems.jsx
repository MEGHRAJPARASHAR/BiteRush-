import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { Plus, Pencil, Trash2, Upload } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import "./Owner.css";

const CATEGORIES = ["Snacks","Main Course","Desserts","Pizza","Burgers","Sandwiches","Beverages","South Indian","North Indian","Chinese","Fast Food","Others"];

const ManageItems = () => {
  const [shop, setShop] = useState(null);
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", category: "Main Course", price: "", foodType: "veg", isAvailable: true });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get("/shop/my-shop");
        setShop(res.data.data);
        setItems(res.data.data.items || []);
      } catch {} finally { setLoading(false); }
    };
    fetch();
  }, []);

  const resetForm = () => { setForm({ name: "", description: "", category: "Main Course", price: "", foodType: "veg", isAvailable: true }); setImageFile(null); setPreview(""); setEditing(null); };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ name: item.name, description: item.description, category: item.category, price: item.price, foodType: item.foodType, isAvailable: item.isAvailable });
    setPreview(item.image);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      if (imageFile) data.append("image", imageFile);

      if (editing) {
        const res = await api.put(`/item/${editing._id}`, data, { headers: { "Content-Type": "multipart/form-data" } });
        setItems((prev) => prev.map((i) => i._id === editing._id ? res.data.data : i));
        toast.success("Item updated!");
      } else {
        const res = await api.post(`/item/${shop._id}/create-item`, data, { headers: { "Content-Type": "multipart/form-data" } });
        setItems((prev) => [...prev, res.data.data]);
        toast.success("Item added!");
      }
      setShowForm(false);
      resetForm();
    } catch (err) {
      toast.error(err.message);
    } finally { setSaving(false); }
  };

  const handleDelete = async (itemId) => {
    if (!confirm("Delete this item?")) return;
    try {
      await api.delete(`/item/${itemId}`);
      setItems((prev) => prev.filter((i) => i._id !== itemId));
      toast.success("Item deleted");
    } catch (err) { toast.error(err.message); }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!shop) return <div className="container page-padding"><p>Create your shop first.</p></div>;

  return (
    <div className="container page-padding">
      <div className="owner-header">
        <h1 className="section-title" style={{ margin: 0 }}>Menu Items ({items.length})</h1>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }} id="add-item-btn">
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div className="item-form-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="item-form-modal" initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}>
              <h3 style={{ marginBottom: 20 }}>{editing ? "Edit Item" : "Add New Item"}</h3>
              <form onSubmit={handleSubmit}>
                {/* Image */}
                <div className="image-upload-section" style={{ flexDirection: "row", gap: 12, marginBottom: 16 }}>
                  <div className="image-preview-wrap" style={{ width: 80, height: 80 }}>
                    {preview ? <img src={preview} alt="" className="image-preview" /> : <div className="image-placeholder" style={{ fontSize: 10 }}><Upload size={20} /></div>}
                  </div>
                  <label className="btn btn-secondary btn-sm" htmlFor="item-img"><Upload size={13} /> Photo</label>
                  <input type="file" id="item-img" accept="image/*" hidden onChange={(e) => { const f = e.target.files[0]; if (f) { setImageFile(f); setPreview(URL.createObjectURL(f)); }}} />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Name *</label>
                    <input className="form-input" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required id="item-name" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price (₹) *</label>
                    <input type="number" className="form-input" value={form.price} onChange={(e) => setForm({...form, price: e.target.value})} required min={0} id="item-price" />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <input className="form-input" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} id="item-description" />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-select" value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} id="item-category">
                      {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Food Type</label>
                    <select className="form-select" value={form.foodType} onChange={(e) => setForm({...form, foodType: e.target.value})} id="item-food-type">
                      <option value="veg">🌱 Veg</option>
                      <option value="non-veg">🍗 Non-Veg</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input type="checkbox" id="item-available" checked={form.isAvailable} onChange={(e) => setForm({...form, isAvailable: e.target.checked})} />
                  <label htmlFor="item-available" style={{ color: "var(--text-secondary)", fontSize: 14 }}>Available for ordering</label>
                </div>

                <div style={{ display: "flex", gap: 10 }}>
                  <button type="submit" className="btn btn-primary" disabled={saving} id="save-item-btn">{saving ? "Saving..." : editing ? "Update" : "Add Item"}</button>
                  <button type="button" className="btn btn-secondary" onClick={() => { setShowForm(false); resetForm(); }}>Cancel</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Items Grid */}
      {items.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">🍽️</div><h3>No items yet</h3><p>Add your first menu item</p></div>
      ) : (
        <div className="items-grid">
          {items.map((item) => (
            <div key={item._id} className="manage-item-card" id={`manage-item-${item._id}`}>
              <img src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200"} alt={item.name} className="manage-item-img" />
              <div className="manage-item-info">
                <div className="manage-item-name">{item.name}</div>
                <div className="manage-item-cat">{item.category} · {item.foodType}</div>
                <div className="manage-item-price">₹{item.price}</div>
                {!item.isAvailable && <span className="badge badge-error" style={{ fontSize: 10 }}>Unavailable</span>}
              </div>
              <div className="manage-item-actions">
                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(item)} id={`edit-item-${item._id}`}><Pencil size={14} /></button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item._id)} id={`delete-item-${item._id}`}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageItems;
