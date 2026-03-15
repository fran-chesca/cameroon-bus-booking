// contexts/LanguageContext.tsx

'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';

type Language = 'en' | 'fr';

interface Translations {
    [key: string]: {
        en: string;
        fr: string;
    };
}

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

// Translations dictionary
const translations: Translations = {
    // Navigation
    'nav.home': { en: 'Home', fr: 'Accueil' },
    'nav.search': { en: 'Search', fr: 'Rechercher' },
    'nav.agencies': { en: 'Agencies', fr: 'Agences' },
    'nav.login': { en: 'Login', fr: 'Connexion' },
    'nav.register': { en: 'Register', fr: "S'inscrire" },
    'nav.dashboard': { en: 'Dashboard', fr: 'Tableau de bord' },
    'nav.bookings': { en: 'My Bookings', fr: 'Mes Réservations' },
    'nav.logout': { en: 'Logout', fr: 'Déconnexion' },

    // Home page
    'home.hero.title': { en: 'Travel Across Cameroon', fr: 'Voyagez à Travers le Cameroun' },
    'home.hero.subtitle': { en: 'Book bus tickets easily and securely', fr: 'Réservez vos billets de bus facilement et en toute sécurité' },
    'home.search.from': { en: 'From', fr: 'De' },
    'home.search.to': { en: 'To', fr: 'Vers' },
    'home.search.date': { en: 'Date', fr: 'Date' },
    'home.search.passengers': { en: 'Passengers', fr: 'Passagers' },
    'home.search.button': { en: 'Search Buses', fr: 'Rechercher des Bus' },
    'home.popular_routes': { en: 'Popular Routes', fr: 'Itinéraires Populaires' },
    'home.why_choose': { en: 'Why Choose Us', fr: 'Pourquoi Nous Choisir' },

    // Search
    'search.results': { en: 'Search Results', fr: 'Résultats de Recherche' },
    'search.no_results': { en: 'No buses found', fr: 'Aucun bus trouvé' },
    'search.available_seats': { en: 'seats available', fr: 'places disponibles' },
    'search.select': { en: 'Select', fr: 'Sélectionner' },
    'search.filters': { en: 'Filters', fr: 'Filtres' },
    'search.sort_by': { en: 'Sort by', fr: 'Trier par' },
    'search.price': { en: 'Price', fr: 'Prix' },
    'search.departure': { en: 'Departure', fr: 'Départ' },
    'search.duration': { en: 'Duration', fr: 'Durée' },

    // Booking
    'booking.select_seats': { en: 'Select Seats', fr: 'Sélectionner les Sièges' },
    'booking.passenger_info': { en: 'Passenger Information', fr: 'Informations Passager' },
    'booking.payment': { en: 'Payment', fr: 'Paiement' },
    'booking.confirmation': { en: 'Confirmation', fr: 'Confirmation' },
    'booking.first_name': { en: 'First Name', fr: 'Prénom' },
    'booking.last_name': { en: 'Last Name', fr: 'Nom' },
    'booking.phone': { en: 'Phone', fr: 'Téléphone' },
    'booking.email': { en: 'Email', fr: 'Email' },
    'booking.continue': { en: 'Continue', fr: 'Continuer' },
    'booking.total': { en: 'Total', fr: 'Total' },
    'booking.seat': { en: 'Seat', fr: 'Siège' },
    'booking.available': { en: 'Available', fr: 'Disponible' },
    'booking.booked': { en: 'Booked', fr: 'Réservé' },
    'booking.selected': { en: 'Selected', fr: 'Sélectionné' },

    // Payment
    'payment.method': { en: 'Payment Method', fr: 'Mode de Paiement' },
    'payment.mtn_momo': { en: 'MTN Mobile Money', fr: 'MTN Mobile Money' },
    'payment.orange_money': { en: 'Orange Money', fr: 'Orange Money' },
    'payment.pay_now': { en: 'Pay Now', fr: 'Payer Maintenant' },
    'payment.processing': { en: 'Processing...', fr: 'Traitement...' },
    'payment.success': { en: 'Payment Successful', fr: 'Paiement Réussi' },
    'payment.failed': { en: 'Payment Failed', fr: 'Paiement Échoué' },

    // Common
    'common.loading': { en: 'Loading...', fr: 'Chargement...' },
    'common.error': { en: 'An error occurred', fr: 'Une erreur est survenue' },
    'common.success': { en: 'Success', fr: 'Succès' },
    'common.cancel': { en: 'Cancel', fr: 'Annuler' },
    'common.confirm': { en: 'Confirm', fr: 'Confirmer' },
    'common.save': { en: 'Save', fr: 'Enregistrer' },
    'common.edit': { en: 'Edit', fr: 'Modifier' },
    'common.delete': { en: 'Delete', fr: 'Supprimer' },
    'common.view': { en: 'View', fr: 'Voir' },
    'common.back': { en: 'Back', fr: 'Retour' },
    'common.next': { en: 'Next', fr: 'Suivant' },
    'common.previous': { en: 'Previous', fr: 'Précédent' },

    // Auth
    'auth.login': { en: 'Login', fr: 'Connexion' },
    'auth.register': { en: 'Register', fr: "S'inscrire" },
    'auth.email': { en: 'Email', fr: 'Email' },
    'auth.password': { en: 'Password', fr: 'Mot de passe' },
    'auth.confirm_password': { en: 'Confirm Password', fr: 'Confirmer le mot de passe' },
    'auth.forgot_password': { en: 'Forgot Password?', fr: 'Mot de passe oublié?' },
    'auth.no_account': { en: "Don't have an account?", fr: "Vous n'avez pas de compte?" },
    'auth.have_account': { en: 'Already have an account?', fr: 'Vous avez déjà un compte?' },

    // Dashboard
    'dashboard.welcome': { en: 'Welcome', fr: 'Bienvenue' },
    'dashboard.upcoming': { en: 'Upcoming Trips', fr: 'Voyages à Venir' },
    'dashboard.past': { en: 'Past Trips', fr: 'Voyages Passés' },
    'dashboard.no_bookings': { en: 'No bookings yet', fr: 'Aucune réservation' },

    // Status
    'status.pending': { en: 'Pending', fr: 'En attente' },
    'status.confirmed': { en: 'Confirmed', fr: 'Confirmé' },
    'status.cancelled': { en: 'Cancelled', fr: 'Annulé' },
    'status.completed': { en: 'Completed', fr: 'Terminé' },
    'status.paid': { en: 'Paid', fr: 'Payé' },
    'status.active': { en: 'Active', fr: 'Actif' },
    'status.inactive': { en: 'Inactive', fr: 'Inactif' },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setLanguageState] = useState<Language>('en');

    useEffect(() => {
        const savedLang = Cookies.get('locale') as Language;
        if (savedLang && (savedLang === 'en' || savedLang === 'fr')) {
            setLanguageState(savedLang);
        }
    }, []);

    const setLanguage = (lang: Language) => {
        setLanguageState(lang);
        Cookies.set('locale', lang, { expires: 365 });
    };

    const t = (key: string): string => {
        const translation = translations[key];
        if (!translation) {
            console.warn(`Missing translation for key: ${key}`);
            return key;
        }
        return translation[language];
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}