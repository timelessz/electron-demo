<template>
  <main class="page page-crm">
    <section class="card">
      <h1>CRM Home</h1>
      <p>Step 1 is done: login redirect is working. Next, add customer and lead modules.</p>
    </section>

    <section class="card info-grid">
      <div class="info-item">
        <span class="label">Current User</span>
        <strong>{{ userName }}</strong>
      </div>
      <div class="info-item">
        <span class="label">Token Preview</span>
        <strong>{{ tokenPreview }}</strong>
      </div>
      <div class="info-item">
        <span class="label">API Base URL</span>
        <strong>{{ CRM_CONFIG.apiBaseUrl }}</strong>
      </div>
    </section>

    <section class="card">
      <button @click="logout" type="button">Logout</button>
    </section>
  </main>
</template>

<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { CRM_CONFIG } from "../services/config";

const router = useRouter();
const token = localStorage.getItem(CRM_CONFIG.tokenStorageKey) || "";

let userName = "-";
try {
  const rawUser = localStorage.getItem(CRM_CONFIG.userStorageKey);
  if (rawUser) {
    const parsed = JSON.parse(rawUser);
    userName = parsed?.username || "-";
  }
} catch (_error) {
  userName = "-";
}

const tokenPreview = computed(() => (token ? `${token.slice(0, 12)}...` : "-"));

async function logout() {
  localStorage.removeItem(CRM_CONFIG.tokenStorageKey);
  localStorage.removeItem(CRM_CONFIG.userStorageKey);
  await router.replace({ name: "login" });
}
</script>
