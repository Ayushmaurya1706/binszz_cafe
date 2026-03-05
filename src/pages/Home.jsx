import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Utensils, Star, Heart, Quote, Send, CheckCircle } from 'lucide-react';
import { useMenu } from '../context/MenuContext';
import DB from '../services/db';
import styles from './Home.module.css';

/* ─── Seed reviews ───────────────────────────────────── */
const SEED_REVIEWS = [
    { id: 's1', name: 'Priya S.', location: 'Mumbai', rating: 5, text: 'Absolutely loved the Margherita pizza! The crust was perfectly crispy and the cheese was so fresh. Will definitely order again!' },
    { id: 's2', name: 'Rahul M.', location: 'Pune', rating: 5, text: 'Best pizza in town hands down. The delivery was super fast and the food was still piping hot. Bings never disappoints!' },
    { id: 's3', name: 'Anjali K.', location: 'Delhi', rating: 4, text: 'Tried the BBQ Chicken pizza last weekend and it was incredible. Great flavours, generous toppings — totally worth it.' },
];

/* ═══════════════════════════════════════════════════════
   HERO VISUAL — single combined food image, no animation
   ═══════════════════════════════════════════════════════ */
const HeroVisual = () => {
    return (
        <motion.div
            className={styles.heroImageWrap}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
        >
            <img
                src="/hero-food.jpg"
                alt="Pizza and Milkshake"
                className={styles.heroSingleImg}
            />
        </motion.div>
    );
};

/* ═══════════════════════════════════════════════════════
   HOME PAGE
   ═══════════════════════════════════════════════════════ */
