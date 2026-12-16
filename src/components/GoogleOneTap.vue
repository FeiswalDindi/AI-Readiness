<script setup>
import { onMounted, watch } from 'vue';
import { auth } from '../firebase';
import { store } from '../store';
import { signInWithCredential, GoogleAuthProvider } from 'firebase/auth';

const CLIENT_ID = "480767747886-h1br8thba1pssuv78ctkfp37snshrcnb.apps.googleusercontent.com";

// Only run Google One Tap on origins registered in Google Cloud Console
// to avoid triggering "Error 400: origin_mismatch" on Vercel preview URLs.
const ALLOWED_ONE_TAP_ORIGINS = [
  'https://ai-readiness-ruby.vercel.app',
  'http://localhost:5173',
  'http://localhost'
];

let retryCount = 0;
const MAX_RETRIES = 10;

const initializeGoogleOneTap = () => {
  // Never show One Tap if already signed in
  if (store.user || auth.currentUser) return;

  // Skip on unregistered preview domains so users never hit origin_mismatch
  if (!ALLOWED_ONE_TAP_ORIGINS.includes(window.location.origin)) {
    return;
  }

  // Wait for Google Identity Services script
  if (!window.google?.accounts?.id) {
    if (retryCount < MAX_RETRIES) {
      retryCount++;
      setTimeout(initializeGoogleOneTap, 500);
    }
    return;
  }

  window.google.accounts.id.initialize({
    client_id: CLIENT_ID,
    callback: handleCredentialResponse,
    cancel_on_tap_outside: true,
    context: 'signin',
    itp_support: true,
    use_fedcm_for_prompt: true,
  });

  window.google.accounts.id.prompt((notification) => {
    if (notification.isNotDisplayed()) {
      console.warn("One Tap not displayed:", notification.getNotDisplayedReason());
    } else if (notification.isSkippedMoment()) {
      console.warn("One Tap skipped:", notification.getSkippedReason());
    }
  });
};

const handleCredentialResponse = async (response) => {
  try {
    const credential = GoogleAuthProvider.credential(response.credential);
    const result = await signInWithCredential(auth, credential);
    await store.googleLogin(result.user);
    if (store.isLoginModalOpen) {
      store.closeModal();
    }
  } catch (error) {
    console.error("One Tap Login Error:", error);
  }
};

// Cancel One Tap prompt immediately if the user logs in or opens the Login Modal
watch([() => store.user, () => store.isLoginModalOpen], ([user, modalOpen]) => {
  if ((user || modalOpen) && window.google?.accounts?.id) {
    window.google.accounts.id.cancel();
  }
});

onMounted(() => {
  if (!store.user && !auth.currentUser) {
    setTimeout(initializeGoogleOneTap, 1200);
  }
});
</script>

<template>
  <div id="one-tap-container"></div>
</template>
