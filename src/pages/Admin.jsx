import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ClipboardList, Utensils, Edit2, Trash2, Lock, LogOut, Upload, Tag, Star, MessageSquare, TrendingUp, IndianRupee, BarChart2, Eye, X } from 'lucide-react';
import { useMenu } from '../context/MenuContext';
import DB from '../services/db';
import styles from './Admin.module.css';

const Admin = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [activeTab, setActiveTab] = useState('orders');
    const {
        menuItems, addMenuItem, updateMenuItem, deleteMenuItem,
        offers, addOffer, updateOffer, deleteOffer
    } = useMenu();
    const [orders, setOrders] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [deleteMode, setDeleteMode] = useState(false);
    const [selectedForDelete, setSelectedForDelete] = useState(new Set());
    const prevOrderCount = useRef(null); // null = not yet initialised

    // ── Synthesised order-ding using Web Audio API (no sound file needed) ──
    const playOrderSound = useCallback(() => {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const playTone = (freq, startTime, duration, gainVal) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, startTime);
                gain.gain.setValueAtTime(gainVal, startTime);
                gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
                osc.start(startTime);
                osc.stop(startTime + duration);
            };
            const t = ctx.currentTime;
            playTone(880, t, 0.18, 0.4);  // high A
            playTone(1100, t + 0.13, 0.22, 0.35); // high C#
            playTone(1320, t + 0.26, 0.35, 0.3);  // high E  — friendly major triad ding
        } catch { /* AudioContext not available */ }
    }, []);


    // Form States
    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [menuForm, setMenuForm] = useState({
        name: '', price: '', description: '', category: 'pizza', image: ''
    });
    const [offerForm, setOfferForm] = useState({
        title: '', description: '', price: '', image: ''
    });

    // Handle Login
    const handleLogin = (e) => {
        e.preventDefault();
        if (password === 'pizzas') {
            setIsAuthenticated(true);
            setLoginError('');
            localStorage.setItem('admin_auth', 'true');
        } else {
            setLoginError('Incorrect password. Please try again.');
        }
    };

    useEffect(() => {
        const auth = localStorage.getItem('admin_auth');
        if (auth === 'true') setIsAuthenticated(true);
    }, []);

    const handleLogout = () => {
        setIsAuthenticated(false);
        localStorage.removeItem('admin_auth');
    };

    // Handle Orders — play sound when a new order arrives
    useEffect(() => {
        if (!isAuthenticated) return;
        const unsubscribe = DB.subscribeToOrders((updatedOrders) => {
            setOrders(updatedOrders);
            if (prevOrderCount.current === null) {
                // First load — just store the baseline, no sound
                prevOrderCount.current = updatedOrders.length;
            } else if (updatedOrders.length > prevOrderCount.current) {
                // Genuine new order came in
                playOrderSound();
                prevOrderCount.current = updatedOrders.length;
            } else {
                prevOrderCount.current = updatedOrders.length;
            }
        });
        return () => unsubscribe && unsubscribe();
    }, [isAuthenticated, playOrderSound]);

    // Load reviews for admin
    useEffect(() => {
        if (!isAuthenticated) return;
        const unsubscribe = DB.subscribeToReviews((liveReviews) => {
            setReviews(liveReviews);
        });
        return () => typeof unsubscribe === 'function' && unsubscribe();
    }, [isAuthenticated]);

    const handleDeleteReview = (reviewId) => {
        DB.deleteReview(reviewId);
    };

    const handleStatusUpdate = (order, newStatus) => {
        DB.updateOrderStatus(order, newStatus);
    };

    const handleCancelOrder = (order) => {
        if (window.confirm(`Cancel order #${order.id?.slice(-6)}? This cannot be undone.`)) {
            DB.deleteOrder(order);
        }
    };

    // Image Upload Handling
    const handleImageUpload = (e, target) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (target === 'menu') setMenuForm(prev => ({ ...prev, image: reader.result }));
                else if (target === 'offer') setOfferForm(prev => ({ ...prev, image: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    // Menu Handlers
    const handleMenuSubmit = (e) => {
        e.preventDefault();
        const itemData = { ...menuForm, price: parseFloat(menuForm.price) };
        if (isEditing) {
            updateMenuItem(editingId, itemData);
            setIsEditing(false);
            setEditingId(null);
        } else {
            addMenuItem(itemData);
        }
        setMenuForm({ name: '', price: '', description: '', category: 'pizza', image: '' });
    };

    // Offer Handlers
    const handleOfferSubmit = (e) => {
        e.preventDefault();
        const offerData = { ...offerForm, price: parseFloat(offerForm.price) };
        if (isEditing) {
            updateOffer(editingId, offerData);
            setIsEditing(false);
            setEditingId(null);
        } else {
            addOffer(offerData);
        }
        setOfferForm({ title: '', description: '', price: '', image: '' });
    };

    const handleEditClick = (item, type) => {
        if (type === 'menu') {
            setMenuForm({
                name: item.name, price: item.price.toString(),
                description: item.description, category: item.category, image: item.image
            });
        } else {
            setOfferForm({
                title: item.title, description: item.description,
                price: item.price.toString(), image: item.image
            });
        }
        setIsEditing(true);
        setEditingId(item.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (!isAuthenticated) {
        return (
            <div className={styles.loginOverlay}>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={styles.loginCard}>
                    <div className={styles.lockIcon}><Lock size={32} /></div>
                    <h2>Admin Login</h2>
                    <p>Please enter the owner password to access the dashboard.</p>
                    <form onSubmit={handleLogin}>
                        <div className="input-group">
                            <input
                                type="password" placeholder="Password" className="input-field"
                                value={password} onChange={(e) => setPassword(e.target.value)} autoFocus
                            />
                        </div>
                        {loginError && <p className={styles.errorText}>{loginError}</p>}
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Unlock Dashboard</button>
                    </form>
                </motion.div>
            </div>
        );
    }

    return (
        <div className={`container ${styles.adminPage}`}>
            <div className={styles.header}>
                <div className={styles.titleArea}>
                    <h1>Admin Panel</h1>
                    <button onClick={handleLogout} className={styles.logoutBtn} title="Logout"><LogOut size={20} /></button>
                </div>
                <div className={styles.tabs}>
                    <button
                        className={`${styles.tabBtn} ${activeTab === 'orders' ? styles.active : ''}`}
                        onClick={() => setActiveTab('orders')}
                    ><ClipboardList size={20} /> Orders</button>
                    <button
                        className={`${styles.tabBtn} ${activeTab === 'menu' ? styles.active : ''}`}
                        onClick={() => setActiveTab('menu')}
                    ><Utensils size={20} /> Menu</button>
                    <button
                        className={`${styles.tabBtn} ${activeTab === 'offers' ? styles.active : ''}`}
                        onClick={() => setActiveTab('offers')}
                    ><Tag size={20} /> Offers</button>
                    <button
                        className={`${styles.tabBtn} ${activeTab === 'reviews' ? styles.active : ''}`}
                        onClick={() => setActiveTab('reviews')}
                    ><Star size={20} /> Reviews</button>
                    <button
                        className={`${styles.tabBtn} ${activeTab === 'sales' ? styles.active : ''}`}
                        onClick={() => setActiveTab('sales')}
                    ><BarChart2 size={20} /> Sales</button>
                </div>
            </div>

            {activeTab === 'orders' && (
                <div className={styles.ordersSection}>
                    <div className={styles.statsBar}>
                        <div className={styles.statCard}><span>Pending</span><strong>{orders.filter(o => o.status === 'Pending').length}</strong></div>
                        <div className={styles.statCard}><span>Preparing</span><strong>{orders.filter(o => o.status === 'Preparing').length}</strong></div>
                        <div className={styles.statCard}><span>Delivered</span><strong>{orders.filter(o => o.status === 'Delivered').length}</strong></div>
                        <div className={`${styles.statCard} ${styles.earningsCard}`}>
                            <span><TrendingUp size={14} style={{ display: 'inline', marginRight: '4px' }} />Today's Earnings</span>
                            <strong>₹{orders
                                .filter(o => {
                                    const today = new Date().toDateString();
                                    return new Date(o.timestamp).toDateString() === today;
                                })
                                .reduce((sum, o) => sum + (o.total || 0), 0)
                                .toFixed(2)}
                            </strong>
                        </div>
                        <div className={`${styles.statCard} ${styles.earningsCard}`}>
                            <span><IndianRupee size={14} style={{ display: 'inline', marginRight: '4px' }} />Total Earnings</span>
                            <strong>₹{orders
                                .reduce((sum, o) => sum + (o.total || 0), 0)
                                .toFixed(2)}
                            </strong>
                        </div>
                    </div>
                    <div className={styles.orderList}>
                        {orders.length === 0 ? <p className={styles.emptyMsg}>No orders yet.</p> : orders.map(order => (
                            <div key={order.id} className={styles.orderCard}>
                                <div className={styles.orderHeader}>
                                    <strong>#{order.id.slice(-6)}</strong>
                                    <span className={`${styles.statusBadge} ${styles[order.status.toLowerCase()]}`}>{order.status}</span>
                                </div>
                                <div className={styles.orderContent}>
                                    <p><strong>{order.customer.name}</strong> • {order.customer.phone}</p>
                                    <p className={styles.address}>Table No: <strong>{order.customer.tableNo || '—'}</strong></p>
                                    <div className={styles.orderItems}>{order.items.map((item, idx) => <p key={idx}>{item.quantity}x {item.name}</p>)}</div>
                                </div>
                                <div className={styles.orderActions}>
                                    {order.status === 'Pending' && (
                                        <>
                                            <button onClick={() => handleStatusUpdate(order, 'Preparing')} className={styles.prepareBtn}>Start Preparing</button>
                                            <button onClick={() => handleCancelOrder(order)} className={styles.cancelBtn}>Cancel Order</button>
                                        </>
                                    )}
                                    {order.status === 'Preparing' && <button onClick={() => handleStatusUpdate(order, 'Ready')} className={styles.readyBtn}>Mark Ready</button>}
                                    {order.status === 'Ready' && <button onClick={() => handleStatusUpdate(order, 'Delivered')} className={styles.deliverBtn}>Mark Delivered</button>}
                                    {order.status === 'Delivered' && (
                                        <>
                                            <span className={styles.completedTag}>✓ Completed</span>
                                            <button
                                                onClick={() => {
                                                    if (window.confirm(`Delete completed order #${order.id?.slice(-6)}?`)) {
                                                        DB.deleteOrder(order);
                                                    }
                                                }}
                                                className={styles.deleteBtn}
                                                title="Delete this order"
                                                style={{ marginLeft: '10px', width: '34px', height: '34px' }}
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'menu' && (
                <div className={styles.menuSection}>
                    <div className={styles.menuSplit}>
                        <div className={styles.formCol}>
                            <form className={styles.menuForm} onSubmit={handleMenuSubmit}>
                                <h3>{isEditing ? 'Edit Item' : 'New Menu Item'}</h3>
                                <div className={styles.uploadArea}>
                                    {menuForm.image ? (
                                        <div className={styles.previewContainer}>
                                            <img src={menuForm.image} alt="Preview" className={styles.previewImg} />
                                            <button type="button" onClick={() => setMenuForm(prev => ({ ...prev, image: '' }))} className={styles.removeUpload}>×</button>
                                        </div>
                                    ) : (
                                        <label className={styles.uploadPlaceholder}>
                                            <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'menu')} hidden />
                                            <Upload size={24} /><span>Upload Item Image</span>
                                        </label>
                                    )}
                                </div>
                                <div className="input-group"><label>Name</label><input type="text" required className="input-field" value={menuForm.name} onChange={e => setMenuForm({ ...menuForm, name: e.target.value })} /></div>
                                <div className={styles.formRow}>
                                    <div className="input-group"><label>Price (₹)</label><input type="number" step="0.01" required className="input-field" value={menuForm.price} onChange={e => setMenuForm({ ...menuForm, price: e.target.value })} /></div>
                                    <div className="input-group"><label>Category</label><select className="input-field" value={menuForm.category} onChange={e => setMenuForm({ ...menuForm, category: e.target.value })}><option value="pizza">Pizza</option><option value="burgers">Burgers</option><option value="sides">Sides</option><option value="french fries">French Fries</option><option value="beverages">Beverages</option><option value="milkshake">Milkshake / Thickshake</option><option value="ice cream">Ice Cream</option><option value="waffles">Waffles</option></select></div>
                                </div>
                                <div className="input-group"><label>Description</label><textarea required className="input-field" value={menuForm.description} onChange={e => setMenuForm({ ...menuForm, description: e.target.value })}></textarea></div>
                                <div className={styles.formActions}>
                                    <button type="submit" className="btn btn-primary">{isEditing ? 'Update' : 'Add'}</button>
                                    {isEditing && <button type="button" className="btn btn-outline" onClick={() => { setIsEditing(false); setMenuForm({ name: '', price: '', description: '', category: 'pizza', image: '' }); }}>Cancel</button>}
                                </div>
                            </form>
                        </div>
                        <div className={styles.listCol}>
                            <div className={styles.menuItemsList}>
                                {menuItems.map(item => (
                                    <div key={item.id} className={styles.menuItemRow}>
                                        <img src={item.image || 'https://via.placeholder.com/50'} alt="" className={styles.miniImg} />
                                        <div className={styles.itemMain}><h4>{item.name}</h4><p>₹{item.price.toFixed(2)}</p></div>
                                        <div className={styles.itemActions}>
                                            <button onClick={() => handleEditClick(item, 'menu')} className={styles.editBtn}><Edit2 size={16} /></button>
                                            <button onClick={() => deleteMenuItem(item.id)} className={styles.deleteBtn}><Trash2 size={16} /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'offers' && (
                <div className={styles.menuSection}>
                    <div className={styles.menuSplit}>
                        <div className={styles.formCol}>
                            <form className={styles.menuForm} onSubmit={handleOfferSubmit}>
                                <h3>{isEditing ? 'Edit Offer' : 'New Special Offer'}</h3>
                                <div className={styles.uploadArea}>
                                    {offerForm.image ? (
                                        <div className={styles.previewContainer}>
                                            <img src={offerForm.image} alt="Preview" className={styles.previewImg} />
                                            <button type="button" onClick={() => setOfferForm(prev => ({ ...prev, image: '' }))} className={styles.removeUpload}>×</button>
                                        </div>
                                    ) : (
                                        <label className={styles.uploadPlaceholder}>
                                            <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'offer')} hidden />
                                            <Upload size={24} /><span>Upload Offer Banner</span>
                                        </label>
                                    )}
                                </div>
                                <div className="input-group"><label>Offer Title</label><input type="text" required className="input-field" value={offerForm.title} onChange={e => setOfferForm({ ...offerForm, title: e.target.value })} /></div>
                                <div className="input-group"><label>Deal Price (₹)</label><input type="number" step="0.01" required className="input-field" value={offerForm.price} onChange={e => setOfferForm({ ...offerForm, price: e.target.value })} /></div>
                                <div className="input-group"><label>Description</label><textarea required className="input-field" value={offerForm.description} onChange={e => setOfferForm({ ...offerForm, description: e.target.value })}></textarea></div>
                                <div className={styles.formActions}>
                                    <button type="submit" className="btn btn-primary">{isEditing ? 'Update Offer' : 'Add Offer'}</button>
                                    {isEditing && <button type="button" className="btn btn-outline" onClick={() => { setIsEditing(false); setOfferForm({ title: '', description: '', price: '', image: '' }); }}>Cancel</button>}
                                </div>
                            </form>
                        </div>
                        <div className={styles.listCol}>
                            <div className={styles.menuItemsList}>
                                {offers.map(offer => (
                                    <div key={offer.id} className={styles.menuItemRow}>
                                        <img src={offer.image || 'https://via.placeholder.com/50'} alt="" className={styles.miniImg} />
                                        <div className={styles.itemMain}><h4>{offer.title}</h4><p>₹{offer.price.toFixed(2)}</p></div>
                                        <div className={styles.itemActions}>
                                            <button onClick={() => handleEditClick(offer, 'offer')} className={styles.editBtn}><Edit2 size={16} /></button>
                                            <button onClick={() => deleteOffer(offer.id)} className={styles.deleteBtn}><Trash2 size={16} /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {activeTab === 'sales' && (
                <div className={styles.salesSection}>
                    <div className={styles.salesHeader}>
                        <h2 className={styles.salesTitle}><BarChart2 size={22} /> Sales Dashboard</h2>
                        <span className={styles.salesSubtitle}>{orders.length} total orders • ₹{orders.reduce((s, o) => s + (o.total || 0), 0).toFixed(2)} earned</span>
                        <div className={styles.salesActions}>
                            {!deleteMode ? (
                                <button className={styles.deleteModeBtn} onClick={() => { setDeleteMode(true); setSelectedForDelete(new Set()); }}>
                                    <Trash2 size={15} /> Delete
                                </button>
                            ) : (
                                <>
                                    <button
                                        className={styles.deleteSelectedBtn}
                                        disabled={selectedForDelete.size === 0}
                                        onClick={() => {
                                            if (selectedForDelete.size === 0) return;
                                            if (window.confirm(`Delete ${selectedForDelete.size} selected order(s)? This cannot be undone.`)) {
                                                orders.filter(o => selectedForDelete.has(o.id)).forEach(o => DB.deleteOrder(o));
                                                setDeleteMode(false);
                                                setSelectedForDelete(new Set());
                                            }
                                        }}
                                    >
                                        <Trash2 size={15} /> Delete Selected ({selectedForDelete.size})
                                    </button>
                                    <button className={styles.cancelDeleteBtn} onClick={() => { setDeleteMode(false); setSelectedForDelete(new Set()); }}>
                                        <X size={15} /> Cancel
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {orders.length === 0 ? (
                        <p className={styles.emptyMsg}>No orders found.</p>
                    ) : (
                        <div className={styles.tableWrapper}>
                            <table className={styles.salesTable}>
                                <thead>
                                    <tr>
                                        {deleteMode && (
                                            <th style={{ width: '40px' }}>
                                                <input
                                                    type="checkbox"
                                                    className={styles.bulkCheckbox}
                                                    checked={selectedForDelete.size === orders.length}
                                                    onChange={e => {
                                                        if (e.target.checked) setSelectedForDelete(new Set(orders.map(o => o.id)));
                                                        else setSelectedForDelete(new Set());
                                                    }}
                                                    title="Select all"
                                                />
                                            </th>
                                        )}
                                        <th>Order ID</th>
                                        <th>Items</th>
                                        <th>Total</th>
                                        <th>Date</th>
                                        <th>Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map((order, idx) => {
                                        const date = order.timestamp
                                            ? new Date(order.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                                            : order.date || '—';
                                        const itemCount = order.items?.reduce((s, i) => s + (i.quantity || i.qty || 1), 0) || 0;
                                        const isChecked = selectedForDelete.has(order.id);
                                        return (
                                            <tr
                                                key={order.id}
                                                className={`${idx % 2 === 0 ? styles.rowEven : styles.rowOdd} ${isChecked ? styles.rowChecked : ''}`}
                                                onClick={() => {
                                                    if (!deleteMode) return;
                                                    setSelectedForDelete(prev => {
                                                        const next = new Set(prev);
                                                        next.has(order.id) ? next.delete(order.id) : next.add(order.id);
                                                        return next;
                                                    });
                                                }}
                                                style={deleteMode ? { cursor: 'pointer' } : {}}
                                            >
                                                {deleteMode && (
                                                    <td onClick={e => e.stopPropagation()}>
                                                        <input
                                                            type="checkbox"
                                                            className={styles.bulkCheckbox}
                                                            checked={isChecked}
                                                            onChange={() => {
                                                                setSelectedForDelete(prev => {
                                                                    const next = new Set(prev);
                                                                    next.has(order.id) ? next.delete(order.id) : next.add(order.id);
                                                                    return next;
                                                                });
                                                            }}
                                                        />
                                                    </td>
                                                )}
                                                <td><span className={styles.orderId}>#{order.id?.slice(-6).toUpperCase()}</span></td>
                                                <td><span className={styles.itemsBadge}>{itemCount} item{itemCount !== 1 ? 's' : ''}</span></td>
                                                <td><span className={styles.totalPrice}>₹{(order.total || 0).toFixed(2)}</span></td>
                                                <td><span className={styles.dateCell}>{date}</span></td>
                                                <td>
                                                    <button
                                                        className={styles.viewBtn}
                                                        onClick={e => { e.stopPropagation(); setSelectedOrder(order); }}
                                                    >
                                                        <Eye size={14} /> View
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Order Detail Popup */}
                    {selectedOrder && (
                        <div className={styles.popupOverlay} onClick={() => setSelectedOrder(null)}>
                            <div className={styles.popupCard} onClick={e => e.stopPropagation()}>
                                <div className={styles.popupHeader}>
                                    <h3>Order #{selectedOrder.id?.slice(-6).toUpperCase()}</h3>
                                    <button className={styles.popupClose} onClick={() => setSelectedOrder(null)}>
                                        <X size={20} />
                                    </button>
                                </div>
                                <div className={styles.popupBody}>
                                    <p className={styles.popupDate}>
                                        📅 {selectedOrder.timestamp
                                            ? new Date(selectedOrder.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                                            : selectedOrder.date || '—'}
                                    </p>
                                    <ul className={styles.popupItemList}>
                                        {selectedOrder.items?.map((item, i) => (
                                            <li key={i} className={styles.popupItem}>
                                                <span className={styles.popupItemName}>{item.name}</span>
                                                <span className={styles.popupItemQty}>× {item.quantity || item.qty || 1}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className={styles.popupTotal}>
                                        <span>Total</span>
                                        <strong>₹{(selectedOrder.total || 0).toFixed(2)}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'reviews' && (
                <div className={styles.ordersSection}>
                    <div className={styles.statsBar}>
                        <div className={styles.statCard}>
                            <span>Total Reviews</span>
                            <strong>{reviews.length}</strong>
                        </div>
                        <div className={styles.statCard}>
                            <span>Avg Rating</span>
                            <strong>
                                {reviews.length > 0
                                    ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1)
                                    : '—'
                                } ⭐
                            </strong>
                        </div>
                    </div>
                    <div className={styles.orderList}>
                        {reviews.length === 0 ? (
                            <p className={styles.emptyMsg}>No reviews yet.</p>
                        ) : reviews.map(review => (
                            <div key={review.id} className={styles.orderCard}>
                                <div className={styles.orderHeader}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <MessageSquare size={16} />
                                        <strong>{review.name}</strong>
                                        {review.location && (
                                            <span style={{ color: 'var(--gray)', fontSize: '0.85rem' }}>
                                                &nbsp;• {review.location}
                                            </span>
                                        )}
                                    </span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <span style={{ color: '#f59e0b', letterSpacing: '2px' }}>
                                            {'★'.repeat(review.rating || 0)}{'☆'.repeat(5 - (review.rating || 0))}
                                        </span>
                                        <button
                                            onClick={() => handleDeleteReview(review.id)}
                                            className={styles.deleteBtn}
                                            title="Delete review"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                                <div className={styles.orderContent}>
                                    <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)', margin: 0 }}>
                                        "{review.text}"
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Admin;
