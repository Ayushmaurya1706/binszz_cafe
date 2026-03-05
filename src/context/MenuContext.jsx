import { createContext, useState, useContext, useEffect } from 'react';

const MenuContext = createContext();

export const useMenu = () => useContext(MenuContext);

// Initial fallback menu
const initialMenu = [
    { id: '1', name: 'Margherita', price: 12, description: 'Classic tomato, mozzarella, and basil.', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&q=80&w=500', category: 'pizza' },
    { id: '2', name: 'Pepperoni', price: 15, description: 'Spicy pepperoni, mozzarella, tomato sauce.', image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&q=80&w=500', category: 'pizza' },
    { id: '3', name: 'Vegetarian', price: 14, description: 'Bell peppers, onions, mushrooms, olives.', image: 'https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?auto=format&fit=crop&q=80&w=500', category: 'pizza' },
    { id: '4', name: 'BBQ Chicken', price: 16, description: 'BBQ sauce, grilled chicken, red onions.', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=500', category: 'pizza' },
    { id: '5', name: 'Garlic Bread', price: 5, description: 'Toasted with garlic butter and herbs.', image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&q=80&w=500', category: 'sides' },
    { id: '6', name: 'Cola', price: 3, description: 'Chilled 500ml.', image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=500', category: 'beverages' }
];

const initialOffers = [
    {
        id: '1',
        title: 'Weekend Family Deal',
        description: '2 Large Pizzas + Family Side + 1.5L Coke',
        price: 34.99,
        image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591'
    }
];

export const MenuProvider = ({ children }) => {
    const [menuItems, setMenuItems] = useState(() => {
        const saved = localStorage.getItem('bings_menu');
        return saved ? JSON.parse(saved) : initialMenu;
    });

    const [offers, setOffers] = useState(() => {
        const saved = localStorage.getItem('bings_offers');
        return saved ? JSON.parse(saved) : initialOffers;
    });

    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        localStorage.setItem('bings_menu', JSON.stringify(menuItems));
    }, [menuItems]);

    useEffect(() => {
        localStorage.setItem('bings_offers', JSON.stringify(offers));
    }, [offers]);

    // Future integration with Firebase will go here
    // const fetchMenu = async () => { ... }

    const addMenuItem = (item) => {
        setMenuItems(prev => [...prev, { ...item, id: Date.now().toString() }]);
    };

    const updateMenuItem = (id, updatedItem) => {
        setMenuItems(prev => prev.map(item => item.id === id ? { ...updatedItem, id } : item));
    };

    const deleteMenuItem = (id) => {
        setMenuItems(prev => prev.filter(item => item.id !== id));
    };

    const addOffer = (offer) => {
        setOffers(prev => [...prev, { ...offer, id: Date.now().toString() }]);
    };

    const updateOffer = (id, updatedOffer) => {
        setOffers(prev => prev.map(offer => offer.id === id ? { ...updatedOffer, id } : offer));
    };

    const deleteOffer = (id) => {
        setOffers(prev => prev.filter(offer => offer.id !== id));
    };

    return (
        <MenuContext.Provider value={{
            menuItems,
            offers,
            isLoading,
            addMenuItem,
            updateMenuItem,
            deleteMenuItem,
            addOffer,
            updateOffer,
            deleteOffer
        }}>
            {children}
        </MenuContext.Provider>
    );
};
