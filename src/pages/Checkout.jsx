import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, ChevronLeft, ChefHat, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import DB from '../services/db';
import styles from './Checkout.module.css';

/* ── Live Order Status Screen ─────────────────────── */
const STATUS_STEPS = [
    { key: 'Pending', label: 'Order Received', icon: Clock, color: '#f59e0b' },
    { key: 'Preparing', label: 'Being Prepared', icon: ChefHat, color: '#3b82f6' },
    { key: 'Ready', label: 'Ready to Serve!', icon: CheckCircle, color: '#22c55e' },
    { key: 'Delivered', label: 'Served & Enjoyed', icon: CheckCircle, color: '#a855f7' },
];

const OrderStatusPage = ({ orderId }) => {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [cancelled, setCancelled] = useState(false);

    useEffect(() => {
        const unsub = DB.subscribeToOrder(orderId, (data) => {
            if (!data) {
                setCancelled(true);
            } else {
                setOrder(data);
            }
            setLoading(false);
        });
        return () => typeof unsub === 'function' && unsub();
    }, [orderId]);

    if (loading) {
        return (
            <div className={styles.statusPage}>
                <motion.div className={styles.statusCard} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className={styles.spinnerWrap}><div className={styles.spinner} /></div>
                    <p>Loading your order status…</p>
                </motion.div>
            </div>
        );
    }

    if (cancelled) {
        return (
            <div className={styles.statusPage}>
                <motion.div className={styles.statusCard} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                    <XCircle size={56} color="#ef4444" />
                    <h2>Order Cancelled</h2>
                    <p>Your order was cancelled by the restaurant. Sorry for the inconvenience!</p>
                    <Link to="/menu" className="btn btn-primary">Order Again</Link>
                </motion.div>
            </div>
        );
    }

    const currentIdx = STATUS_STEPS.findIndex(s => s.key === order?.status);

    return (
        <div className={styles.statusPage}>
            <motion.div className={styles.statusCard} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <div className={styles.statusEmoji}>
                    {order?.status === 'Pending' && '📋'}
                    {order?.status === 'Preparing' && '👨‍🍳'}
                    {order?.status === 'Ready' && '🍕'}
                    {order?.status === 'Delivered' && '🎉'}
                </div>

                <h2 className={styles.statusTitle}>
                    {STATUS_STEPS[currentIdx]?.label || 'Processing…'}
                </h2>
                <p className={styles.statusSub}>
                    {order?.status === 'Pending' && 'Your order has been received. The kitchen will start soon!'}
                    {order?.status === 'Preparing' && 'Your food is being freshly prepared. Hang tight!'}
                    {order?.status === 'Ready' && 'Your order is ready! It will be at your table shortly.'}
                    {order?.status === 'Delivered' && 'Enjoy your meal! Hope you love it 😊'}
                </p>

                {/* Progress Steps */}
                <div className={styles.stepBar}>
                    {STATUS_STEPS.map((step, idx) => {
                        const done = idx <= currentIdx;
                        const Icon = step.icon;
                        return (
                            <div key={step.key} className={styles.stepItem}>
                                <div className={`${styles.stepDot} ${done ? styles.stepDone : ''}`}
                                    style={done ? { background: step.color, borderColor: step.color } : {}}>
                                    <Icon size={16} />
                                </div>
                                <span className={`${styles.stepLabel} ${done ? styles.stepLabelDone : ''}`}>
                                    {step.label}
                                </span>
                                {idx < STATUS_STEPS.length - 1 && (
                                    <div className={`${styles.stepLine} ${idx < currentIdx ? styles.stepLineDone : ''}`} />
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Order summary */}
                <div className={styles.orderSummary}>
                    <p><strong>Table:</strong> {order?.customer?.tableNo}</p>
                    <p><strong>Items:</strong> {order?.items?.map(i => `${i.quantity}x ${i.name}`).join(', ')}</p>
                    <p><strong>Total:</strong> ₹{order?.total?.toFixed(2)}</p>
                </div>

                <Link to="/menu" className={`btn btn-outline ${styles.orderMoreBtn}`}>
                    + Order More Items
                </Link>
            </motion.div>
        </div>
    );
};

/* ── Main Checkout Component ──────────────────────── */
const Checkout = () => {
    const { cartItems, updateQuantity, removeFromCart, getCartTotal, clearCart } = useCart();
    const [placedOrderId, setPlacedOrderId] = useState(null);
    const [formData, setFormData] = useState({ name: '', phone: '', tableNo: '', notes: '' });

    const total = getCartTotal();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleOrder = async (e) => {
        e.preventDefault();
        if (cartItems.length === 0) return;

        const orderId = Date.now().toString();
        const order = {
            id: orderId,
            customer: formData,
            items: cartItems,
            total,
            status: 'Pending',
            timestamp: new Date().toISOString()
        };

        await DB.saveOrder(order);
        clearCart();
        setPlacedOrderId(orderId);
    };

    // Show live status page after order placed
    if (placedOrderId) {
        return <OrderStatusPage orderId={placedOrderId} />;
    }

    return (
        <div className={`container ${styles.checkoutPage}`}>
            <Link to="/menu" className={styles.backLink}>
                <ChevronLeft size={20} /> Back to Menu
            </Link>

            <h1 className={styles.title}>Your Order</h1>

            <div className={styles.checkoutGrid}>
                {/* Cart Items */}
                <div className={styles.cartSection}>
                    <div className={styles.card}>
                        <h3>Cart Summary</h3>
                        {cartItems.length === 0 ? (
                            <div className={styles.emptyCart}>
                                <ShoppingCart size={48} color="var(--gray)" />
                                <p>Your cart is empty.</p>
                                <Link to="/menu" className="btn btn-outline">Explore Menu</Link>
                            </div>
                        ) : (
                            <div className={styles.itemList}>
                                <AnimatePresence>
                                    {cartItems.map(item => (
                                        <motion.div
                                            key={item.id}
                                            className={styles.cartItem}
                                            exit={{ x: -20, opacity: 0 }}
                                        >
                                            <img src={item.image} alt={item.name} className={styles.itemImg} />
                                            <div className={styles.itemInfo}>
                                                <h4>{item.name}</h4>
                                                <span className={styles.itemPrice}>₹{item.price.toFixed(2)}</span>
                                            </div>
                                            <div className={styles.quantityControls}>
                                                <button onClick={() => updateQuantity(item.id, item.quantity - 1)}><Minus size={16} /></button>
                                                <span>{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus size={16} /></button>
                                            </div>
                                            <button className={styles.removeBtn} onClick={() => removeFromCart(item.id)}>
                                                <Trash2 size={18} />
                                            </button>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                                <div className={styles.summaryRow}>
                                    <span>Total Amount</span>
                                    <span className={styles.totalPrice}>₹{total.toFixed(2)}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Checkout Form */}
                <div className={styles.formSection}>
                    <form className={styles.card} onSubmit={handleOrder}>
                        <h3>Your Details</h3>
                        <div className="input-group">
                            <label htmlFor="name">Full Name</label>
                            <input type="text" id="name" name="name" required
                                className="input-field" placeholder="John Doe"
                                value={formData.name} onChange={handleInputChange} />
                        </div>
                        <div className="input-group">
                            <label htmlFor="phone">Phone Number</label>
                            <input type="tel" id="phone" name="phone" required
                                className="input-field" placeholder="9999999999"
                                value={formData.phone} onChange={handleInputChange} />
                        </div>
                        <div className="input-group">
                            <label htmlFor="tableNo">Table Number</label>
                            <input type="number" id="tableNo" name="tableNo" required
                                className="input-field" placeholder="e.g. 5" min="1"
                                value={formData.tableNo} onChange={handleInputChange} />
                        </div>
                        <div className="input-group">
                            <label htmlFor="notes">Order Notes (Optional)</label>
                            <input type="text" id="notes" name="notes"
                                className="input-field" placeholder="Extra sauce, no onions, etc."
                                value={formData.notes} onChange={handleInputChange} />
                        </div>

                        <button type="submit" className={`btn btn-primary ${styles.orderBtn}`}
                            disabled={cartItems.length === 0}>
                            <CreditCard size={20} /> Place Order — ₹{total.toFixed(2)}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
