import { createRouter, createWebHashHistory } from "vue-router";
import LoginView from "../views/LoginView.vue";
import CrmView from "../views/CrmView.vue";
import { CRM_CONFIG } from "../services/config";

const routes = [
  { path: "/", redirect: "/login" },
  { path: "/login", name: "login", component: LoginView },
  {
    path: "/crm",
    name: "crm",
    component: CrmView,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.beforeEach((to) => {
  const hasToken = Boolean(localStorage.getItem(CRM_CONFIG.tokenStorageKey));
  if (to.meta.requiresAuth && !hasToken) {
    return { name: "login" };
  }
  if (to.name === "login" && hasToken) {
    return { name: "crm" };
  }
  return true;
});

export default router;
