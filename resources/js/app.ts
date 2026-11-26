import { createInertiaApp, router } from '@inertiajs/svelte';
import AppLayout from '@/layouts/AppLayout.svelte';
import AuthLayout from '@/layouts/AuthLayout.svelte';
import SettingsLayout from '@/layouts/settings/Layout.svelte';
import { initializeFlashToast } from '@/lib/flash-toast';
import { initializeTheme } from '@/lib/theme.svelte';

// Tell TypeScript about the global Google Analytics gtag function on window
declare global {
    interface Window {
        gtag?: (...args: any[]) => void;
    }
}

const appName = import.meta.env.VITE_APP_NAME || 'Ring Back Tone';

const gaMeasurementId = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;
const smsConversionSendTo = import.meta.env.VITE_GOOGLE_ADS_SMS_CONVERSION as string | undefined;

// Track page views on every Inertia page navigation
router.on('finish', () => {
    if (typeof window.gtag === 'function' && gaMeasurementId) {
        window.gtag('config', gaMeasurementId, {
            page_path: window.location.pathname,
        });
    }
});

// Track Google Ads conversion when clicking sms:1717 links
document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const smsLink = target?.closest('a[href^="sms:1717"]');

    if (!smsLink || typeof window.gtag !== 'function' || !smsConversionSendTo) {
        return;
    }

    window.gtag('event', 'conversion', {
        send_to: smsConversionSendTo,
    });
});

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'Welcome':
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on page load...
initializeTheme();

// This will listen for flash toast data from the server...
initializeFlashToast();
