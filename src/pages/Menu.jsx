import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMenu } from '../context/MenuContext';
import ProductCard from '../components/ProductCard';
import styles from './Menu.module.css';

const Menu = () => {
    const { menuItems, isLoading } = useMenu();
    const [filter, setFilter] = useState('all');

    const categories = ['all', 'pizza', 'burgers', 'sides', 'french fries', 'beverages', 'milkshake', 'ice cream', 'waffles'];

    const filteredItems = filter === 'all'
        ? menuItems
        : menuItems.filter(item => item.category === filter);

    if (isLoading) {
        return <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>Loading menu...</div>;
    }

    return (
        <div className={styles.menuPage}>
            <section className={styles.header}>
                <div className="container">
                    <motion.h1
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        Our Menu
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        Explore our delicious selection of wood-fired pizzas, sides, and more.
                    </motion.p>
                </div>
            </section>

            <section className="container">
                <div className={styles.filters}>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            className={`${styles.filterBtn} ${filter === cat ? styles.active : ''}`}
                            onClick={() => setFilter(cat)}
                        >
                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </button>
                    ))}
                </div>

                <motion.div
                    className={styles.grid}
                    layout
                >
                    {filteredItems.map(item => (
                        <ProductCard key={item.id} product={item} />
                    ))}
                </motion.div>

                {filteredItems.length === 0 && (
                    <div className={styles.empty}>
                        <p>No items found in this category.</p>
                    </div>
                )}
            </section>
        </div>
    );
};

export default Menu;
