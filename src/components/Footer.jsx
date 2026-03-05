import { Pizza, Facebook, Twitter, Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

const Footer = () => {
    return (
        <footer className={styles.footer}>
            <div className={`container ${styles.footerGrid}`}>
                <div className={styles.brand}>
                    <Link to="/" className={styles.logo}>
                        <Pizza size={28} />
                        <span>Bings</span> Pizzeria
                    </Link>
                    <p className={styles.desc}>
                        The best wood-fired pizzas in town. Made with fresh ingredients and lots of love.
                    </p>
                    <div className={styles.socials}>
                        <a href="#" aria-label="Facebook"><Facebook size={20} /></a>
                        <a href="#" aria-label="Twitter"><Twitter size={20} /></a>
                        <a href="#" aria-label="Instagram"><Instagram size={20} /></a>
                    </div>
                </div>

                <div className={styles.links}>
                    <h3>Quick Links</h3>
                    <Link to="/">Home</Link>
                    <Link to="/menu">Our Menu</Link>
                    <Link to="/checkout">Cart</Link>
                </div>

                <div className={styles.contact}>
                    <h3>Contact Us</h3>
                    <p>123 Pizza Street, Foodville</p>
                    <p>Phone: (555) 123-4567</p>
                    <p>Email: hello@bingspizzeria.com</p>
                </div>
            </div>

            <div className={styles.bottom}>
                <div className="container">
                    <p>&copy; {new Date().getFullYear()} Bings Pizzeria. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