const Home = () => {
    const { offers } = useMenu();

    const [reviews, setReviews] = useState(SEED_REVIEWS);
    const [form, setForm] = useState({ name: '', location: '', text: '', rating: 0 });
    const [hoverRating, setHoverRating] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const unsubscribe = DB.subscribeToReviews((liveReviews) => {
            if (liveReviews.length > 0) setReviews(liveReviews);
        });
        return () => typeof unsubscribe === 'function' && unsubscribe();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) return setError('Please enter your name.');
        if (form.rating === 0) return setError('Please select a star rating.');
        if (form.text.trim().length < 10) return setError('Review must be at least 10 characters.');
        setError('');
        setSubmitting(true);
        try {
            await DB.saveReview({ ...form, timestamp: new Date().toISOString() });
            setForm({ name: '', location: '', text: '', rating: 0 });
            setHoverRating(0);
            setSubmitted(true);
            setTimeout(() => setSubmitted(false), 3500);
        } catch {
            setError('Something went wrong. Please try again.');
        }
        setSubmitting(false);
    };

    return (
        <div className={styles.home}>

            {/* ══ HERO ════════════════════════════════════ */}
            <section className={styles.hero}>
                <div className={styles.heroBg} />

                <div className={`container ${styles.heroContainer}`}>

                    {/* Left column — text */}
                    <div className={styles.heroContent}>
                        <motion.span
                            className={styles.heroBadge}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            🍕 Premium Pizzeria
                        </motion.span>

                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.65, delay: 0.1 }}
                            className={styles.title}
                        >
                            Discover the <br />
                            <span>Flavors of Bings</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.25 }}
                            className={styles.subtitle}
                        >
                            Indulge in a delightful dining experience where the aroma of freshly baked pizzas fills the air — paired with handcrafted shakes.
                        </motion.p>

                        <motion.div
                            className={styles.heroActions}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.45 }}
                        >
                            <Link to="/menu" className={styles.glowCta}>
                                <span className={styles.glowCtaRing} />
                                <span className={styles.glowCtaInner}>Order Now</span>
                            </Link>

                            <Link to="/menu" className={`btn btn-outline ${styles.outlineBtn}`}>
                                Explore Menu <ArrowRight size={16} />
                            </Link>
                        </motion.div>
                    </div>

                    {/* Right column — single food image */}
                    <HeroVisual />
                </div>
            </section>

            {/* ══ SPECIALTIES ═══════════════════════════ */}
            <section className={styles.specialties}>
                <div className="container">
                    <div className={styles.sectionHeader}>
                        <span className={styles.badge}>Welcome to Bings</span>
                        <h2>Our Specialties</h2>
                    </div>
                    <div className={styles.specGrid}>
                        {[
                            { icon: <Utensils size={32} />, title: 'Authentic Italian', desc: 'Recipes passed down through generations for that real Neapolitan taste.', delay: 0 },
                            { icon: <Star size={32} />, title: 'Top Rated', desc: 'Consistency is key. Our customers love us for our quality and speed.', delay: 0.1 },
                            { icon: <Heart size={32} />, title: 'Fresh Monthly', desc: 'We source fresh local ingredients every single month for our toppings.', delay: 0.2 },
                        ].map(card => (
                            <motion.div
                                key={card.title}
                                className={styles.specCard}
                                whileHover={{ y: -10 }}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: card.delay }}
                            >
                                <div className={styles.specIcon}>{card.icon}</div>
                                <h3>{card.title}</h3>
                                <p>{card.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══ SPECIAL OFFERS ════════════════════════ */}
            <section className={styles.offers}>
                <div className="container">
                    <div className={styles.sectionHeader}>
                        <span className={styles.badge}>Deal of the Day</span>
                        <h2>Special Offers</h2>
                    </div>
                    <div className={styles.offersGrid}>
                        {offers.length === 0 ? (
                            <p className={styles.emptyMsg}>Check back soon for new delicious deals!</p>
                        ) : (
                            offers.map(offer => (
                                <motion.div
                                    key={offer.id}
                                    className={styles.offerCard}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                >
                                    <div className={styles.offerImage}>
                                        <img src={offer.image || 'https://via.placeholder.com/400x250'} alt={offer.title} />
                                        <div className={styles.priceTag}>₹{offer.price.toFixed(2)}</div>
                                    </div>
                                    <div className={styles.offerContent}>
                                        <h3>{offer.title}</h3>
                                        <p>{offer.description}</p>
                                        <Link to="/menu" className={styles.offerLink}>
                                            Get the Deal <ArrowRight size={16} />
                                        </Link>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* ══ REVIEWS ════════════════════════════════ */}
            <section className={styles.reviews}>
                <div className="container">
                    <div className={styles.sectionHeader}>
                        <span className={styles.badge}>What People Say</span>
                        <h2>Customer Reviews</h2>
                        <p className={styles.reviewsSubtitle}>Don't just take our word for it — hear from our happy customers!</p>
                    </div>

                    <div className={styles.reviewsGrid}>
                        {reviews.length === 0 ? (
                            <p className={styles.noReviews}>Be the first to leave a review below! 🍕</p>
                        ) : (
                            reviews.slice(0, 3).map((review, index) => (
                                <motion.div
                                    key={review.id || index}
                                    className={styles.reviewCard}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: Math.min(index * 0.08, 0.4) }}
                                    whileHover={{ y: -6 }}
                                >
                                    <div className={styles.quoteIcon}><Quote size={20} /></div>
                                    <p className={styles.reviewText}>{review.text}</p>
                                    <div className={styles.reviewStars}>
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star key={i} size={16} fill={i < review.rating ? 'currentColor' : 'none'} />
                                        ))}
                                    </div>
                                    <div className={styles.reviewAuthor}>
                                        <div className={styles.reviewAvatar}>{review.name.charAt(0).toUpperCase()}</div>
                                        <div>
                                            <strong>{review.name}</strong>
                                            {review.location && <span>{review.location}</span>}
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>

                    <motion.div
                        className={styles.reviewFormWrap}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h3 className={styles.reviewFormTitle}>✍️ Write Your Review</h3>

                        <AnimatePresence>
                            {submitted && (
                                <motion.div
                                    className={styles.successToast}
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                >
                                    <CheckCircle size={20} /> Thanks! Your review has been posted.
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <form onSubmit={handleSubmit} className={styles.reviewForm} noValidate>
                            <div className={styles.formRow}>
                                <input className={styles.formInput} type="text" placeholder="Your name *"
                                    value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                                <input className={styles.formInput} type="text" placeholder="City (optional)"
                                    value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
                            </div>
                            <div className={styles.starPicker}>
                                <span className={styles.starLabel}>Your rating *</span>
                                <div className={styles.starRow}>
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button key={star} type="button" className={styles.starBtn}
                                            onMouseEnter={() => setHoverRating(star)}
                                            onMouseLeave={() => setHoverRating(0)}
                                            onClick={() => setForm(f => ({ ...f, rating: star }))}
                                            aria-label={`Rate ${star} star`}
                                        >
                                            <Star size={28}
                                                fill={(hoverRating || form.rating) >= star ? 'currentColor' : 'none'}
                                                className={(hoverRating || form.rating) >= star ? styles.starActive : styles.starInactive}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <textarea className={styles.formTextarea}
                                placeholder="Share your experience... (min 10 characters)"
                                rows={4} value={form.text}
                                onChange={e => setForm(f => ({ ...f, text: e.target.value }))} />
                            {error && <p className={styles.formError}>{error}</p>}
                            <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={submitting}>
                                {submitting ? 'Posting...' : <><Send size={16} /> Post Review</>}
                            </button>
                        </form>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default Home;
