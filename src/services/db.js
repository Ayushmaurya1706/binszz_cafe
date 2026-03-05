import { db } from '../firebase';
import {
    collection,
    addDoc,
    onSnapshot,
    updateDoc,
    deleteDoc,
    doc,
    query,
    orderBy
} from "firebase/firestore";

// Simulated Real-time for LocalStorage
const listeners = [];
const notifyListeners = () => listeners.forEach(l => l());

const DB = {
    // Orders
    async saveOrder(order) {
        if (db) {
            const docRef = await addDoc(collection(db, "orders"), order);
            // Write the Firestore doc ID back so status updates can use it
            await updateDoc(docRef, { firestoreId: docRef.id });
            return docRef.id;
        } else {
            const orders = JSON.parse(localStorage.getItem('bings_orders') || '[]');
            localStorage.setItem('bings_orders', JSON.stringify([...orders, order]));
            notifyListeners();
            return order.id;
        }
    },

    subscribeToOrders(callback) {
        if (db) {
            const q = query(collection(db, "orders"), orderBy("timestamp", "desc"));
            return onSnapshot(q, (snapshot) => {
                const orders = snapshot.docs.map(doc => ({ firestoreId: doc.id, ...doc.data() }));
                callback(orders);
            });
        } else {
            const fetch = () => {
                const orders = JSON.parse(localStorage.getItem('bings_orders') || '[]');
                callback(orders.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
            };
            fetch();
            listeners.push(fetch);
            return () => {
                const idx = listeners.indexOf(fetch);
                if (idx > -1) listeners.splice(idx, 1);
            };
        }
    },

    // Subscribe to a single order by its client-side id (for customer status page)
    subscribeToOrder(orderId, callback) {
        if (db) {
            const q = query(collection(db, "orders"), orderBy("timestamp", "desc"));
            return onSnapshot(q, (snapshot) => {
                const order = snapshot.docs
                    .map(doc => ({ firestoreId: doc.id, ...doc.data() }))
                    .find(o => o.id === orderId);
                callback(order || null);
            });
        } else {
            const fetch = () => {
                const orders = JSON.parse(localStorage.getItem('bings_orders') || '[]');
                callback(orders.find(o => o.id === orderId) || null);
            };
            fetch();
            listeners.push(fetch);
            return () => {
                const idx = listeners.indexOf(fetch);
                if (idx > -1) listeners.splice(idx, 1);
            };
        }
    },

    async updateOrderStatus(order, status) {
        // Use firestoreId when Firebase is active, fall back to order.id for localStorage
        const docId = order.firestoreId || order.id;
        if (db) {
            const orderRef = doc(db, "orders", docId);
            await updateDoc(orderRef, { status });
        } else {
            const orders = JSON.parse(localStorage.getItem('bings_orders') || '[]');
            const updated = orders.map(o => o.id === order.id ? { ...o, status } : o);
            localStorage.setItem('bings_orders', JSON.stringify(updated));
            notifyListeners();
        }
    },

    async deleteOrder(order) {
        const docId = order.firestoreId || order.id;
        if (db) {
            await deleteDoc(doc(db, "orders", docId));
        } else {
            const orders = JSON.parse(localStorage.getItem('bings_orders') || '[]');
            localStorage.setItem('bings_orders', JSON.stringify(orders.filter(o => o.id !== order.id)));
            notifyListeners();
        }
    },


    // Reviews
    async saveReview(review) {
        if (db) {
            return await addDoc(collection(db, "reviews"), review);
        } else {
            const reviews = JSON.parse(localStorage.getItem('bings_reviews') || '[]');
            const newReview = { ...review, id: Date.now().toString() };
            localStorage.setItem('bings_reviews', JSON.stringify([newReview, ...reviews]));
            notifyListeners();
            return newReview.id;
        }
    },

    subscribeToReviews(callback) {
        if (db) {
            const q = query(collection(db, "reviews"), orderBy("timestamp", "desc"));
            return onSnapshot(q, (snapshot) => {
                const reviews = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                callback(reviews);
            });
        } else {
            const fetch = () => {
                const reviews = JSON.parse(localStorage.getItem('bings_reviews') || '[]');
                callback(reviews);
            };
            fetch();
            listeners.push(fetch);
            return () => {
                const idx = listeners.indexOf(fetch);
                if (idx > -1) listeners.splice(idx, 1);
            };
        }
    },

    async deleteReview(reviewId) {
        if (db) {
            await deleteDoc(doc(db, "reviews", reviewId));
        } else {
            const reviews = JSON.parse(localStorage.getItem('bings_reviews') || '[]');
            const updated = reviews.filter(r => r.id !== reviewId);
            localStorage.setItem('bings_reviews', JSON.stringify(updated));
            notifyListeners();
        }
    }
};

export default DB;
