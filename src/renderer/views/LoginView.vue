<template>
  <main class="page page-login">
    <section class="panel">
      <h1>CRM Login</h1>
      <p class="desc">Vue renderer is ready. Successful login redirects to CRM home.</p>

      <form @submit.prevent="handleSubmit">
        <div class="field">
          <label for="username">Username</label>
          <input
            id="username"
            v-model.trim="form.username"
            autocomplete="username"
            placeholder="Enter username"
          />
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input
            id="password"
            v-model.trim="form.password"
            type="password"
            autocomplete="current-password"
            placeholder="Enter password"
          />
        </div>
        <button :disabled="loading" type="submit">{{ loading ? "Logging in..." : "Login and Open CRM" }}</button>
      </form>

      <p class="tips">
        Backend config is in <code>src/renderer/services/config.js</code>.
        Set <code>useMockAuth</code> to <code>false</code> when real auth is available.
      </p>
      <p class="error">{{ error }}</p>
    </section>
  </main>
</template>

<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { loginApi } from "../services/api";
import { CRM_CONFIG } from "../services/config";

const router = useRouter();
const loading = ref(false);
const error = ref("");
const form = reactive({
  username: "",
  password: "",
});

async function handleSubmit() {
  error.value = "";
  if (!form.username || !form.password) {
    error.value = "Username and password are required.";
    return;
  }

  loading.value = true;
  try {
    const result = await loginApi({
      username: form.username,
      password: form.password,
    });

    if (!result.success) {
      error.value = result.message || "Login failed.";
      return;
    }

    localStorage.setItem(CRM_CONFIG.tokenStorageKey, result.token);
    localStorage.setItem(
      CRM_CONFIG.userStorageKey,
      JSON.stringify(result.user || { username: form.username }),
    );
    await router.replace({ name: "crm" });
  } finally {
    loading.value = false;
  }
}
</script>
