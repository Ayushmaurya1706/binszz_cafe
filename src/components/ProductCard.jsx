import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Check, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import styles from './ProductCard.module.css';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();
    const [added, setAdded] = useState(false);
    const [flipped, setFlipped] = useState(false);

    const handleAdd = (e) => {
        e.stopPropagation();
        addToCart(product);
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    return (
        <motion.div
            className={styles.cardWrap}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35 }}
            onClick={() => setFlipped(f => !f)}
        >
            <div className={`${styles.card} ${flipped ? styles.flipped : ''}`}>

                {/* ── Front face ── */}
                <div className={styles.front}>
                    <div className={styles.imageContainer}>
                        <img src={product.image} alt={product.name} />
                        <span className={styles.tapHint}>Tap for info</span>
                    </div>
                    <div className={styles.frontInfo}>
                        <div className={styles.frontHeader}>
                            <h3>{product.name}</h3>
                            <span className={styles.price}>₹{Number(product.price).toFixed(2)}</span>
                        </div>
                        <button
                            className={`btn ${added ? 'btn-secondary' : 'btn-primary'} ${styles.addBtn}`}
                            onClick={handleAdd}
                            disabled={added}
                        >
                            {added ? <><Check size={16} /> Added!</> : <><Plus size={16} /> Add to Cart</>}
                        </button>
                    </div>
                </div>

                {/* ── Back face — description only ── */}
                <div className={styles.back}>
                    <div className={styles.backInner}>
                        <div className={styles.backImageThumb}>
                            <img src={product.image} alt={product.name} />
                        </div>
                        <h3 className={styles.backTitle}>{product.name}</h3>
                        <span className={styles.backPrice}>₹{Number(product.price).toFixed(2)}</span>
                        <p className={styles.backDesc}>{product.description || 'No description available.'}</p>
                        <span className={styles.closeHint}><X size={14} /> Tap to go back</span>
                    </div>
                </div>

            </div>
        </motion.div>
    );
};

export default ProductCard;
