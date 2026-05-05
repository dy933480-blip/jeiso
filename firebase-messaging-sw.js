// firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyBspjmgXHREXHciKYyunLwPdBnuQhepj1U",
    authDomain: "altibex-19bc2.firebaseapp.com",
    databaseURL: "https://altibex-19bc2-default-rtdb.firebaseio.com/",
    projectId: "altibex-19bc2",
    messagingSenderId: "677671233398",
    appId: "1:677671233398:web:8b38860b819864d2123c57"
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
    console.log('[sw] Background message received:', payload);
    
    const title = payload.notification?.title || 'MT5 Bot Update';
    const options = {
        body: payload.notification?.body || 'A trading level has been updated',
        icon: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect width="100" height="100" fill="%2300b894"/%3E%3Ctext x="50" y="67" font-size="50" text-anchor="middle" fill="white"%3E🔔%3C/text%3E%3C/svg%3E',
        badge: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect width="100" height="100" fill="%2300b894"/%3E%3C/svg%3E',
        vibrate: [200, 100, 200],
        requireInteraction: true,
        // Using data property to pass the home URL
        data: { url: self.location.origin }
    };
    
    // Crucial: Use return to keep the worker alive until notification is shown
    return self.registration.showNotification(title, options);
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    const targetUrl = event.notification.data?.url || '/';

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then(windowClients => {
                // Check if any window is already open
                for (let client of windowClients) {
                    // Check if the client matches the origin
                    if (client.url.includes(self.location.origin) && 'focus' in client) {
                        return client.focus();
                    }
                }
                // If no window is open, open a new one
                if (clients.openWindow) {
                    return clients.openWindow(targetUrl);
                }
            })
    );
});

// Lifecycle logs
self.addEventListener('install', () => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(clients.claim());
});