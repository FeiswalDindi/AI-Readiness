<script setup>
import Navbar from './components/Navbar.vue';
import Footer from './components/Footer.vue';
import LoginModal from './components/LoginModal.vue';
// 1. IMPORT IS HERE (This was correct)
import Chatbot from './components/Chatbot.vue'; 
import CookieBanner from './components/CookieBanner.vue';
import GoogleOneTap from './components/GoogleOneTap.vue';
import LogoutModal from './components/LogoutModal.vue';
import FloatingWhatsApp from './components/FloatingWhatsApp.vue';
import { onMounted, watch } from 'vue';
import { store } from './store';

const applyFaviconHref = (href) => {
    const links = document.querySelectorAll("link[rel~='icon']");
    if (links.length === 0) {
        const link = document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/png';
        link.href = href;
        document.head.appendChild(link);
    } else {
        links.forEach((link) => {
            link.href = href;
        });
    }
};

// Always clip any dynamic logo into a crisp circular PNG for the browser favicon
const makeCircularFavicon = (srcUrl) => new Promise((resolve) => {
    const img = new Image();
    if (!srcUrl.startsWith('data:')) {
        img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
        try {
            const size = 128;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            ctx.beginPath();
            ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();

            const minSide = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
            const sx = ((img.naturalWidth || img.width) - minSide) / 2;
            const sy = ((img.naturalHeight || img.height) - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            resolve(canvas.toDataURL('image/png'));
        } catch (e) {
            resolve('/favicon.png');
        }
    };
    img.onerror = () => resolve('/favicon.png');
    img.src = srcUrl;
});

watch(() => store.content.logoUrl, async (newUrl) => {
    if (newUrl) {
        const circularDataUrl = await makeCircularFavicon(newUrl);
        applyFaviconHref(circularDataUrl);
    } else {
        applyFaviconHref('/favicon.png');
    }
}, { immediate: true });

onMounted(async () => {
    if (store.user) {
        await store.syncUserProfile();
    }
    
    // Check if returning from Qualtrics Survey
    const query = new URLSearchParams(window.location.search);
    if (query.get('survey') === 'completed') {
        if (store.user) {
            await store.markSurveyCompleted();
        } else {
            store.intent = 'record_survey';
            store.isLoginModalOpen = true;
        }
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
    }
});
</script>

<template>
  <div class="app-wrapper">
    <Navbar />

    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>

    <Footer />
    
    <LoginModal />
    <LogoutModal />
    <CookieBanner />
    <GoogleOneTap />
    
    <Chatbot /> <FloatingWhatsApp />
    
  </div>
</template>

<style>
#app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
</style>

