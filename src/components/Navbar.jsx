import { Link } from 'react-router-dom';
import { ShoppingCart, LogIn } from 'lucide-react';
import { useCart } from '../context/CartContext';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { getCartCount } = useCart();
  const cartCount = getCartCount();

  return (
    <nav className={styles.navbar}>
      <div className={`container ${styles.navContainer}`}>
        {/* Overlapping Logo */}
        <Link to="/" className={styles.logoBadge}>
          <div className={styles.logoTop}>Bings Pizzeria</div>
          <div className={styles.logoMain}>Bings</div>
          <div className={styles.logoSub}>EST 1995</div>
        </Link>

        <div className={styles.navLinks}>
          <Link to="/" className={styles.link}>Home</Link>
          <Link to="/menu" className={styles.link}>Menu</Link>
          <Link to="/about" className={styles.link}>About</Link>
          <Link to="/contact" className={styles.link}>Contact</Link>
        </div>

        <div className={styles.actions}>
          <Link to="/menu" className={`btn btn-primary ${styles.orderNavBtn}`}>
            Order Now
          </Link>
          <Link to="/checkout" className={styles.cartBtn}>
            <ShoppingCart size={22} />
            {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
          </Link>
          <Link to="/admin" className={styles.adminIcon} title="Admin Panel">
            <LogIn size={20} />
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
